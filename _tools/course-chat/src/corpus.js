// Turns the course's Markdown pages into short passages ("chunks") that can be
// retrieved and cited. Each chunk keeps the page and anchor it came from, so an
// answer can link to the exact place in the notes.

const KINDS = "Definition|Theorem|Lemma|Corollary|Proposition|Remark|Example|Algorithm|Exercise";
const LABEL_RE = new RegExp(`^\\*\\*((?:${KINDS})\\s+\\d+(?:\\.\\d+)?)`);
// The name in brackets after a numbered result: "**Definition 1.5 (regret).**" -> "regret".
const TITLE_RE = new RegExp(`^\\*\\*(?:${KINDS})\\s+\\d+(?:\\.\\d+)?\\s*\\(([^)]*)\\)`);
const MAX_CHARS = 2200;

// Same ids kramdown's GFM parser gives headings: "## 1. The Lai–Robbins theorem" -> "1-the-lairobbins-theorem".
export function headingId(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-");
}

function stripFrontMatter(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return { title: "", body: md };
  const t = m[1].match(/^title:\s*"?(.*?)"?\s*$/m);
  return { title: t ? t[1] : "", body: md.slice(m[0].length) };
}

// Plain text for the model and for retrieval: links become their text, HTML goes, TeX stays.
function clean(s) {
  return s
    .replace(/\{%[^%]*%\}/g, "")
    .replace(/^\{:[^}]*\}\s*$/gm, "")
    .replace(/<span class="tag">[^<]*<\/span>/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<summary>\s*Solution\s*<\/summary>/g, "Solution:")
    .replace(/<summary>\s*Hint\s*<\/summary>/g, "Hint:")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// Paragraphs, with each <details> block (a solution or hint) kept whole, and
// HTML figures and navigation dropped.
function paragraphs(body) {
  const out = [];
  let buf = [], depth = 0, skip = 0;
  const flush = () => { if (buf.length) out.push(buf.join("\n")); buf = []; };
  for (const line of body.split("\n")) {
    if (/^<(svg|figure|nav|div)\b/.test(line)) skip++;
    if (skip) { if (/^<\/(svg|figure|nav|div)>/.test(line)) skip--; continue; }
    if (/^<details\b/.test(line)) { if (!depth) flush(); depth++; }
    if (depth) { buf.push(line); if (/^<\/details>/.test(line)) { depth--; if (!depth) flush(); } continue; }
    if (line.trim() === "") flush(); else buf.push(line);
  }
  flush();
  return out;
}

export function chunkPage(file, md) {
  const { title, body } = stripFrontMatter(md);
  const page = file.replace(/\.md$/, ".html");
  const chunks = [];
  let section = "", sectionId = "", cur = null, exercise = null;

  const start = (anchor, label, lead = "", name = "") => {
    cur = { page, pageTitle: title, anchor, label, name, parts: lead ? [lead] : [] };
    chunks.push(cur);
  };
  const add = (text) => {
    if (!cur) start(sectionId, section || title);
    if (cur.parts.join("\n\n").length + text.length > MAX_CHARS && cur.parts.length) {
      const prev = cur;
      start(prev.anchor, prev.label.replace(/ \(continued\)$/, "") + " (continued)", "", prev.name);
    }
    cur.parts.push(text);
  };

  for (const p of paragraphs(body)) {
    if (/^\{%\s*include/.test(p.trim())) continue;
    if (/\{:\s*\.lede\s*\}/.test(p)) continue;                      // course name / date line
    const h = p.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      if (h[1] === "#") continue;                                   // page title
      section = h[2].trim(); sectionId = headingId(section); exercise = null;
      start(sectionId, section);
      continue;
    }
    const id = (p.match(/\{:\s*#([\w-]+)\s*\}/) || [])[1];
    const label = (p.match(LABEL_RE) || [])[1];
    const name = (p.match(TITLE_RE) || [])[1] || "";
    const text = clean(p);
    if (!text) continue;

    if (label && label.startsWith("Exercise")) {
      exercise = { label, name, anchor: id || sectionId, statement: text };
      start(exercise.anchor, label, "", name);
      cur.parts.push(text);
    } else if (exercise && /^\([a-z]\)/.test(text)) {
      // A part of an exercise, with the exercise's opening sentence for context.
      const part = text.match(/^\(([a-z])\)/)[1];
      start(exercise.anchor, `${exercise.label}(${part})`, exercise.statement.slice(0, 500), exercise.name);
      cur.parts.push(text);
    } else if (label || id) {
      exercise = null;
      start(id || sectionId, label || section, "", name);
      cur.parts.push(text);
    } else {
      add(text);
    }
  }

  return chunks
    .filter(c => c.parts.length)
    .map((c, i) => ({
      id: `${page}#${i}`,
      page: c.page,
      pageTitle: c.pageTitle,
      anchor: c.anchor,
      label: c.label,
      name: c.name,
      text: c.parts.join("\n\n"),
    }));
}

// The pages to index: the course page itself and every course page it links to,
// apart from the one-line summary of results (the notes have the full statements).
export function coursePages(indexFile, indexMd) {
  const prefix = indexFile.replace(/\.md$/, "");
  const re = new RegExp(`${prefix}-[a-z0-9-]+\\.html`, "g");
  const linked = [...new Set(indexMd.match(re) || [])]
    .filter(f => !/-results\.html$/.test(f))
    .map(f => f.replace(/\.html$/, ".md"));
  return [indexFile, ...linked];
}
