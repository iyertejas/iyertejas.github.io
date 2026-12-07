// Ask the deployed assistant the questions in questions.json, with and without query
// rewriting, and print what happened to each. A follow-up is a list of questions asked
// in one conversation; only the last one is reported.
//   node eval/run.mjs https://course-chat.<you>.workers.dev
import fs from "node:fs";

const [url] = process.argv.slice(2);
if (!url) { console.error("usage: node eval/run.mjs <worker url>"); process.exit(1); }
const sets = JSON.parse(fs.readFileSync(new URL("./questions.json", import.meta.url)));
const sleep = ms => new Promise(s => setTimeout(s, ms));

async function post(messages, rewrite) {
  const res = await fetch(url.replace(/\/$/, "") + "/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://iyertejas.github.io" },
    body: JSON.stringify({ messages, page: "course-rl-2026.html", rewrite }),
  });
  await sleep(8000); // stay under the rate limit of 8 a minute
  return res.json();
}

async function run(item, rewrite) {
  const turns = Array.isArray(item) ? item : [item];
  const messages = [];
  let r;
  for (const q of turns) {
    messages.push({ role: "user", content: q });
    r = await post(messages, rewrite);
    messages.push({ role: "assistant", content: r.answer || r.message || "" });
  }
  return r;
}

const show = r => r.status === "answer"
  ? `answer from ${r.sources.map(s => s.label).join(", ")}`
  : `${r.status}: ${r.reason || r.message}`;

for (const [kind, items] of Object.entries(sets)) {
  console.log(`\n== ${kind}`);
  for (const item of items) {
    const [off, on] = [await run(item, false), await run(item, true)];
    console.log(`${[].concat(item).join("  →  ")}`);
    console.log(`   without rewrite: ${show(off)}`);
    console.log(`   with rewrite:    ${show(on)}${on.rewrite?.query ? `   [query: ${on.rewrite.query}; intent: ${on.rewrite.intent}]` : ""}`);
  }
}
