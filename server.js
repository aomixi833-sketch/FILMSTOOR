const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const DATA_DIR = path.join(__dirname, "data");
const VIDEO_DIR = path.join(__dirname, "uploads");
const DB_FILE = path.join(DATA_DIR, "films.json");

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(VIDEO_DIR, { recursive: true });
if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, "[]");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/videos", express.static(VIDEO_DIR, {
  setHeaders(res) { res.setHeader("X-Content-Type-Options", "nosniff"); }
}));

function readFilms() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, "utf8")); }
  catch { return []; }
}
function writeFilms(films) {
  fs.writeFileSync(DB_FILE, JSON.stringify(films, null, 2));
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, VIDEO_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["video/mp4", "video/webm", "video/ogg", "video/quicktime"];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Format video tidak didukung. Gunakan MP4, WebM, OGG, atau MOV."));
  }
});

function requireAdmin(req, res, next) {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({ error: "Admin belum diatur. Atur ADMIN_PASSWORD di environment server." });
  }
  const supplied = req.get("x-admin-password");
  if (!supplied || supplied !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Password admin salah." });
  }
  next();
}

app.get("/api/films", (_req, res) => {
  res.json(readFilms().sort((a, b) => b.createdAt - a.createdAt));
});

app.post("/api/films", requireAdmin, upload.single("video"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Pilih file video terlebih dahulu." });
  const title = String(req.body.title || "").trim().slice(0, 100);
  if (!title) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ error: "Judul film wajib diisi." });
  }
  const film = {
    id: crypto.randomUUID(),
    title,
    description: String(req.body.description || "").trim().slice(0, 1000),
    category: String(req.body.category || "Lainnya").trim().slice(0, 40),
    poster: String(req.body.poster || "").trim().slice(0, 500),
    videoUrl: `/videos/${req.file.filename}`,
    originalName: req.file.originalname,
    size: req.file.size,
    createdAt: Date.now()
  };
  const films = readFilms();
  films.push(film);
  writeFilms(films);
  res.status(201).json(film);
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "Ukuran video melebihi batas 2 GB." });
  }
  res.status(400).json({ error: err.message || "Terjadi kesalahan." });
});

app.listen(PORT, () => {
  console.log(`FILMSTOOR berjalan di http://localhost:${PORT}`);
  if (!ADMIN_PASSWORD) console.warn("Atur ADMIN_PASSWORD agar fitur upload admin aktif.");
});