// Course assistant for the bandits course pages on iyertejas.github.io.
//
// POST /chat  {messages: [{role, content}], page}  -> answer with sources, or a fallback
// Nothing is stored: questions are not logged.
//
// An answer is shown only if both checks pass:
//   1. retrieval: some passage of the notes is relevant enough (reranker score), or the
//      question names a numbered result or exercise that exists;
//   2. citation: the model quotes, word for word, at least one of the passages it was given.
// Otherwise the student is told to email the lecturer.

import { chunkPage, coursePages } from "./corpus.js";
import { Index } from "./retrieve.js";
import { parseReply, verify } from "./checks.js";

const VERSION = "2026-12-08f";

// Ask the model to think less (gpt-oss reasons before answering, which is most of the wait).
// If this runtime rejects the parameter, drop it once and for all.
const noEffort = new Set(); // models that rejected the parameter
async function runLLM(env, model, input, effort = env.REASONING_EFFORT) {
  if (effort && !noEffort.has(model)) {
    try { return await env.AI.run(model, { ...input, reasoning_effort: effort }); }
    catch (e) { console.log("reasoning_effort rejected:", model, String(e)); noEffort.add(model); }
  }
  return env.AI.run(model, input);
}

// Rewriting costs a model call, so it runs only where it helps: follow-ups, and
// questions that look German (the keyword search can't match them to English notes).
const GERMAN = /\b(was|es|sie|wir|man|genau|wie|warum|wieso|weshalb|wann|ist|sind|der|das|und|nicht|ich|bedeutet|beweist|kann|eine|einer|für|über|läuft|zeigt|gilt)\b/gi;
function needsRewrite(userTurns, question) {
  return userTurns.length > 1 || /[äöüß]/i.test(question) || (question.match(GERMAN) || []).length >= 2 ||
    /^\s*(warum|wieso|weshalb|wie|wann|welche[rsn]?)\b/i.test(question);
}
const RERANKER = "@cf/baai/bge-reranker-base";
const CACHE_MS = 10 * 60 * 1000;
const MAX_PASSAGES = 6;
const MAX_QUESTION = 1200;

let cache = null; // { at, index, pages }

async function loadCorpus(env) {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache;
  const base = `https://raw.githubusercontent.com/${env.REPO}/${env.BRANCH}/`;
  const get = async f => {
    const r = await fetch(base + f, { cf: { cacheTtl: 300 } });
    if (!r.ok) throw new Error(`fetch ${f}: ${r.status}`);
    return r.text();
  };
  const indexMd = await get(env.COURSE_INDEX);
  const files = coursePages(env.COURSE_INDEX, indexMd);
  const texts = await Promise.all(files.map(f => (f === env.COURSE_INDEX ? indexMd : get(f))));
  const chunks = files.flatMap((f, i) => chunkPage(f, texts[i]));
  cache = { at: Date.now(), index: new Index(chunks), pages: new Set(files.map(f => f.replace(/\.md$/, ".html"))) };
  return cache;
}

function systemPrompt(env) {
  return `You are the course assistant for "${env.COURSE_NAME}". Students ask you about the course. You answer only from the passages of the lecture notes, exercise sheets and released solutions given to you.

Rules:
- Use only the passages. If they do not contain what is needed, reply with STATUS: not_in_notes. Do not fill gaps from general knowledge, even if you know the answer. The same goes for questions that are not about the course.
- If the student asks how to start an exercise, or for a hint, give a hint (the idea or the result from the notes to use), not the solution; if the passage has a "Solution:", say the full solution is on the sheet.
- If the student asks for the solution of an exercise and its passage has no "Solution:" text, do not solve it: give a hint that points to the results in the notes that help.
- When a passage gives a numbered definition or result (for example "Definition 1.5"), answer from it and cite it, rather than from informal descriptions elsewhere.
- Keep to the notes' notation and terminology (for example "policy", not "algorithm"), and name results as the notes do (for example "Theorem 8.4"); never mention "passages".
- Answer in the language of the student's question.
- Be brief: a few sentences, rigorous but no more technical than the notes. If you use a symbol the student did not use, say what it is.
- Write maths in LaTeX with \\( ... \\) inline and \\[ ... \\] for displays. Do not use dollar signs. Plain text otherwise; **bold** is allowed.
- For each passage you relied on, give its id and one sentence copied exactly from it, character for character.

Reply in exactly this format and nothing else:
STATUS: answer
SOURCES:
S1 | a sentence copied exactly from passage S1
ANSWER:
your answer

or, when the passages do not answer the question:
STATUS: not_in_notes
SOURCES:
ANSWER:`;
}

