// The checks that decide whether an answer is shown, done outside the model:
// the model's own sense of confidence is not trusted.

// Letters and digits only, so that differences in TeX spacing, $$ signs or
// punctuation between the quote and the notes do not matter.
export function squash(s) {
  return s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "");
}

// The words only, with all maths removed: models often rewrite TeX when quoting
// ($$\mathbb{E}$$ as \(E\)), so a quote is also accepted if its words match.
export function words(s) {
  return squash(s
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/\\\([\s\S]*?\\\)/g, " ")
    .replace(/\\\[[\s\S]*?\\\]/g, " ")
    .replace(/\$[^$]*\$/g, " ")
    .replace(/\*\*|__/g, ""));
}

// The model replies in a plain tagged format rather than JSON, because JSON
// mangles TeX backslashes (\theta, \nabla, \frac are all JSON escapes):
//
//   STATUS: answer            (or: not_in_notes)
//   SOURCES:
//   S2 | a sentence copied exactly from passage S2
//   ANSWER:
//   the answer, with maths in \( \) and \[ \]
export function parseReply(raw) {
  // Tolerate markdown around the tags ("**STATUS:** answer", "### ANSWER").
  const s = String(raw || "").replace(/^```\w*\n?|```\s*$/g, "")
    .replace(/^[ \t#*_]*(STATUS|SOURCES|ANSWER)[ \t*_]*:[ \t*_]*/gim, "$1: ")
    .trim();
  const status = (s.match(/^\s*STATUS:\s*(\w+)/im) || [])[1];
  if (!status) return null;
  const srcBlock = (s.match(/^\s*SOURCES:\s*\n([\s\S]*?)^\s*ANSWER:/im) || [])[1] || "";
  const sources = srcBlock.split("\n")
    .map(l => l.match(/^\s*[-*]?\s*\[?(S\d+)\]?\s*[|:]\s*(.+?)\s*$/))
    .filter(Boolean)
    .map(m => ({ id: m[1], quote: m[2].replace(/^["“]|["”]$/g, "") }));
  const answer = (s.match(/^\s*ANSWER:\s*\n?([\s\S]*)$/im) || [])[1] || "";
  return { status: status.toLowerCase(), sources, answer: answer.trim() };
}

// Is the quote in the passage? Exact up to spacing and punctuation, or with the maths
// ignored. A quote shortened with "..." counts if its pieces occur in order.
export function quoted(quote, text, minQuote = 15) {
  const pieces = quote.split(/\.\.\.|…|\[\.\.\.\]/).filter(x => squash(x).length);
  if (pieces.length > 1) {
    let at = 0;
    const T = squash(text);
    for (const piece of pieces) {
      const q = squash(piece);
      const i = T.indexOf(q, at);
      if (i < 0) return false;
      at = i + q.length;
    }
    return squash(pieces.join("")).length >= minQuote;
  }
  const q = squash(quote), w = words(quote);
  return (q.length >= minQuote && squash(text).includes(q)) || (w.length >= 20 && words(text).includes(w));
}

// Keep only sources that name a supplied passage and quote it word for word.
// An answer with no surviving source is not shown.
export function verify(reply, passages, { minQuote = 15 } = {}) {
  if (!reply || typeof reply !== "object") return { ok: false, reason: "unreadable reply" };
  if (reply.status !== "answer") return { ok: false, reason: "model found nothing in the notes" };
  if (typeof reply.answer !== "string" || !reply.answer.trim()) return { ok: false, reason: "empty answer" };
  const byId = new Map(passages.map(p => [p.sid, p]));
  const sources = [];
  for (const s of Array.isArray(reply.sources) ? reply.sources : []) {
    const p = byId.get(String(s && s.id).trim());
    const quote = String((s && s.quote) || "");
    if (!p) continue;
    if (!quoted(quote, p.chunk.text, minQuote)) continue;
    if (!sources.some(x => x.chunk === p.chunk)) sources.push({ chunk: p.chunk, quote: String(s.quote) });
  }
  if (!sources.length) return { ok: false, reason: "no source quoted correctly", attempted: (reply.sources || []).slice(0, 4) };
  return { ok: true, answer: reply.answer.trim(), sources };
}
