// Offline tests: the course pages are read from this checkout and the models are
// replaced by stand-ins, so this checks the plumbing and the two checks, not the
// quality of real answers (for that, see eval/run.mjs).
//   node --test _tools/course-chat/test/
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chunkPage, coursePages, headingId } from "../src/corpus.js";
import { parseReply, verify } from "../src/checks.js";
import worker, { answer } from "../src/worker.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

globalThis.fetch = async url => {
  const f = String(url).split("/main/")[1];
  try { return new Response(read(f)); } catch { return new Response("", { status: 404 }); }
};

function env({ rerank = 0.9, reply = "", rewriteReply = null } = {}) {
  const calls = { llm: 0, rerank: 0 };
  return {
    calls,
    REPO: "iyertejas/iyertejas.github.io", BRANCH: "main", COURSE_INDEX: "course-rl-2026.md",
    COURSE_NAME: "Bandits", CONTACT: "first.lastname@wias-berlin.de",
    ALLOWED_ORIGINS: "https://iyertejas.github.io", MIN_RELEVANCE: "0.2",
    MODEL: "@cf/test",
    REWRITE_MODEL: rewriteReply ? "@cf/rewrite" : undefined,
    AI: {
      async run(model, input) {
        if (model.includes("reranker")) {
          calls.rerank++;
          const logit = p => Math.log(p / (1 - p));
          return { response: input.contexts.map((_, id) => ({ id, score: logit(rerank * (1 - id / 100)) })) };
        }
        if (model === "@cf/rewrite") { calls.rewrite = (calls.rewrite || 0) + 1; return { response: rewriteReply }; }
        calls.llm++;
        return { response: typeof reply === "function" ? reply(input) : reply };
      },
    },
  };
}

const ask = (e, q, page = "course-rl-2026-lecture-7.html") =>
  answer(e, { messages: [{ role: "user", content: q }], page }, { debug: true });

// The stand-in model quotes the first sentence of passage S1 (or a made-up sentence).
const quoting = (fake = false) => input => {
  const msg = input.messages.at(-1).content;
  const s1 = msg.split("[S1] ")[1].split("\n\n---\n\n")[0].split("\n").slice(1).join(" ");
  const sentence = fake ? "Thompson sampling always picks the arm with the largest empirical mean." : s1.slice(0, 120);
  return `STATUS: answer\nSOURCES:\nS1 | ${sentence}\nANSWER:\nThe posterior of \\(\\theta_a\\) is \\[\\mathrm{Beta}(1 + S_a, 1 + F_a).\\]`;
};