// Query rewriting: a small model turns the latest question into a standalone English
// search query in the notes' terms (resolving "why?" and translating German), and says
// what the student wants. The rewrite only adds retrieval candidates: the original
// question is still searched, and the answer still has to pass the citation check.
const REWRITE_PROMPT = `You turn a student's latest message, in a course on bandits and reinforcement learning, into a search query for the course notes, which are in English.
- Resolve references to earlier messages ("it", "why?", "and for Gaussian arms?"), so that the query stands on its own.
- Translate into English, using the standard terms of the field (regret, policy, arm, sub-Gaussian, Kullback-Leibler divergence, Thompson sampling, ...).
- Keep it short: the key terms only. Do not answer. Do not add terms the student did not use or clearly mean; in particular, don't pad the query with general words such as "bandit", "regret" or "sub-Gaussian".
Then say what the student wants: explain (understand a concept or result), hint (help starting or getting unstuck on an exercise), solution (a full solution), organisation (dates, rooms, exam, admin) or other.

Reply in exactly this format and nothing else:
QUERY: the search query
INTENT: one of explain, hint, solution, organisation, other

Examples:
Student: Can you give me a nudge on 7.1(b)?
QUERY: Exercise 7.1(b)
INTENT: hint

Student: What is Thompson sampling?
Assistant: (an answer)
Student: Why does it explore?
QUERY: why Thompson sampling explores
INTENT: explain

Student: Wann ist die Prüfung?
QUERY: exam date
INTENT: organisation`;

export function parseRewrite(raw) {
  const s = String(raw || "");
  const query = (s.match(/QUERY:\s*(.+)/i) || [])[1]?.trim();
  const intent = (s.match(/INTENT:\s*(\w+)/i) || [])[1]?.toLowerCase();
  return query ? { query: query.slice(0, 300), intent: intent || "other" } : null;
}

async function rewrite(env, messages) {
  const convo = messages.slice(-5).map(m => `${m.role === "user" ? "Student" : "Assistant"}: ${String(m.content).slice(0, 600)}`).join("\n\n");
  const r = await runLLM(env, env.REWRITE_MODEL, {
    messages: [{ role: "system", content: REWRITE_PROMPT }, { role: "user", content: convo }],
    max_tokens: 800,
    temperature: 0,
  });
  return parseRewrite(modelText(r));
}

// Alternate two ranked lists, dropping repeats.
function interleave(a, b) {
  const out = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) for (const x of [a[i], b[i]]) if (x && !out.includes(x)) out.push(x);
  return out;
}

function passagesBlock(passages) {
  return passages.map(p =>
    `[${p.sid}] ${p.chunk.pageTitle}: ${p.chunk.label}\n${p.chunk.text}`).join("\n\n---\n\n");
}

function modelText(r) {
  if (!r) return "";
  if (typeof r === "string") return r;
  if (typeof r.response === "string") return r.response;
  if (r.choices && r.choices[0]) return r.choices[0].message?.content ?? r.choices[0].text ?? "";
  if (typeof r.output_text === "string") return r.output_text;
  if (Array.isArray(r.output)) {
    return r.output.flatMap(o => o.content || []).filter(c => c.type === "output_text").map(c => c.text).join("");
  }
  return "";
}

function cors(req, env) {
  const origin = req.headers.get("Origin") || "";
  const allowed = env.ALLOWED_ORIGINS.split(",").map(s => s.trim());
  return {
    "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Debug-Token",
    "Vary": "Origin",
  };
}

