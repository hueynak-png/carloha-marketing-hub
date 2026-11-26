export const INTERNAL_COOKIE = "carloha_internal_access";
const TOKEN_CONTEXT = "carloha-internal-v1";
const encoder = new TextEncoder();

export function getInternalAccessKey() {
  return (process.env.INTERNAL_ACCESS_KEY || process.env.INSIGHTS_ACCESS_KEY || "").trim();
}

export function safeEqual(a = "", b = "") {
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

export async function deriveInternalToken(accessKey) {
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
    encoder.encode(TOKEN_CONTEXT)
  );
  return Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, "0")).join("");
}

export function verifyInternalKey(providedKey = "") {
  const configuredKey = getInternalAccessKey();
  const normalized = String(providedKey || "").trim();
  if (!configuredKey || !normalized) return false;
  return safeEqual(normalized, configuredKey);
}

export async function isInternalUnlocked(cookieStore) {
  const configuredKey = getInternalAccessKey();
  if (!configuredKey || !cookieStore?.get) return false;
  const cookieValue = cookieStore.get(INTERNAL_COOKIE)?.value || "";
  if (!cookieValue) return false;
  const expectedToken = await deriveInternalToken(configuredKey);
  return safeEqual(cookieValue, expectedToken);
}
