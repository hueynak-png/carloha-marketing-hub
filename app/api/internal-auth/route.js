import { NextResponse } from "next/server.js";
import { cookies } from "next/headers.js";
import {
  INTERNAL_COOKIE,
  deriveInternalToken,
  getInternalAccessKey,
  isInternalUnlocked,
  verifyInternalKey,
} from "../../../lib/internalAuth.js";
import { checkRateLimit, getClientIp } from "../../../lib/rateLimit.js";

const INTERNAL_AUTH_RATE_LIMIT = { windowMs: 60_000, max: 10 };

export async function GET() {
  const configured = Boolean(getInternalAccessKey());
  if (!configured) {
    return NextResponse.json({ unlocked: false, configured: false });
  }
  const cookieStore = await cookies();
  const unlocked = await isInternalUnlocked(cookieStore);
  return NextResponse.json({ unlocked, configured: true });
}

export async function POST(request) {
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`internal-auth:${clientIp}`, INTERNAL_AUTH_RATE_LIMIT);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  const configuredKey = getInternalAccessKey();
  if (!configuredKey) {
    return NextResponse.json(
      { error: "Internal access key is not configured on the server." },
      { status: 503 }
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const providedKey = String(payload?.key || "").trim();
  if (!verifyInternalKey(providedKey)) {
    return NextResponse.json(
      { error: "Invalid access key." },
      { status: 403 }
    );
  }

  const token = await deriveInternalToken(configuredKey);
  const response = NextResponse.json({ ok: true, unlocked: true });
  response.cookies.set(INTERNAL_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: request.url.startsWith("https://"),
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return response;
}

export async function DELETE(request) {
  const response = NextResponse.json({ ok: true, unlocked: false });
  response.cookies.set(INTERNAL_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: request.url.startsWith("https://"),
    path: "/",
    maxAge: 0,
  });
  return response;
}
