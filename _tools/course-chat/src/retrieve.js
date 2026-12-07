// Keyword retrieval (BM25) over the chunks, plus direct lookup of numbered
// results ("Theorem 8.4", "Exercise 7.1(b)") named in the question.

const STOP = new Set(("a an and are as at be by can do does for from how i in is it its me of on or " +
  "that the this to was what when where which why with you your we our there their then than so if " +
  "not no yes just about into does did should would could please explain mean means").split(" "));

export function tokens(s) {
  return (s.toLowerCase().replace(/\\[a-z]+/g, m => " " + m.slice(1) + " ")
    .match(/\d+(?:\.\d+)*|[a-z]+/g) || [])
    .filter(t => !STOP.has(t))
    .map(t => (t.length > 4 && t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1) : t));
}

export class Index {
  constructor(chunks) {
    this.chunks = chunks;
    this.docs = chunks.map(c => {
      const tf = new Map();
      // The label and the result's name ("regret" in Definition 1.5) count extra.
      for (const t of tokens(`${c.label} ${c.label} ${c.name} ${c.name} ${c.name} ${c.text}`)) tf.set(t, (tf.get(t) || 0) + 1);
      let len = 0; for (const v of tf.values()) len += v;
      return { tf, len };
    });
    this.names = chunks.map(c => [...new Set(tokens(c.name || ""))]);
    this.avg = this.docs.reduce((s, d) => s + d.len, 0) / Math.max(1, this.docs.length);
    this.df = new Map();
    for (const d of this.docs) for (const t of d.tf.keys()) this.df.set(t, (this.df.get(t) || 0) + 1);
  }

  search(query, { k = 20, page = null, pageBoost = 1.25 } = {}) {
    const q = [...new Set(tokens(query))];
    const N = this.docs.length, k1 = 1.2, b = 0.75;
    const scored = [];
    this.docs.forEach((d, i) => {
      let s = 0;
      for (const t of q) {
        const f = d.tf.get(t); if (!f) continue;
        const n = this.df.get(t);
        const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
        s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / this.avg));
      }
      // A result whose whole name is in the question ("What is regret?" and Definition 1.5 (regret)).
      const nm = this.names[i];
      if (s > 0 && nm.length && nm.every(t => q.includes(t))) s *= 2;
      if (s > 0) scored.push({ i, score: page && this.chunks[i].page === page ? s * pageBoost : s });
    });
    scored.sort((x, y) => y.score - x.score);
    return scored.slice(0, k).map(({ i, score }) => ({ chunk: this.chunks[i], score }));
  }

  // Chunks for numbered results named in the question, e.g. "Lemma 7.3" or "exercise 7.1 (b)".
  named(query) {
    const re = /\b(definition|theorem|lemma|corollary|proposition|remark|example|algorithm|exercise)\s+(\d+(?:\.\d+)?)\s*(?:\(?([a-z])\))?/gi;
    const hits = [];
    for (const m of query.matchAll(re)) {
      const label = m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() + " " + m[2];
      const part = m[3] ? `${label}(${m[3].toLowerCase()})` : null;
      for (const c of this.chunks) {
        const base = c.label.replace(/ \(continued\)$/, "");
        if (part ? base === part : base === label || base.startsWith(label + "(")) hits.push(c);
      }
    }
    // A bare exercise number with a part: "7.1(b)" or "7.1 b)".
    for (const m of query.matchAll(/(?<![\w.])(\d+\.\d+)\s*\(?([a-z])\)/gi)) {
      const label = `Exercise ${m[1]}(${m[2].toLowerCase()})`;
      for (const c of this.chunks) if (c.label.replace(/ \(continued\)$/, "") === label && !hits.includes(c)) hits.push(c);
    }
    return hits;
  }
}
