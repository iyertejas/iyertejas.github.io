# Course assistant

The "Ask about the notes" panel on the bandits course pages (`chat.js` in the site root) sends questions to this Cloudflare Worker. The Worker answers from the course pages, using an open-weight model on Workers AI (`gpt-oss-120b` by default; change `MODEL` in `wrangler.toml`).

## How it decides whether to answer

The model's own confidence is not trusted. An answer is shown only if both of these checks pass; otherwise the student is told to email the lecturer.

- **Retrieval check.** Keyword search (BM25) picks up to 20 candidate passages, and a reranker (`bge-reranker-base`) scores each one between 0 and 1. The best score must reach `MIN_RELEVANCE` (currently off; see below). The check is skipped when the question names a numbered result or exercise that exists, such as "Lemma 7.3" or "Exercise 7.1(b)". If no passage shares a word with the question, the Worker stops without calling any model.
- **Query rewriting.** Before retrieval, a smaller model (`gpt-oss-20b`, set by `REWRITE_MODEL`) turns the latest message into a standalone English search query in the notes' terms, so that follow-ups ("why?") and questions in German find the right passages. It also says whether the student wants a hint. The rewrite only adds candidates: the original question is still searched, and nothing is decided on the rewrite alone.
- **Citation check.** The model gets the 6 best passages. For each passage it uses, it must copy one sentence from it word for word. Sources whose sentence isn't really in the passage are dropped (differences in TeX spacing are ignored). If no source survives, the answer is not shown.

The passages are the course page, the lecture notes and the exercise sheets with their solutions. The one-line "Results so far" page is left out, because the notes have the full statements. If a sheet is posted before its solutions, the model is told to give a hint rather than solve it.

Questions are not stored anywhere.

The Worker re-reads the pages from GitHub every 10 minutes. After you push new notes there is nothing to redeploy.

## Set it up (once)

This needs Node.js and a free Cloudflare account. Run these in this folder:

```sh
npx wrangler login
npx wrangler secret put ADMIN_TOKEN         # optional: any long random string (openssl rand -hex 24); lets you see the Worker's working
npx wrangler deploy                         # prints the URL, https://course-chat.<you>.workers.dev
```

Then put that URL in `course_chat_url` in the site's `_config.yml` and push. While `course_chat_url` is empty, the panel doesn't appear.

## Automatic deploys

`.github/workflows/deploy-course-chat.yml` runs the tests and deploys the Worker whenever something under `_tools/course-chat` changes on `main`. It uses two repository secrets (GitHub: Settings → Secrets and variables → Actions): `CLOUDFLARE_API_TOKEN`, a token made from the "Edit Cloudflare Workers" template, and `CLOUDFLARE_ACCOUNT_ID`, printed by `npx wrangler whoami`. Without them it runs the tests and skips the deploy.

## The relevance threshold

`MIN_RELEVANCE` is set to 0 (off). In the first tests the reranker did not separate questions the notes answer from those they don't: "What is regret?" scored 0.05 and "How does PPO work?" 0.07. The model's "not in the notes" verdict and the citation check stopped every out-of-scope question tried (PPO, EXP3, linear bandits), and questions sharing no word with the notes never reach a model. To check this again later, run:

```sh
node eval/run.mjs https://course-chat.<you>.workers.dev
```

This asks the questions in `eval/questions.json` (in English and German, follow-ups, hint requests, and questions the notes don't cover), each with and without query rewriting, and prints what happened. Every reply also carries the best reranker score, the reason for any fallback and the rewritten query. Sending the header `X-Debug-Token: <ADMIN_TOKEN>` additionally returns the candidates and the model's raw reply.

## Limits

- **Rate limit:** each IP address can ask 8 questions a minute.
- **Length limit:** questions can be at most 1200 characters.
- **Cost:** Workers AI has a daily free allocation, and you can watch usage in the Cloudflare dashboard. If the Worker fails for any reason, students see "unavailable, email the lecturer".

## Tests

```sh
node --test test/
```

The tests run offline against the pages in this checkout, with stand-ins for the models. They check the chunking, the links to anchors and both checks, but not the quality of real answers.
