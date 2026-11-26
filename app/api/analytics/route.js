import { NextResponse } from "next/server.js";
import { recordAnalyticsEvent } from "../../../lib/analyticsStore.js";
import { checkRateLimit, getClientIp } from "../../../lib/rateLimit.js";

const ALLOWED_EVENT_TYPES = new Set([
  "page_view",
  "material_open",
  "request_submit",
  "assistant_question",
  "assistant_poor_answer",
  "brochure_export",
]);

const ACCEPTED_STRING_FIELDS = [
  "type",
  "path",
  "vehicle",
  "category",
  "materialType",
  "title",
  "templateId",
  "format",
  "language",
];

const ANALYTICS_RATE_LIMIT = { windowMs: 60_000, max: 60 };

function sanitizeEvent(payload = {}) {
  const event = {};
  for (const field of ACCEPTED_STRING_FIELDS) {
    const raw = payload[field];
    if (raw === undefined || raw === null) continue;
    const cleaned = String(raw).trim().slice(0, 160);
    if (cleaned) event[field] = cleaned;
  }
  return event;
}

export async function POST(request) {
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`analytics:${clientIp}`, ANALYTICS_RATE_LIMIT);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Too many analytics events." }, { status: 429 });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid analytics payload." }, { status: 400 });
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload) || !payload.type) {
    return NextResponse.json({ error: "Missing analytics event type." }, { status: 400 });
  }

  const type = String(payload.type).trim();
  if (!ALLOWED_EVENT_TYPES.has(type)) {
    return NextResponse.json({ error: "Unsupported analytics event type." }, { status: 400 });
  }

  const sanitized = sanitizeEvent({ ...payload, type });
  recordAnalyticsEvent({
    ...sanitized,
    ip: clientIp,
  });

  return NextResponse.json({ ok: true });
}
