const { checkPassword, makeCookie, clearCookie, isAuthed } = require("../lib/auth");
module.exports = async (req, res) => {
  const a = req.query.a;
  if (a === "me") return res.json({ ok: isAuthed(req) });
  if (a === "logout") { res.setHeader("Set-Cookie", clearCookie()); return res.json({ ok: true }); }
  if (a === "login" && req.method === "POST") {
    if (checkPassword(req.body?.password || "")) {
      res.setHeader("Set-Cookie", makeCookie());
      return res.json({ ok: true });
    }
    await new Promise((r) => setTimeout(r, 800));
    return res.status(401).json({ ok: false, error: "Password salah (atau ENV belum diisi)" });
  }
  res.status(400).json({ ok: false });
};
