import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server.js";

import { deriveSessionToken, proxy } from "../proxy.js";

test("proxy protects /insights with derived HMAC session cookie instead of plaintext key", async () => {
  const previousKey = process.env.INSIGHTS_ACCESS_KEY;
  process.env.INSIGHTS_ACCESS_KEY = "super-secret-insights-key";

  try {
    // 1. GET without cookie -> 401 login form
    const unauthReq = new NextRequest("http://localhost:3000/insights");
    const unauthRes = await proxy(unauthReq);
    assert.equal(unauthRes.status, 401);

    // 2. POST with wrong key -> 403
    const wrongForm = new FormData();
    wrongForm.set("key", "wrong-key");
    const wrongReq = new NextRequest("http://localhost:3000/insights", {
      method: "POST",
      body: wrongForm,
    });
    const wrongRes = await proxy(wrongReq);
    assert.equal(wrongRes.status, 403);

    // 3. POST with valid key -> 307 redirect + derived HttpOnly cookie (not plaintext)
    const validForm = new FormData();
    validForm.set("key", "super-secret-insights-key");
    const validReq = new NextRequest("http://localhost:3000/insights", {
      method: "POST",
      body: validForm,
    });
    const validRes = await proxy(validReq);
    assert.equal(validRes.status, 307);

    const setCookieHeader = validRes.headers.get("set-cookie") || "";
    const match = setCookieHeader.match(/carloha_insights_access=([^;]+)/);
    assert.ok(match, "Expected session cookie to be set");
    const cookieValue = match[1];
    assert.notEqual(cookieValue, "super-secret-insights-key");
    assert.equal(cookieValue, await deriveSessionToken("super-secret-insights-key"));
    assert.match(cookieValue, /^[0-9a-f]{64}$/);

    // 4. GET with derived session cookie -> allowed (200 next)
    const authedReq = new NextRequest("http://localhost:3000/insights", {
      headers: { cookie: `carloha_insights_access=${cookieValue}` },
    });
    const authedRes = await proxy(authedReq);
    assert.equal(authedRes.status, 200);
  } finally {
    if (previousKey === undefined) {
      delete process.env.INSIGHTS_ACCESS_KEY;
    } else {
      process.env.INSIGHTS_ACCESS_KEY = previousKey;
    }
  }
});
