const grid = document.getElementById("movieGrid");
const searchInput = document.getElementById("searchInput");
const filters = document.getElementById("filters");
const adminModal = document.getElementById("adminModal");
const playerModal = document.getElementById("playerModal");
const form = document.getElementById("uploadForm");
const fileInput = document.getElementById("videoFile");
let films = [];
let activeCategory = "Semua";

document.getElementById("year").textContent = new Date().getFullYear();
function escapeHTML(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message; el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}
function showModal(modal) { modal.classList.remove("hidden"); document.body.style.overflow="hidden"; }
function closeModal(modal) {
  modal.classList.add("hidden");
  if (adminModal.classList.contains("hidden") && playerModal.classList.contains("hidden")) document.body.style.overflow="";
}
document.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", () => {
  if (el.dataset.close === "player") {
    const video = document.getElementById("videoPlayer"); video.pause(); video.removeAttribute("src"); video.load();
    closeModal(playerModal);
  } else closeModal(adminModal);
}));
document.getElementById("openAdmin").addEventListener("click", () => showModal(adminModal));
document.getElementById("bannerUpload").addEventListener("click", () => showModal(adminModal));
fileInput.addEventListener("change", () => {
  document.getElementById("fileLabel").textContent = fileInput.files[0]?.name || "Pilih file video";
});
searchInput.addEventListener("input", renderFilms);

async function loadFilms() {
  try {
    const response = await fetch("/api/films");
    if (!response.ok) throw new Error("Gagal memuat koleksi.");
    films = await response.json();
    renderFilters(); renderFilms();
  } catch {
    grid.innerHTML = '<div class="empty-state"><div class="empty-icon">!</div><p>Koleksi belum dapat dimuat. Coba muat ulang halaman.</p></div>';
  }
}
function renderFilters() {
  const categories = ["Semua", ...new Set(films.map(f => f.category || "Lainnya"))];
  filters.innerHTML = categories.map(cat => `<button class="filter ${cat===activeCategory?"active":""}" data-category="${escapeHTML(cat)}">${escapeHTML(cat)}</button>`).join("");
  filters.querySelectorAll("button").forEach(btn => btn.addEventListener("click", () => {
    activeCategory = btn.dataset.category; renderFilters(); renderFilms();
  }));
}
function renderFilms() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = films.filter(f => (activeCategory==="Semua" || f.category===activeCategory) &&
    `${f.title} ${f.description} ${f.category}`.toLowerCase().includes(query));
  if (!visible.length) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">▧</div><p>${films.length ? "Belum ada film yang cocok dengan pencarian." : "Belum ada film. Koleksi baru akan tampil di sini setelah admin mengunggah video."}</p></div>`;
    return;
  }
  grid.innerHTML = visible.map((f, i) => `
    <article class="movie-card" data-id="${escapeHTML(f.id)}" tabindex="0" role="button" aria-label="Putar ${escapeHTML(f.title)}">
      <div class="movie-poster">
        ${f.poster ? `<img src="${escapeHTML(f.poster)}" alt="Poster ${escapeHTML(f.title)}" loading="lazy" onerror="this.style.display='none'">` : `<span class="poster-placeholder">${String(i+1).padStart(2,"0")}</span>`}
        <span class="movie-category">${escapeHTML(f.category || "Lainnya")}</span>
        <div class="play-overlay"><span class="play-circle">▶</span></div>
      </div>
      <div class="movie-details"><h3>${escapeHTML(f.title)}</h3><p>${escapeHTML(f.description || "Putar video untuk mulai menonton.")}</p></div>
    </article>`).join("");
  grid.querySelectorAll(".movie-card").forEach(card => {
    const open = () => playFilm(card.dataset.id);
    card.addEventListener("click", open);
    card.addEventListener("keydown", e => { if (e.key==="Enter" || e.key===" ") { e.preventDefault(); open(); } });
  });
}
function playFilm(id) {
  const film = films.find(f => f.id === id); if (!film) return;
  document.getElementById("playerTitle").textContent = film.title;
  document.getElementById("playerDescription").textContent = film.description || "";
  const video = document.getElementById("videoPlayer");
  video.src = film.videoUrl; video.load();
  showModal(playerModal);
  video.play().catch(() => {});
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  const message = document.getElementById("formMessage");
  const button = document.getElementById("submitUpload");
  const progress = document.getElementById("progress");
  const bar = document.getElementById("progressBar");
  const file = fileInput.files[0];
  if (!file) { message.textContent = "Pilih file video terlebih dahulu."; return; }
  const data = new FormData(form);
  const password = document.getElementById("adminPassword").value;
  const xhr = new XMLHttpRequest();
  button.disabled = true; button.textContent = "Mengunggah..."; message.textContent = "";
  progress.classList.remove("hidden");
  xhr.open("POST", "/api/films");
  xhr.setRequestHeader("x-admin-password", password);
  xhr.upload.onprogress = e => { if (e.lengthComputable) bar.style.width = `${Math.round(e.loaded/e.total*100)}%`; };
  xhr.onload = async () => {
    let result = {};
    try { result = JSON.parse(xhr.responseText); } catch {}
    if (xhr.status >= 200 && xhr.status < 300) {
      form.reset(); document.getElementById("fileLabel").textContent = "Pilih file video";
      closeModal(adminModal); toast("Film berhasil ditambahkan!");
      await loadFilms();
    } else message.textContent = result.error || "Upload gagal. Periksa koneksi dan password admin.";
    button.disabled = false; button.innerHTML = 'Publikasikan film <span>↗</span>';
    progress.classList.add("hidden"); bar.style.width = "0%";
  };
  xhr.onerror = () => {
    message.textContent = "Koneksi terputus. Coba lagi.";
    button.disabled = false; button.innerHTML = 'Publikasikan film <span>↗</span>';
    progress.classList.add("hidden");
  };
  xhr.send(data);
});
loadFilms();