test("every page of the course is indexed, and every chunk links to an anchor that exists", () => {
  const files = coursePages("course-rl-2026.md", read("course-rl-2026.md"));
  assert.ok(files.length >= 10);
  assert.ok(!files.some(f => f.includes("results")));
  for (const f of files) {
    const md = read(f);
    const ids = new Set([...md.matchAll(/\{:\s*#([\w-]+)\s*\}/g)].map(m => m[1]));
    for (const m of md.matchAll(/^#{2,3}\s+(.*)$/gm)) ids.add(headingId(m[1]));
    for (const c of chunkPage(f, md)) {
      assert.ok(c.anchor === "" || ids.has(c.anchor), `${f}: missing anchor ${c.anchor}`);
      assert.ok(!/<details|<summary|\{%|\{:/.test(c.text), `${f}: markup left in ${c.label}`);
    }
  }
});

test("solutions stay with their exercise part", () => {
  const chunks = chunkPage("course-rl-2026-sheet-7.md", read("course-rl-2026-sheet-7.md"));
  const b = chunks.find(c => c.label === "Exercise 7.1(b)");
  assert.ok(b && b.text.includes("Solution:") && b.text.includes("right-continuous"));
});

test("reply format keeps TeX backslashes intact", () => {
  const r = parseReply("STATUS: answer\nSOURCES:\nS2 | some words here\nANSWER:\nWith \\(\\theta\\) and \\(\\nabla f\\) and \\(\\frac12\\).");
  assert.equal(r.status, "answer");
  assert.deepEqual(r.sources, [{ id: "S2", quote: "some words here" }]);
  assert.match(r.answer, /\\theta.*\\nabla.*\\frac12/);
});

test("quote check ignores TeX spacing but not wording", () => {
  const passages = [{ sid: "S1", chunk: { text: "Given $$H_t$$, the parameters $$\\theta_1, \\dots, \\theta_K$$ are independent." } }];
  const ok = verify({ status: "answer", answer: "x", sources: [{ id: "S1", quote: "Given H_t, the parameters \\theta_1,\\dots,\\theta_K are independent" }] }, passages);
  assert.ok(ok.ok);
  const bad = verify({ status: "answer", answer: "x", sources: [{ id: "S1", quote: "Given H_t, the parameters are always dependent" }] }, passages);
  assert.equal(bad.ok, false);
  const wrongId = verify({ status: "answer", answer: "x", sources: [{ id: "S7", quote: "Given H_t, the parameters" }] }, passages);
  assert.equal(wrongId.ok, false);
});

test("an answer quoting the notes is shown, with a link to the passage", async () => {
  const e = env({ reply: quoting() });
  const r = await ask(e, "What is the posterior for Bernoulli arms with the uniform prior?");
  assert.equal(r.status, "answer", JSON.stringify(r.debug));
  assert.match(r.sources[0].url, /^course-rl-2026-[\w-]+\.html(#[\w-]+)?$/);
  assert.match(r.answer, /\\theta_a/);
});

test("an answer whose quote is not in the notes is replaced by the fallback", async () => {
  const e = env({ reply: quoting(true) });
  const r = await ask(e, "What does Thompson sampling do?");
  assert.equal(r.status, "fallback");
  assert.match(r.message, /email the lecturer/);
});

test("the model saying the notes do not cover it gives the fallback", async () => {
  const e = env({ reply: "STATUS: not_in_notes\nSOURCES:\nANSWER:" });
  const r = await ask(e, "How does Thompson sampling compare with policy gradient methods in deep RL?");
  assert.equal(r.status, "fallback");
});

test("low relevance stops before the model is called", async () => {
  const e = env({ rerank: 0.05, reply: quoting() });
  const r = await ask(e, "What is the best arm in a casino?");
  assert.equal(r.status, "fallback");
  assert.equal(e.calls.llm, 0);
});

test("questions with no matching words stop before any model is called", async () => {
  const e = env({ reply: quoting() });
  const r = await ask(e, "Wie backe ich Brot?");
  assert.equal(r.status, "fallback");
  assert.equal(e.calls.rerank + e.calls.llm, 0);
});

test("a named exercise passes the retrieval check even with a low score", async () => {
  const e = env({ rerank: 0.01, reply: quoting() });
  const r = await ask(e, "I'm stuck on exercise 7.1 (b)", "course-rl-2026-sheet-7.html");
  assert.equal(r.status, "answer", JSON.stringify(r.debug));
  assert.equal(r.sources[0].label, "Exercise 7.1(b)");
});

test("HTTP: CORS, small talk, validation", async () => {
  const e = env({ reply: quoting() });
  const post = body => worker.fetch(new Request("https://w.example/chat", {
    method: "POST", headers: { Origin: "https://iyertejas.github.io", "Content-Type": "application/json" }, body: JSON.stringify(body),
  }), e);
  let res = await post({ messages: [{ role: "user", content: "thanks!" }] });
  assert.equal(res.headers.get("Access-Control-Allow-Origin"), "https://iyertejas.github.io");
  assert.equal((await res.json()).status, "smalltalk");
  res = await post({ messages: [] });
  assert.equal(res.status, 400);
  res = await post({ messages: [{ role: "user", content: "x".repeat(5000) }] });
  assert.equal(res.status, 400);
  res = await post({ messages: [{ role: "user", content: "What is regret?" }], page: "course-rl-2026-lecture-1.html" });
  const out = await res.json();
  assert.equal(out.status, "answer");
  assert.equal(out.debug, undefined);
  assert.ok("reason" in out || out.status === "answer");
});

test("markdown around the tags is tolerated, and a quote with rewritten TeX still counts", () => {
  const r = parseReply("**STATUS:** answer\n**SOURCES:**\n- S1 | The regret of \\(\\pi\\) is the shortfall compared with always playing the best arm\n**ANSWER:**\nAnswer the question: regret is the shortfall.");
  assert.equal(r.status, "answer");
  assert.match(r.answer, /^Answer the question/);
  const passages = [{ sid: "S1", chunk: { text: "The regret of $$\\pi$$ is the shortfall compared with always playing the best arm, $$n\\mu^* - \\mathbb{E}[S_n]$$." } }];
  assert.ok(verify(r, passages).ok);
});

test("a request for a hint hides the solutions from the model and asks for a hint", async () => {
  let seen = "";
  const e = env({ reply: input => { seen = input.messages.at(-1).content; return quoting()(input); } });
  const r = await ask(e, "How do I start exercise 7.1(b)?", "course-rl-2026-sheet-7.html");
  assert.equal(r.status, "answer", JSON.stringify(r.debug));
  assert.ok(!seen.includes("Solution:"));
  assert.match(seen, /wants a hint/);
});

test("query rewriting finds passages for a German question, and only adds candidates", async () => {
  const e = env({ reply: quoting(), rewriteReply: "QUERY: definition of regret of a policy\nINTENT: explain" });
  const q = "Was bedeutet Bedauern genau?";
  const off = await answer(e, { messages: [{ role: "user", content: q }], page: "course-rl-2026.html", useRewrite: false });
  assert.equal(off.status, "fallback");
  const on = await answer(e, { messages: [{ role: "user", content: q }], page: "course-rl-2026.html" }, { debug: true });
  assert.equal(on.status, "answer", JSON.stringify(on.debug));
  assert.equal(on.rewrite.intent, "explain");
  assert.ok(on.debug.keyword.includes("Definition 1.5"));
});

test("a rewrite marking a hint request hides the solutions", async () => {
  let seen = "";
  const e = env({ rewriteReply: "QUERY: exercise 7.1(b) inverse distribution function\nINTENT: hint",
    reply: input => { seen = input.messages.at(-1).content; return quoting()(input); } });
  await ask(e, "Can you give me a nudge on 7.1(b)?", "course-rl-2026-sheet-7.html");
  assert.ok(!seen.includes("Solution:"));
});

test("a failing rewrite model does not stop the answer", async () => {
  const e = env({ reply: quoting(), rewriteReply: "garbage" });
  const r = await ask(e, "What is regret?");
  assert.equal(r.status, "answer");
  assert.equal(r.rewrite, null);
});

test("quotes shortened with an ellipsis, and bare exercise numbers", async () => {
  const { quoted } = await import("../src/checks.js");
  const text = "Thompson sampling plays each arm with the posterior probability that it is the best arm, so arms that might be best keep being played.";
  assert.ok(quoted("Thompson sampling plays each arm … so arms that might be best keep being played", text));
  assert.ok(!quoted("Thompson sampling plays … the arm with the largest mean", text));
  const files = ["course-rl-2026-sheet-7.md"];
  const { Index } = await import("../src/retrieve.js");
  const idx = new Index(files.flatMap(f => chunkPage(f, read(f))));
  assert.deepEqual(idx.named("Can you give me a nudge on 7.1(b)?").map(c => c.label), ["Exercise 7.1(b)"]);
});
