import { NextResponse } from "next/server.js";

const INSIGHTS_COOKIE = "carloha_insights_access";
const SESSION_TOKEN_CONTEXT = "carloha-insights-v1";
const encoder = new TextEncoder();

function safeEqual(a = "", b = "") {
  const left = String(a);
  const right = String(b);
  const maxLength = Math.max(left.length, right.length);
  let mismatch = left.length ^ right.length;
  for (let i = 0; i < maxLength; i += 1) {
    const leftCode = i < left.length ? left.charCodeAt(i) : 0;
    const rightCode = i < right.length ? right.charCodeAt(i) : 0;
    mismatch |= leftCode ^ rightCode;
  }
  return mismatch === 0;
}

export async function deriveSessionToken(accessKey) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(String(accessKey || "")),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(SESSION_TOKEN_CONTEXT)
  );
  return Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, "0")).join("");
}

const ACCESS_FORM_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Insights Access — Carloha Marketing Hub</title>
<style>
  * { box-sizing:border-box; margin:0; padding:0; }
  body { display:flex; align-items:center; justify-content:center; min-height:100vh;
    background:#F6F7F9; font-family:Inter,Arial,sans-serif; color:#0F172A; }
  form { display:grid; gap:16px; width:100%; max-width:380px; padding:32px;
    background:#fff; border:1px solid #E5E7EB; border-radius:24px;
    box-shadow:0 8px 24px rgba(15,23,42,.06); }
  h1 { font-size:24px; }
  p { color:#64748B; font-size:14px; line-height:1.5; }
  input { width:100%; padding:12px 14px; border:1px solid #CBD5E1; border-radius:14px;
    font-size:16px; color:#0F172A; }
  input:focus { outline:none; box-shadow:0 0 0 3px rgba(232,83,30,.16); border-color:#E8531E; }
  button { padding:12px; background:#E8531E; border:0; border-radius:14px;
    color:#fff; font-weight:700; font-size:16px; cursor:pointer; }
  button:hover { background:#C94112; }
  .error { color:#C94112; font-size:13px; font-weight:700; }
</style>
</head>
<body>
<form method="post">
  <h1>Insights Access</h1>
  <p>Enter the access key to view the analytics dashboard.</p>
  <input type="password" name="key" placeholder="Access key" autofocus required>
  %ERROR%
  <button type="submit">Access Insights</button>
</form>
</body>
</html>`;

export async function proxy(request) {
  const { nextUrl, cookies } = request;

  if (!nextUrl.pathname.startsWith("/insights")) {
    return NextResponse.next();
  }

  const accessKey = process.env.INSIGHTS_ACCESS_KEY || "";
  if (!accessKey) {
    return NextResponse.rewrite(new URL("/_not-found", request.url));
  }

  const expectedToken = await deriveSessionToken(accessKey);

  // Cookie check — already authorized
  const cookieValue = cookies.get(INSIGHTS_COOKIE)?.value || "";
  if (cookieValue && safeEqual(cookieValue, expectedToken)) {
    return NextResponse.next();
  }

  // POST: validate key from form body, set cookie
  if (request.method === "POST") {
    let body;
    try {
      body = await request.formData();
    } catch {
      return new NextResponse("Invalid request", { status: 400 });
    }
    const providedKey = body.get("key")?.toString().trim() || "";
    if (safeEqual(providedKey, accessKey)) {
      const response = NextResponse.redirect(new URL("/insights", request.url));
      response.cookies.set(INSIGHTS_COOKIE, expectedToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: nextUrl.protocol === "https:",
        path: "/insights",
        maxAge: 60 * 60 * 24 * 14,
      });
      return response;
    }
    // Invalid key — show form with error
    return new NextResponse(
      ACCESS_FORM_HTML.replace("%ERROR%", '<p class="error">Invalid access key. Please try again.</p>'),
      { status: 403, headers: { "Content-Type": "text/html" } }
    );
  }

  // GET without cookie — show access form
  return new NextResponse(
    ACCESS_FORM_HTML.replace("%ERROR%", ""),
    { status: 401, headers: { "Content-Type": "text/html" } }
  );
}

export const config = {
  matcher: ["/insights/:path*"],
};
