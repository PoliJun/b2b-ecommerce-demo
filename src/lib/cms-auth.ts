import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "yard_desk_cms";

export function cmsPassword() {
  return (process.env.CMS_PASSWORD || import.meta.env.CMS_PASSWORD || "").trim();
}

export function cmsConfigured() {
  return cmsPassword().length >= 8;
}

function tokenFor(password: string) {
  return createHmac("sha256", password).update("yard-desk-cms").digest("hex");
}

export function sessionCookie(password: string) {
  return `${COOKIE}=${tokenFor(password)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`;
}

export function clearSessionCookie() {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function readCookie(header: string | null, name = COOKIE) {
  if (!header) return "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return "";
}

export function isCmsRequest(request: Request) {
  const password = cmsPassword();
  if (!cmsConfigured()) return false;
  const cookie = readCookie(request.headers.get("cookie"));
  const expected = tokenFor(password);
  const left = Buffer.from(cookie);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function passwordMatches(input: string) {
  const password = cmsPassword();
  if (!cmsConfigured()) return false;
  const left = Buffer.from(input);
  const right = Buffer.from(password);
  return left.length === right.length && timingSafeEqual(left, right);
}
