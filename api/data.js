const store = require("../lib/store");
const { isAuthed } = require("../lib/auth");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") return res.json((await store.read()).data);
    if (req.method === "POST") {
      if (!isAuthed(req)) return res.status(401).json({ ok: false, error: "Belum login" });
      const clean = store.sanitize(req.body);
      await store.write(clean);
      return res.json({ ok: true, data: clean });
    }
    res.status(405).end();
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
};
