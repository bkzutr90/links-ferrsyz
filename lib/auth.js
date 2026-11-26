const crypto = require("crypto");
const COOKIE = "lt_session";
const secret = () => process.env.SESSION_SECRET || "";
const hmac = (s) => crypto.createHmac("sha256", secret()).update(s).digest("hex");
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();

function checkPassword(pw) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || !secret()) return false;
  return crypto.timingSafeEqual(sha(pw), sha(real));
}
function makeCookie() {
  const exp = Date.now() + 7 * 864e5;
  return `${COOKIE}=${exp}.${hmac(String(exp))}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${7 * 86400}`;
}
const clearCookie = () => `${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`;
function isAuthed(req) {
  const m = (req.headers.cookie || "").match(new RegExp(COOKIE + "=([^;]+)"));
  if (!m || !secret()) return false;
  const [exp, sig] = m[1].split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = hmac(exp);
  return sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good));
}
module.exports = { checkPassword, makeCookie, clearCookie, isAuthed };
