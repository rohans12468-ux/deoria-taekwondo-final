const assert = require("node:assert/strict");
const { handler } = require("../netlify/functions/chat.js");
const keys = ["GEMINI_API_KEY", "GROQ_API_KEY", "OPENROUTER_API_KEY"];
for (const key of keys) delete process.env[key];
const event = {
  httpMethod: "POST",
  body: JSON.stringify({
    history: [{ role: "user", parts: [{ text: "नमस्ते" }] }],
  }),
};
async function run() {
  assert.equal((await handler({ httpMethod: "GET" })).statusCode, 405);
  assert.equal((await handler({ ...event, body: "{" })).statusCode, 400);
  assert.equal((await handler({ ...event, body: "{}" })).statusCode, 400);
  assert.equal((await handler(event)).statusCode, 503);
  for (const key of keys) process.env[key] = "test-only";
  const seen = [];
  global.fetch = async (url) => {
    seen.push(String(url));
    if (String(url).includes("generativelanguage")) return { ok: false };
    if (String(url).includes("groq.com")) return { ok: false };
    return {
      ok: true,
      json: async () => ({
        choices: [{ message: { content: "Fallback reply" } }],
      }),
    };
  };
  const result = await handler(event);
  assert.equal(result.statusCode, 200);
  assert.equal(JSON.parse(result.body).reply, "Fallback reply");
  assert.equal(seen.length, 3);
  global.fetch = async () => ({
    ok: true,
    json: async () => ({
      candidates: [{ content: { parts: [{ text: "Gemini reply" }] } }],
    }),
  });
  assert.equal(JSON.parse((await handler(event)).body).reply, "Gemini reply");
  global.fetch = async () => ({ ok: false });
  assert.equal((await handler(event)).statusCode, 502);
  console.log(
    "PASS chat validation, missing keys, primary provider, fallback chain, and failure",
  );
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
