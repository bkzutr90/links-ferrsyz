// Penyimpanan data.json. Di Vercel: disimpan ke file data.json di branch GitHub (via API).
// Lokal (tanpa GITHUB_*): pakai file ./data.json biasa.
const fs = require("fs");
const path = require("path");

const DEFAULT = {
  profile: { name: "Nama Kamu", bio: "Selamat datang di link saya!", avatar: "😎" },
  links: [{ id: "1", title: "Contoh Link", url: "https://example.com", icon: "🔗", kind: "green" }],
};
const KINDS = ["green", "red", "blue", "grey", "yellow", "purple"];
const useGH = () => !!(process.env.GITHUB_TOKEN && process.env.GITHUB_REPO);
const branch = () => process.env.GITHUB_BRANCH || "data";
const FILE = path.join(process.cwd(), "data.json");

function ghFetch(method, body) {
  const url = `https://api.github.com/repos/${process.env.GITHUB_REPO}/contents/data.json` +
    (method === "GET" ? `?ref=${encodeURIComponent(branch())}&t=${Date.now()}` : "");
  return fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "linkpage",
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
}

async function read() {
  if (!useGH()) {
    try { return { data: JSON.parse(fs.readFileSync(FILE, "utf8")) }; } catch { return { data: DEFAULT }; }
  }
  const r = await ghFetch("GET");
  if (r.status === 404) return { data: DEFAULT };
  if (!r.ok) throw new Error("GitHub read gagal: " + r.status);
  const j = await r.json();
  return { data: JSON.parse(Buffer.from(j.content, "base64").toString("utf8")), sha: j.sha };
}

async function write(data) {
  if (!useGH()) { fs.writeFileSync(FILE, JSON.stringify(data, null, 2)); return; }
  const cur = await read();
  const r = await ghFetch("PUT", {
    message: "update data.json",
    content: Buffer.from(JSON.stringify(data, null, 2)).toString("base64"),
    branch: branch(),
    ...(cur.sha ? { sha: cur.sha } : {}),
  });
  if (!r.ok) throw new Error("GitHub write gagal: " + r.status + " " + (await r.text()).slice(0, 200));
}

const str = (v, n) => String(v ?? "").trim().slice(0, n);

function sanitize(input) {
  const p = input?.profile || {};
  const links = Array.isArray(input?.links) ? input.links.slice(0, 50) : [];
  return {
    profile: { name: str(p.name, 60), bio: str(p.bio, 200), avatar: str(p.avatar, 300) },
    links: links
      .map((l, i) => ({
        id: str(l.id, 40) || String(Date.now() + i),
        title: str(l.title, 60),
        url: str(l.url, 500),
        icon: str(l.icon, 300),
        kind: KINDS.includes(l.kind) ? l.kind : "blue",
      }))
      .filter((l) => l.title && /^(https?:\/\/|mailto:|tel:)/i.test(l.url)),
  };
}

module.exports = { read, write, sanitize };
