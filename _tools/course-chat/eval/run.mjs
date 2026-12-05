// Ask the deployed assistant a set of questions and print, for each, the best
// reranker score and what happened. Use it to choose MIN_RELEVANCE: it should
// sit between the scores of questions the notes answer and those they do not.
//   node eval/run.mjs https://course-chat.<you>.workers.dev <ADMIN_TOKEN>
import fs from "node:fs";

const [url, token] = process.argv.slice(2);
if (!url || !token) { console.error("usage: node eval/run.mjs <worker url> <ADMIN_TOKEN>"); process.exit(1); }
const sets = JSON.parse(fs.readFileSync(new URL("./questions.json", import.meta.url)));

for (const [kind, qs] of Object.entries(sets)) {
  console.log(`\n== ${kind}`);
  for (const q of qs) {
    const res = await fetch(url.replace(/\/$/, "") + "/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Debug-Token": token, Origin: "https://iyertejas.github.io" },
      body: JSON.stringify({ messages: [{ role: "user", content: q }], page: "course-rl-2026.html" }),
    });
    const r = await res.json();
    const best = r.best == null ? "  —  " : r.best.toFixed(3);
    const what = r.status === "answer" ? `answer (${r.sources.map(s => s.label).join(", ")})` : `${r.status}: ${r.reason || r.message}`;
    console.log(`${best}  ${q}\n        ${what}`);
    await new Promise(s => setTimeout(s, 8000)); // stay under the rate limit
  }
}
