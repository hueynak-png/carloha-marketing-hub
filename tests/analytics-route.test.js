import test from "node:test";
import assert from "node:assert/strict";

function analyticsRequest(body, ip = "198.51.100.20") {
  return new Request("http://localhost/api/analytics", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

test("analytics route rejects unsupported event types", async () => {
  const { POST } = await import(`../app/api/analytics/route.js?invalid=${Date.now()}`);

  const response = await POST(analyticsRequest({ type: "arbitrary_evil_event", path: "/x" }, "198.51.100.21"));
  assert.equal(response.status, 400);
});

test("analytics route accepts allowed event types including brochure_export", async () => {
  const { POST } = await import(`../app/api/analytics/route.js?valid=${Date.now()}`);

  const pageRes = await POST(analyticsRequest({ type: "page_view", path: "/vehicles" }, "198.51.100.22"));
  assert.equal(pageRes.status, 200);

  const exportRes = await POST(analyticsRequest({
    type: "brochure_export",
    templateId: "singleVehicle",
    vehicle: "Tiggo9",
    format: "png",
    language: "CN",
  }, "198.51.100.22"));
  assert.equal(exportRes.status, 200);
});

test("analytics route enforces per-IP rate limiting", async () => {
  const { POST } = await import(`../app/api/analytics/route.js?ratelimit=${Date.now()}`);
  const ip = "198.51.100.88";

  for (let i = 0; i < 60; i += 1) {
    const res = await POST(analyticsRequest({ type: "page_view", path: "/" }, ip));
    assert.equal(res.status, 200);
  }

  const blocked = await POST(analyticsRequest({ type: "page_view", path: "/" }, ip));
  assert.equal(blocked.status, 429);
});
