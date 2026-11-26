import test from "node:test";
import assert from "node:assert/strict";

function assistantRequest(body, headers = {}) {
  return new Request("http://localhost/api/assistant", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

test("assistant route returns fallback when API key is missing", async () => {
  delete process.env.GEMINI_API_KEY;
  const { POST } = await import(`../app/api/assistant/route.js?fallback=${Date.now()}`);

  const response = await POST(assistantRequest(
    { messages: [{ role: "user", content: "How do I request new materials?" }] },
    { "x-forwarded-for": "198.51.100.10" }
  ));

  assert.equal(response.status, 200);
  const result = await response.json();
  assert.match(result.reply, /not configured yet|Please add GEMINI_API_KEY/i);
});

test("assistant route enforces per-IP rate limiting", async () => {
  delete process.env.GEMINI_API_KEY;
  const { POST } = await import(`../app/api/assistant/route.js?ratelimit=${Date.now()}`);
  const headers = { "x-forwarded-for": "198.51.100.99" };

  for (let i = 0; i < 12; i += 1) {
    const res = await POST(assistantRequest(
      { messages: [{ role: "user", content: `Question ${i}` }] },
      headers
    ));
    assert.equal(res.status, 200);
  }

  const blocked = await POST(assistantRequest(
    { messages: [{ role: "user", content: "One too many" }] },
    headers
  ));
  assert.equal(blocked.status, 429);
  const payload = await blocked.json();
  assert.match(payload.error, /Too many assistant requests/i);
});