const json = (body, headers, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json" } });

function fallback(env, reason) {
  return {
    status: "fallback",
    reason,
    message: `I couldn't find this in the course notes, so I'd rather not guess. Feel free to email the lecturer: ${env.CONTACT}.`,
  };
}

// "How do I start...", "any hint for...", "I'm stuck on...": the student wants a hint, not the solution.
const HINT = /\b(hints?|nudge|tip|stuck|how (do|should|can|would) (i|we|one) (start|begin|approach|get started|tackle)|where (do|should|to) (i |we )?(start|begin)|(don't|do not) know (how|where) to (start|begin)|first step|tipp|ansatz)\b/i;

const SMALL_TALK = /^\s*(hi|hello|hey|hallo|thanks?|thank you|danke|cheers|ok(ay)?|great|cool)\b[\s!.]*$/i;

export async function answer(env, { messages, page, useRewrite = true, model = null, effort = null }, { debug = false } = {}) {
  // For speed experiments, a request may pick another answering model from EXPERIMENT_MODELS.
  const allowed = String(env.EXPERIMENT_MODELS || "").split(",").map(x => x.trim()).filter(Boolean);
  const answerModel = model && allowed.includes(model) ? model : env.MODEL;
  const answerEffort = ["low", "medium", "high"].includes(effort) ? effort : env.REASONING_EFFORT;
  const userTurns = messages.filter(m => m.role === "user").map(m => m.content);
  const question = userTurns[userTurns.length - 1];
  if (SMALL_TALK.test(question)) {
    return { status: "smalltalk", message: "Ask me anything about the notes, exercises or solutions of this course." };
  }

  const t0 = Date.now(), timing = {};
  const lap = k => { timing[k] = Date.now() - t0 - Object.values(timing).reduce((a, b) => a + b, 0); };
  const { index, pages } = await loadCorpus(env);
  lap("corpus");
  if (!pages.has(page)) page = null;

  let rw = null, rwError = null;
  if (useRewrite && env.REWRITE_MODEL && needsRewrite(userTurns, question)) {
    try { rw = await rewrite(env, messages); } catch (e) { rwError = String(e); console.log("rewrite failed:", rwError); }
  }
  lap("rewrite");

  // Follow-ups ("why?") need the previous question to retrieve anything.
  const query = userTurns.slice(-2).join("\n");
  const named = [...new Set([...index.named(question), ...(rw ? index.named(rw.query) : [])])];
  const kwOrig = index.search(query, { k: 20, page }).map(r => r.chunk);
  const kwRw = rw ? index.search(rw.query, { k: 20, page }).map(r => r.chunk) : [];
  const keyword = interleave(kwRw, kwOrig).slice(0, 30);
  const candidates = [...new Set([...named, ...keyword])];
  const meta = { version: VERSION, model: answerModel, effort: noEffort.has(answerModel) ? "not accepted" : answerEffort, rewrite: rw || (rwError ? { error: rwError } : null), timing };
  const dbg = debug ? { named: named.map(c => c.label), keyword: keyword.slice(0, 10).map(c => c.label) } : null;
  if (!candidates.length) return { ...fallback(env, "no passage matches"), ...meta, debug: dbg };

  // Retrieval check: rerank the candidates against the question.
  let ranked;
  try {
    const rr = await env.AI.run(RERANKER, {
      query: (rw ? rw.query : query).slice(0, 1000),
      contexts: candidates.map(c => ({ text: `${c.label}${c.name ? ` (${c.name})` : ""}. ${c.text}`.slice(0, 900) })),
      top_k: candidates.length,
    });
    // Scores come back in [0, 1]; should raw logits ever come back instead, map them there.
    const raw = (rr.response || rr.result?.response || []);
    const to01 = raw.some(x => x.score < 0 || x.score > 1) ? (v => 1 / (1 + Math.exp(-v))) : (v => v);
    ranked = raw.map(x => ({ chunk: candidates[x.id ?? x.index], score: to01(x.score ?? x.relevance_score) }))
      .filter(x => x.chunk).sort((a, b) => b.score - a.score);
  } catch (e) {
    // Without the reranker, keep the keyword order and leave the decision to the citation check.
    console.log("reranker failed:", String(e));
    ranked = candidates.map(chunk => ({ chunk, score: null }));
    if (dbg) dbg.rerankError = String(e);
  }
  lap("rerank");
  const best = ranked.find(x => x.score != null)?.score ?? null;
  if (dbg) dbg.reranked = ranked.slice(0, 8).map(x => [x.chunk.label, x.score == null ? null : +x.score.toFixed(3)]);
  const minRel = parseFloat(env.MIN_RELEVANCE);
  const relevant = named.length > 0 || (best != null ? best >= minRel : keyword.length > 0);
  if (!relevant) return { ...fallback(env, "nothing relevant enough"), best, ...meta, debug: dbg };

  // Always include the two numbered results (definitions, theorems, ...) that match the
  // question best by keywords: the reranker tends to undervalue them, being heavy on TeX.
  const numbered = keyword.filter(c => /^(Definition|Theorem|Lemma|Corollary|Proposition|Remark|Example|Algorithm) /.test(c.label)).slice(0, 2);
  const chosen = [...new Set([...named, ...numbered, ...ranked.map(x => x.chunk)])].slice(0, MAX_PASSAGES);
  // For a hint, the model doesn't see the released solutions, so it can't hand them over.
  const wantsHint = HINT.test(question) || rw?.intent === "hint";
  const passages = chosen.map((chunk, i) => ({
    sid: `S${i + 1}`,
    chunk: wantsHint ? { ...chunk, text: chunk.text.replace(/\n\nSolution:[\s\S]*?(?=\n\n(Hint:|\([a-z]\))|$)/g, "") } : chunk,
  }));
  const hintNote = wantsHint
    ? "\n\nThe student wants a hint, not a solution: in one to three sentences, name the idea or the result from the notes to use, without carrying out the argument. Say that the full solution is on the exercise sheet if one is released."
    : "";

  const history = messages.slice(-7, -1).map(m => ({ role: m.role, content: String(m.content).slice(0, 1500) }));
  const call = () => runLLM(env, answerModel, {
    messages: [
      { role: "system", content: systemPrompt(env) },
      ...history,
      { role: "user", content: `Passages from the course:\n\n${passagesBlock(passages)}\n\n---\n\nQuestion: ${question}${hintNote}` },
    ],
    max_tokens: 3000,
    temperature: 0.2,
  }, answerEffort);
  // Now and then the model ignores the reply format; one retry usually fixes that.
  let r = await call(), raw = modelText(r);
  if (!parseReply(raw)) { r = await call(); raw = modelText(r); }
  if (!raw) console.log("empty model reply; keys:", Object.keys(r || {}).join(","));
  lap("answer");
  const checked = verify(parseReply(raw), passages);
  if (dbg) { dbg.raw = raw; dbg.check = checked.ok ? "passed" : checked.reason; }
  if (!checked.ok) return { ...fallback(env, checked.reason), best, attempted: checked.attempted, ...meta, debug: dbg };

  return {
    status: "answer",
    answer: checked.answer,
    sources: checked.sources.map(s => ({
      label: s.chunk.label.replace(/ \(continued\)$/, ""),
      pageTitle: s.chunk.pageTitle,
      url: s.chunk.page + (s.chunk.anchor ? "#" + s.chunk.anchor : ""),
      quote: s.quote,
    })),
    best,
    ...meta,
    debug: dbg,
  };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const headers = cors(req, env);
    if (req.method === "OPTIONS") return new Response(null, { headers });

    if (req.method !== "POST" || url.pathname !== "/chat") return json({ error: "not found" }, headers, 404);

    if (env.LIMITER) {
      const ip = req.headers.get("CF-Connecting-IP") || "anon";
      const { success } = await env.LIMITER.limit({ key: ip });
      if (!success) return json({ status: "error", message: "Too many questions in a short time. Please wait a minute." }, headers, 429);
    }

    let body;
    try { body = await req.json(); } catch { return json({ error: "bad json" }, headers, 400); }
    const messages = (Array.isArray(body.messages) ? body.messages : [])
      .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-8);
    const last = messages[messages.length - 1];
    if (!last || last.role !== "user" || !last.content.trim()) return json({ error: "no question" }, headers, 400);
    if (last.content.length > MAX_QUESTION) return json({ status: "error", message: `Please keep questions under ${MAX_QUESTION} characters.` }, headers, 400);

    const debug = !!env.ADMIN_TOKEN && req.headers.get("X-Debug-Token") === env.ADMIN_TOKEN;
    let out;
    try {
      out = await answer(env, { messages, page: String(body.page || ""), useRewrite: body.rewrite !== false, model: body.model || null, effort: body.effort || null }, { debug });
    } catch (e) {
      console.error(e);
      return json({ status: "error", message: `The assistant is unavailable right now. You can email the lecturer: ${env.CONTACT}.`, detail: String(e).slice(0, 300), version: VERSION }, headers, 503);
    }
    // The reason and score are harmless to show, and make problems easy to diagnose.
    console.log(JSON.stringify({ status: out.status, reason: out.reason ?? null, best: out.best ?? null }));
    if (!debug) delete out.debug;
    return json(out, headers);
  },
};
