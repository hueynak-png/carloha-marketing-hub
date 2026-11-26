import test from "node:test";
import assert from "node:assert/strict";

import { deriveInternalToken } from "../lib/internalAuth.js";

function authPostRequest(body, ip = "198.51.100.70") {
  return new Request("http://localhost:3000/api/internal-auth", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

test("internal-auth route returns 503 when access key is unconfigured", async () => {
  const prevInternal = process.env.INTERNAL_ACCESS_KEY;
  const prevInsights = process.env.INSIGHTS_ACCESS_KEY;
  delete process.env.INTERNAL_ACCESS_KEY;
  delete process.env.INSIGHTS_ACCESS_KEY;

  try {
    const { POST } = await import(`../app/api/internal-auth/route.js?unconfigured=${Date.now()}`);
    const response = await POST(authPostRequest({ key: "anything" }, "198.51.100.71"));
    assert.equal(response.status, 503);
  } finally {
    if (prevInternal !== undefined) process.env.INTERNAL_ACCESS_KEY = prevInternal;
    if (prevInsights !== undefined) process.env.INSIGHTS_ACCESS_KEY = prevInsights;
  }
});

test("internal-auth route validates key, sets derived HttpOnly cookie, and supports DELETE lock", async () => {
  const prevInternal = process.env.INTERNAL_ACCESS_KEY;
  process.env.INTERNAL_ACCESS_KEY = "li-auto-internal-secret";

  try {
    const { POST, DELETE } = await import(`../app/api/internal-auth/route.js?auth=${Date.now()}`);

    const wrongRes = await POST(authPostRequest({ key: "wrong-key" }, "198.51.100.72"));
    assert.equal(wrongRes.status, 403);

    const okRes = await POST(authPostRequest({ key: "li-auto-internal-secret" }, "198.51.100.72"));
    assert.equal(okRes.status, 200);
    const body = await okRes.json();
    assert.deepEqual(body, { ok: true, unlocked: true });

    const setCookie = okRes.headers.get("set-cookie") || "";
    const match = setCookie.match(/carloha_internal_access=([^;]+)/);
    assert.ok(match, "Expected internal access cookie");
    assert.notEqual(match[1], "li-auto-internal-secret");
    assert.equal(match[1], await deriveInternalToken("li-auto-internal-secret"));

    const lockRes = await DELETE(new Request("http://localhost:3000/api/internal-auth", { method: "DELETE" }));
    assert.equal(lockRes.status, 200);
    assert.match(lockRes.headers.get("set-cookie") || "", /Max-Age=0/);
  } finally {
    if (prevInternal === undefined) delete process.env.INTERNAL_ACCESS_KEY;
    else process.env.INTERNAL_ACCESS_KEY = prevInternal;
  }
});
