/**
 * Optional AI mode for the "Ask Satendra" assistant.
 *
 * Leave `endpoint` empty (the default) and the assistant stays fully offline: answers are built in the browser from
 * portfolio.data.ts, nothing is sent anywhere.
 *
 * Set it to the URL of your deployed worker (see /server/README.md) and Ask will stream real LLM answers instead, grounded in
 * the same portfolio data. If the endpoint is slow, down, rate-limited or errors, Ask silently falls back to the offline answer.
 * Commands ("dark mode", "x-ray", "match a job" ...) always stay offline.
 */
export const ASK_LLM = {
  endpoint: '', // e.g. 'https://ask.your-name.workers.dev'
  timeoutMs: 20000,
};
