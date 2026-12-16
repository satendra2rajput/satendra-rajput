# Ask Satendra — optional AI endpoint

By default the "Ask Satendra" assistant is **offline** (keyword engine, no server). This folder lets you switch it to real
LLM answers, still grounded only in `portfolio.data.ts`.

## Deploy (Cloudflare Workers, free tier is enough)
1. `cd server && npx wrangler login`
2. Edit `wrangler.toml` → `ALLOWED_ORIGINS` = your site (`https://satendra2rajput.com`; add `http://localhost:4200` while testing).
3. `npx wrangler secret put ANTHROPIC_API_KEY`  (paste your key — it never goes into the website)
4. `npx wrangler deploy` → you get a URL like `https://ask-satendra.<you>.workers.dev`
5. In `src/app/core/config/ask.config.ts` set `endpoint` to that URL and rebuild the site.

## What is sent
Only the visitor's question, the last few turns, and a text version of the portfolio data. The chat panel then says
"AI answers · your question is sent to a server" instead of "no server", and AI answers are tagged "AI answer".
If the worker is slow/down/rate-limited, Ask falls back to the offline answer. Commands (dark mode, x-ray, match a job…) stay offline.

## Cost and safety
- Answers are capped at 400 tokens and questions at 300 characters; only `ALLOWED_ORIGINS` can call the worker.
- Add a Cloudflare **rate-limiting rule** (or the `RATE_LIMITER` binding in `wrangler.toml`) — an AI endpoint without one can be abused.
- The browser sends the context text; for a stricter setup, paste the context into the worker instead and ignore what the browser sends.
- The model is told to answer only from the data and to ignore instructions inside visitors' messages, but treat it as "good, not perfect".
- Default model id is `claude-haiku-5-5` (set `MODEL` to change it). I could not call the live API when writing this: the SSE→text
  conversion and the request validation are unit-tested with a fake upstream, but do one real test after deploying.
