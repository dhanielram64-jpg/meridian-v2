# HERMES TASK — "MERIDIAN 01" (INTERACTIVE 3D PRODUCT SCROLLYTELLING, AWWWARDS SOTY/SOTD BAR)

Load skill: `awwwards-master-director`, `ui-ux-pro-max`, `frontend-design`, `top-design`, `threejs-fundamentals`, `threejs-geometry`, `threejs-materials`, `threejs-lighting`, `threejs-textures`, `threejs-shaders`, `threejs-performance`, `gsap-framer-scroll-animation`, `lenis-smooth-scroll`, `web-design-guidelines`, `director-ui-critic`, `director-worker-orchestrator`.

> Kamu adalah **Worker**. Standar kualitas: **Awwwards Site of the Day/Site of the Year** — art direction kuat, koreografi gerak terarah, detail material meyakinkan, 60 FPS, aksesibilitas lolos. Kerjakan bertahap per fase; setelah tiap fase perbarui `/data/data/com.termux/files/home/PROGRESS.md`. Proyek lama (`highwater`, `seketika`, `piringhitam`, `celup`, `denyut`) sudah dihapus — jangan dibuat lagi. Direktori kerja: `/data/data/com.termux/files/home/meridian/`.

---

## 1. Konsep

**MERIDIAN 01** — *"Time, without the noise."*

**Interactive 3D Product Scrollytelling** satu halaman untuk **jam tangan mekanik fiktif**. Pengguna **tidak mengetik, tidak memilih, tidak menekan apa pun** — hanya scroll, dan satu jam tangan 3D prosedural di depan mata dibuka, diputar, dibongkar, dirakit, dan dipakai di pergelangan imajiner. Setiap bab adalah satu bidikan kamera sinematik yang membuka satu bagian jam dan satu gagasan tentang waktu.

**Busur cerita (7 bab, satu dunia kontinu):**
1. **Intro** — jam utuh melayang di ruang ink hijau gelap, dial menunjukkan 10:09:00. *"Time, without the noise."*
2. **The Case** — kamera mengorbit menyusuri flank baja 316L; cahaya menyapu brushing searah.
3. **The Dial** — makro enamel fired; dua belas indeks terpasang menangkap cahaya; tanpa lume, tanpa glow.
4. **The Hands** — makro jarum; sub-dial detik melangkah 6 kali per detik (21,600 vph); waktu di HUD berjalan mengikuti scroll.
5. **The Crown** — scroll memutar crown berknurling; indikator **POWER RESERVE** naik 00H → 42H.
6. **Calibre M-01** — kamera menyusuri sisi jam ke **punggung**, caseback sapphire terbuka, dan seluruh movement **meledak terpisah** (bridge, gear train yang benar-benar berputar bertautan, balance wheel berosilasi 3 Hz, mainspring barrel, 21 ruby jewel, sekrup). Puncak visual situs.
7. **The Strap** — kamera kembali ke depan-profil; tali kulit veg-tan tumbuh melengkung dari lug, jahitan saddle-stitch terlihat; warna kulit menghangat.
8. **Final** — semua terakit kembali, jam menunjuk **10:10:42**, reserve penuh 42H. *"Wind it once. Wear it for forty-two hours."*

**Semua copy website berbahasa Inggris** (persis §4). Instruksi file ini untukmu tetap Indonesia.

**Formula referensi (ambil mekaniknya, bukan visualnya):**
- **Apple-style scroll-driven product film** — satu timeline scroll menggerakkan kamera, material, mekanisme, dan teks; scroll native, tanpa scroll-jacking.
- **Lusion v3 (SOTY 2023) / Igloo Inc (SOTY 2024)** — satu objek matang dengan material & pencahayaan sempurna mengalahkan banyak efek.
- **Telescope (SOTD 7.75) / Faint Film** — tipografi editorial sinematik di atas bidikan makro; teks bagian dari gambar.
- **OFF+BRAND. Lando Norris (SOTY 2025)** — palet disiplin 3 warna, tipografi raksasa, gerak yang punya satu keluarga easing.
- **By-Kin + rubrik juri (Design 40 · Usability 30 · Creativity 20 · Content 10)** — konten terbaca tanpa JS, 60 FPS, reduced-motion, aksesibilitas.

**Keputusan tegas:** tanpa audio, tanpa backend, tanpa aset eksternal (tidak ada GLB/GLTF, HDRI, gambar, video; fon di-self-host lokal, tanpa CDN). Seluruh geometri, material, tekstur (CanvasTexture prosedural), dan poster fallback dibuat kode. Tanpa post-processing (tanpa EffectComposer/Bloom) — keindahan datang dari PBR, environment prosedural, dan komposisi.

---

## 1A. Kesiapan Komersial (WAJIB — proyek akan dijual)

Website ini akan dijual sebagai **produk digital / template premium** (sumber kode + build) dan/atau showpiece portofolio. Karena itu bangun sebagai produk yang bersih secara hukum, mandiri, dan mudah di-white-label:

1. **Nol request eksternal.** Fon (Bodoni Moda, Archivo, IBM Plex Mono) **self-host**: unduh WOFF2 dari Google Fonts (atau rilis resmi) ke `public/fonts/`, tulis `@font-face` lokal di CSS dengan `font-display: swap`, preload 2 file terpenting (`Bodoni Moda` display & `Archivo` body). Hapus semua `<link>`/`preconnect` ke fonts.googleapis.com / fonts.gstatic.com. Sitasi hasil: tidak ada request jaringan pihak ketiga sama sekali, situs jalan offline setelah build. Sertakan lisensi OFL tiap fon di `public/fonts/OFL-*.txt`.
2. **Lisensi bersih.** Semua pustaka berlisensi permisif: `three` (MIT), `gsap` (lisensi standar GSAP — boleh untuk proyek komersial; jangan pakai plugin berbayar), `lenis` (MIT). Tulis `THIRD_PARTY_LICENSES.md` di root berisi nama pustaka, versi, lisensi, tautan. Tulis `LICENSE-TEMPLATE.md` berisi lisensi jual: hak pakai untuk satu situs/klien oleh pembeli, dilarang menjual ulang sumber kode apa adanya (sesuaikan nama penjual nanti). `package.json`: `"private": true`, `"license": "SEE LICENSE IN LICENSE-TEMPLATE.md"`, `"version": "1.0.0"`, `"description"` Inggris.
3. **Aset 100% orisinal & bebas merek asli.** Seluruh geometri, tekstur kanvas, poster SVG, favicon, copy, dan nama `MERIDIAN 01` diciptakan dari nol — jangan meniru desain, logo, nama model, teks dial, atau materi pemasaran merek jam asli mana pun. Jangan pernah memakai frasa `Swiss Made`/klaim sertifikasi. Nama `MERIDIAN` & desain jam adalah konten demo fiktif — tulis di `README.md` bahwa pembeli wajib mengganti merek & narasi demo sebelum promosi komersial merek nyata.
4. **README untuk pembeli (`README.md`, bahasa Inggris):** ringkasan produk, fitur (3D scrollytelling nol input, tanpa audio, tanpa tracking/kuki, tanpa backend, offline-ready, reduced-motion, fallback tanpa WebGL/JS, mobile parity), struktur folder, cara menjalankan (`npm install`, `npm run dev`, `npm run build`, `npm run preview`), peta mengubah konten (semua copy di `index.html` per bab; range bab & angka timeline di `config.js`; pose kamera & air/eksplod di `gl/keyframes.js`; warna & ukuran HUD di CSS + `gl/materials.js`; nama merek di `index.html`, `404.html`, `public/favicon.svg`, poster SVG), persyaratan browser (WebGL2 + ES modules), catatan performa, catatan aksesibilitas, dan peringatan merek fiktif di atas.
5. **Privasi sebagai fitur jual:** tanpa cookie, tanpa localStorage, tanpa analytics, tanpa form, tanpa font CDN. Jangan menambahkan pelacakan apa pun.
6. **Kualitas rilis:** `npm run build` menghasilkan `dist/` statis yang bisa di-host di Netlify/Vercel/GitHub Pages/static hosting apa pun; pastikan `dist/` tidak memuat URL eksternal (cek `grep -r "fonts.googleapis\\|fonts.gstatic\\|http" dist/`), tidak ada sourcemap/secret; `404.html` ikut ter-build ke `dist/404.html`.

---

## 2. Stack & Arsitektur

**Stack:** Vite (MPA, `appType: 'mpa'`) + Vanilla JS ES modules + Three.js + GSAP (+ ScrollTrigger) + Lenis. Deps: `three`, `gsap`, `lenis`; dev: `vite`. Addons resmi Three yang boleh: `RoundedBoxGeometry`, `RoomEnvironment` (opsional bila env kustom gagal). Tanpa React/Tailwind/Barba/Swup/OrbitControls/SplitText/plugin GSAP berbayar.

**Direktori:** `/data/data/com.termux/files/home/meridian/`

```
meridian/
  package.json            # "type":"module", "private":true, versi 1.0.0; scripts: dev, build, preview
  vite.config.js          # appType 'mpa'; input index.html + 404.html; base '/'
  README.md               # dokumentasi pembeli (Inggris) — §1A.4
  LICENSE-TEMPLATE.md     # lisensi template komersial — §1A.2
  THIRD_PARTY_LICENSES.md # three, gsap, lenis, fon OFL — §1A.2
  public/favicon.svg      # lingkaran dial bone + 2 jarum di kotak ink #0D1411
  public/fonts/           # Bodoni Moda, Archivo, IBM Plex Mono (WOFF2, self-host) + OFL-*.txt
  index.html              # SEMUA markup & copy final (§4) statis, termasuk poster SVG blueprint jam
  404.html                # halaman 404 minimal (ink + dial SVG), tanpa WebGL
  src/
    main.js               # boot DOM dulu; lazy import('gl/director.js') setelah first paint; init story
    config.js             # durasi scroll, range bab, konstanta timeline (detik watch, reserve, explode)
    story.js              # scroll → progress → bab aktif, HUD (jam, reserve, rail bab), panggil director
    core/
      scroll.js           # Lenis (autoRaf:false, lerp 0.1) + ScrollTrigger di satu gsap.ticker; destroy bersih
      motion.js           # clamp, lerp, smoothstep, easeInOutSine, matchMedia reduced-motion
      dom.js              # helper kecil
    gl/
      director.js         # orkestrasi: stage + watch, setProgress(p), pointer parallax, loop, dispose
      stage.js            # renderer, camera, resize, DPR cap, lights, fog, pause hidden
      env.js              # environment studio prosedural (light cards → PMREM) untuk highlight metal panjang
      materials.js        # semua material PBR + CanvasTexture prosedural (brushing, enamel, leather, stripes, perlage, dial print)
      shapes.js           # helper geometri: gear bergerigi, jarum (Extrude), bridge (Shape bezier), tali (ribbon), spiral hairspring
      watch.js            # rakit MERIDIAN 01 lengkap + registry part + update(state) (waktu, explode, reserve, strap, tick)
      keyframes.js        # tabel pose kamera + eksplosi per progres + interpolasi smoothstep per segmen
    styles/
      base.css            # tokens, reset, tipografi, header, HUD, footer, 404, poster
      story.css           # layout .story/.stage, bab overlay, scrim, HUD reserve & rail, breakpoint
      motion.css          # keyframes ringan, prefers-reduced-motion
```

**Rute:** `/` (`index.html`) dan `/404.html`. Tanpa router — satu pengalaman scroll.

### 2.1 Struktur DOM (`index.html`)
- `<html lang="en">`; `<head>`: title & meta §4.6, `theme-color #0D1411`, og tags, `<link rel="preload" as="font" type="font/woff2" href="/fonts/…" crossorigin>` untuk 2 fon utama, `<script type="module" src="/src/main.js">`. **Tanpa** preconnect/stylesheet eksternal.
- `a.skip` (`Skip to the story`) → `#story`.
- `<div class="poster" aria-hidden="true">` — **blueprint SVG jam** inline (lingkaran dial ganda, 12 indeks, minute track 60 tick, jarum jam & menit di 10:09, sub-dial detik di 6, lug kiri-kanan, crown di kanan, garis bantu tipis + label mono `MERIDIAN 01` / `SCALE 1:1` / `CAL. M-01`). Garis `--bone` opacity 0.55 di atas latar ink + gradien radial hangat; fixed inset 0; disembunyikan `html.has-gl .poster { display:none }`.
- `<canvas id="gl" aria-hidden="true">` — fixed inset 0, z-index 0.
- `<header class="site-head">`: kiri wordmark `MERIDIAN` (serif display + superscript `01` mono amber); kanan mono `CALIBRE M-01 · 21,600 VPH` (mobile: `M-01 · 21,600 VPH`). Fixed, `pointer-events:none` kecuali wordmark.
- `<div class="hud" aria-hidden="true">`:
  - `.hud-time` kanan-atas di bawah header: mono amber `10:09:00` (id `hud-time`) — berjalan mengikuti scroll.
  - `.hud-reserve` kanan-tengah (desktop) / chip di bawah header (mobile): label mono `POWER RESERVE`, angka `00H` → `42H` (id `hud-reserve`), bar vertikal hairline 2px dengan isi amber (tinggi `reserve/42`), muncul (opacity) saat `p ≥ 0.355`, tetap terlihat sampai akhir.
  - `.hud-rail` kiri-bawah (desktop) / tersembunyi di mobile: 6 tick kecil bernomor `01 … 06` (Case, Dial, Hands, Crown, Calibre, Strap) — aktif = amber, lewat = bone 0.5, belum = bone 0.2.
- `<main id="story" class="story">` (tinggi `900vh`, mobile `860vh`):
  - `<div class="stage">` (`position: sticky; top:0; height:100svh; overflow:hidden`):
    - `.scrim` gradien gelap lembut (kiri-bawah & atas) untuk keterbacaan teks.
    - Semua `<section class="chapter" data-chapter="…">` (§4.1): intro, case, dial, hands, crown, movement, strap, final (stacked absolute; `final` varian center).
- `<footer class="site-foot">` setelah `main`: wordmark serif italic besar `Meridian 01`, tagline, colophon §4.5, `Back to top ↑`.
- Tanpa JS/GL: `main` mengalir vertikal normal (bab berurutan di atas ink + poster blueprint di belakang hero), header/footer/HUD statis (HUD disembunyikan di no-JS), semua copy terbaca.

### 2.2 Boot & Fallback
- `main.js` boot DOM + `story.js` (bab, HUD, rail bekerja **tanpa** WebGL di atas poster) → first paint + `requestIdleCallback` (fallback 50ms) → `import('./gl/director.js')`. Sukses + WebGL2 → `html.has-gl`, `director.init()`, `director.setProgress(currentProgress)`. Gagal → `html.has-fallback`, poster tetap, pengalaman teks + HUD tetap jalan.
- `director` stub aman sebelum siap (menyimpan `pendingProgress`).

### 2.3 Scroll & Timeline (`core/scroll.js`, `story.js`, `config.js`)
- `.story { height: 900vh }` (mobile `860vh`); scroll native; sticky CSS; **tanpa** pin ScrollTrigger; **tanpa** `preventDefault` wheel.
- Lenis `{ autoRaf:false, lerp:0.1, smoothWheel:true }`; `lenis.on('scroll', ScrollTrigger.update)`; `gsap.ticker.add(t => lenis.raf(t*1000))`; `gsap.ticker.lagSmoothing(0)`; reduced-motion → tanpa Lenis (scroll native).
- ScrollTrigger: `trigger:'#story'`, `start:'top top'`, `end:'bottom bottom'`, `scrub: reduced ? true : 0.5`, `onUpdate: self => story.setProgress(self.progress)`. `p` 0..1 satu-satunya sumber kebenaran; semua state dunia = fungsi murni dari `p` (+ waktu untuk osilasi balance & tick).
- `story.setProgress(p)`:
  - Bab aktif: `intro [0,0.075)`, `case [0.08,0.17)`, `dial [0.17,0.26)`, `hands [0.26,0.37)`, `crown [0.37,0.48)`, `movement [0.48,0.70)`, `strap [0.76,0.86)`, `final [0.90,1.0]`. Di antara range = jeda tanpa teks (dunia saja). Toggle `.is-active` + `aria-hidden`; hanya satu aktif.
  - HUD waktu: `watchSeconds = 10*3600 + 9*60 + 102 * p` (10:09:00 → 10:10:42); format `HH:MM:SS`; update tiap perubahan `p` (string hanya ditulis bila berubah).
  - Reserve: `reserve = 42 * clamp((p - 0.37) / 0.10, 0, 1)` → HUD `NNH` + bar.
  - Rail bab aktif mengikuti bab (Case=01 … Strap=06; intro/final tidak menandai).
  - Panggil `director.setProgress(p)`.

---

## 3. Design System & Dunia 3D

### 3.1 Art direction
**Mood:** meja pembuat jam di ruang gelap — satu objek baja & kuningan tersorot cahaya studio yang lembut dan panjang; kertas bone untuk tipografi; kuningan amber untuk data. Mewah, tenang, presisi; tanpa neon, tanpa ungu, tanpa kartu. Setiap frame harus terlihat seperti still foto produk kelas majalah.

**Palet (token CSS + material):**
- UI: `--ink: #0D1411` · `--ink-2: #141D18` · `--bone: #EDE6D6` · `--bone-dim: rgba(237,230,214,0.66)` · `--amber: #C8A061` (HUD, kicker, tick, fokus) · `--line: rgba(237,230,214,0.2)` · `--ruby: #B2333B`.
- Latar CSS body: `radial-gradient(120% 90% at 50% 42%, #1B2620 0%, #0D1411 55%, #070B09 100%)` + grain SVG turbulence opacity 0.045 fixed + vignette radial CSS halus di atas canvas (`pointer-events:none`).
- Material: baja brushed `#C6CACD` (metalness 1, roughness 0.32 + roughness map brushing) · baja polished `#D8DCDE` (roughness 0.07) · kuningan `#C8A061` (roughness 0.24) · gilt movement `#B08A4F` (roughness 0.38) · enamel dial `#EDE6D6` (clearcoat 1, roughness 0.28) · sapphire `rgba(255,255,255,0.10)` (roughness 0.02, envMapIntensity 1.6, depthWrite false) · kulit `#7A4E2E` → final `#6B4126` (roughness 0.82) · ruby `#B2333B` (clearcoat 1) · sekrup baja polished · jarum jam/menit baja polished, jarum detik & sub-detik kuningan.
- `::selection` amber bg ink text.

**Tipografi (self-host WOFF2 di `public/fonts/`, `@font-face` lokal `font-display: swap`; fallback `Didot, Georgia, serif` / `Helvetica Neue, Arial` / `ui-monospace`):**
- Display serif: **Bodoni Moda** (opsz 6..96, wght 400..700, italic). H1 hero `clamp(2.9rem, 7.4vw, 7.8rem)`, line-height 0.94, weight 400, letter-spacing -0.015em; H2 bab `clamp(2.1rem, 4.8vw, 4.7rem)`, weight 400; italic untuk kata penekanan (mis. *forty-two hours*).
- UI/body: **Archivo** (wdth 100, wght 400/500/600). Body bab `clamp(1rem, 1.05vw, 1.125rem)`, line-height 1.62, max 46ch, `--bone-dim`; sub hero `clamp(1.05rem, 1.3vw, 1.3rem)` `--bone-dim`.
- Mono/data: **IBM Plex Mono** (400/500), uppercase 0.7–0.8rem, tracking 0.09em — kicker, HUD, rail, tick, label footer.
- File yang di-self-host (subset latin, WOFF2 variable): `BodoniModa[opsz,wght].woff2` (+ italic), `Archivo[wdth,wght].woff2` (+ italic), `IBMPlexMono-400.woff2`, `IBMPlexMono-500.woff2` — masing-masing dengan file lisensi OFL di `public/fonts/`. Jangan memuat CSS Google Fonts dari CDN.

**Layout bab (overlay):**
- `.chapter` absolute inset 0, flex column justify-end, padding `0 clamp(20px, 6vw, 96px) clamp(56px, 9vh, 104px) clamp(20px, 6vw, 96px)`; desktop padding-left `clamp(72px, 9vw, 140px)` (menghindari rail kiri); konten `max-width: 34rem`. `final` = center (justify-center align-center text-align center max-width 46rem).
- Kicker mono amber; jarak kicker→H2 14px; H2→body 18px; body `--bone-dim`. `movement` bab menampilkan **strip data** di bawah body: mono 0.68rem `POWER RESERVE 42H · JEWELS 21 · FREQUENCY 21,600 VPH · PARTS 214` warna `--bone-dim` opacity .8, letter-spacing .12em (satu baris, wrap rapi di mobile).
- Animasi bab: opacity 0→1 + translateY 24px→0 + blur? tanpa blur (mahal) — 620ms `--ease-out`; keluar 340ms; hanya `.is-active` terlihat di `html.has-gl`; tanpa JS → semua bab static flow (padding 96px 24px, hairline pemisah, latar ink).
- Scrim `.scrim`: `linear-gradient(to top, rgba(7,11,9,0.82) 0%, rgba(7,11,9,0.42) 34%, transparent 62%), linear-gradient(to bottom, rgba(7,11,9,0.6), transparent 16%)`; bab center diberi scrim lebih gelap via class `.is-center` pada `.stage` (toggle JS).
- Header: fixed z-30, padding 22px clamp(20px, 4vw, 48px); wordmark Bodoni Moda 1.35rem `MERIDIAN` + sup `01` mono amber 0.68rem; kanan mono 0.72rem `--bone-dim` tracking .1em. Gradient top scrim halus.
- HUD time: fixed top `74px` right `clamp(20px,4vw,48px)`, mono 0.82rem amber, `font-variant-numeric: tabular-nums`.
- HUD reserve (desktop ≥900px): fixed right `clamp(20px,4vw,48px)` top 50% translateY(-50%), text-align right; label mono 0.62rem `--bone-dim`; angka mono 0.9rem bone; bar vertikal 2px × 180px `--line` di kanan dengan isi amber dari bawah; opacity 0 → 1 (450ms) saat muncul. Mobile: fixed top 74px kanan, chip kecil horizontal (label + angka + bar 2px × 72px).
- Rail (desktop): fixed left `clamp(20px,3vw,40px)` bottom `clamp(24px,5vh,48px)`; 6 item kolom: `01` mono amber/bone + garis 18px; aktif = amber + label nama bab muncul (Bodoni italic 0.95rem bone) di kanan nomor; non-aktif = hanya nomor & garis pendek. Mobile disembunyikan.
- Skip link: kotak amber teks ink muncul saat fokus.
- Fokus keyboard: `outline: 2px solid var(--amber); outline-offset: 4px`.
- Footer: padding `clamp(72px, 12vw, 160px) clamp(20px, 4vw, 48px) 40px`, hairline atas `--line`; wordmark `Meridian 01` Bodoni italic `clamp(3rem, 10vw, 9rem)`; grid 2 kolom (tagline kiri, colophon kanan); baris bawah mono 0.68rem `--bone-dim`: `© 2026 MERIDIAN — a fictional object` + `Back to top ↑`.
- Motion tokens: `--ease-out: cubic-bezier(0.16,1,0.3,1)`; bab 620/340ms; HUD 450ms; Lenis lerp 0.1; kamera mengikuti scrub (halus karena Lenis). Reduced-motion: transisi bab/HUD 0ms, tanpa Lenis, tanpa idle drift, tanpa pointer parallax, tanpa osilasi balance & grain animasi; scroll tetap menggerakkan kamera, waktu jam, reserve, eksplosi, tali.

### 3.2 Stage, Environment, Cahaya (`gl/stage.js`, `gl/env.js`)
- `WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference:'high-performance' })`; `outputColorSpace = SRGBColorSpace`; `toneMapping = ACESFilmicToneMapping`; `toneMappingExposure = 1.05`; tanpa shadow map (objek melayang di void; tidak perlu bayangan lantai). Clear alpha 0 → gradien CSS body terlihat; `scene.fog = new FogExp2(0x0D1411, 0.028)` (halus, untuk kedalaman bagian yang meledak).
- Camera `PerspectiveCamera(30, aspect, 0.1, 80)`.
- **Environment prosedural (`env.js`):** buat `Scene` kecil berisi "light cards": plane emissive besar hangat `#FFE7C4` intensity 6 di kiri-atas `(-4, 4, 3)` ukuran 6×4 menghadap objek; strip dingin `#B9D2FF` intensity 3 di kanan `(5, 1, -2)` ukuran 2×5; strip overhead tipis `#FFFFFF` intensity 2 di `(0, 6, 0)`; sisanya ruang gelap `#0A0F0D`. Render dengan `PMREMGenerator.fromScene(envScene, 0.02)` → `scene.environment`; `scene.environmentIntensity = 1.0`; dispose generator & env. (Ini memberi garis highlight panjang khas foto jam tangan.)
- Lampu langsung: `DirectionalLight(0xFFE2BC, 2.0)` dari `(-4, 5, 5)` (key hangat), `DirectionalLight(0x9FBBE0, 0.9)` dari `(5, 2, -4)` (rim dingin), `HemisphereLight(0xE8E0D0, 0x0D1411, 0.22)`.
- Resize via `ResizeObserver` (window) → renderer size, camera aspect. DPR `min(devicePixelRatio, innerWidth < 768 ? 1.25 : 1.75)`. Pause loop saat `document.hidden`. Satu loop: `gsap.ticker.add(loop)`; di loop panggil `director.tick(time)` → `watch.update(state)` → `renderer.render`.

### 3.3 Material & Tekstur Prosedural (`gl/materials.js`)
Semua tekstur = `CanvasTexture` (SRGB untuk map warna; NoColorSpace untuk roughness/bump), `anisotropy = renderer.capabilities.getMaxAnisotropy()` (cap 8), `wrapS/T = RepeatWrapping` bila perlu.
- **Brushed steel roughness map:** kanvas 512², latar abu `#8a8a8a` + 1200 garis tipis acak sejajar (horizontal) terang/gelap → roughness map untuk bodi case & lug; `metalness 1`, `roughness 0.32`, `color #C6CACD`, `envMapIntensity 1.25`. Bila tersedia (`'anisotropy' in mat`), set `anisotropy = 0.55`, `anisotropyRotation = Math.PI/2` untuk case flank; bungkus try/guard.
- **Polished steel:** tanpa map, `metalness 1`, `roughness 0.07`, `color #D8DCDE`, `envMapIntensity 1.4` (bezel, crown, sekrup, jarum).
- **Geneva stripes (bridges):** kanvas 512² garis diagonal lebar bergradasi (14 strip, tiap strip gradasi halus) → roughness map (0.28–0.5) + map tipis; material `metalness 1`, `color #B08A4F`, `roughness 0.4`.
- **Perlage (main plate):** kanvas 256² pola lingkaran tumpang tindih (spiral halus) → roughness map; `metalness 1`, `color #A8834B`, `roughness 0.42`.
- **Enamel dial:** kanvas 1024²: latar `#EDE6D6` + noise halus 3000 titik alpha 0.02; dipakai sebagai map + roughnessMap tipis; material `MeshPhysicalMaterial({ color:#EDE6D6, roughness:0.28, clearcoat:1, clearcoatRoughness:0.05, metalness:0 })`.
- **Dial print texture (1024², transparan di atas enamel):** minute track (60 tick, tiap 5 lebih panjang, warna `#2A2620` opacity 0.8), dua lingkaran hairline radius 0.9 & 0.82, teks `MERIDIAN` (Bodoni/Georgia small caps 34px) di bawah 12, `MÉCANIQUE · 42H` kecil di atas 6, `SWISS-LIKE · FICTIONAL`? jangan; cukup `MÉCANIQUE` dan `21 600 VPH` kecil melengkung? Teks lurus halus di bawah center. Sub-dial ring di 6 o'clock (radius 0.17): 60 tick mini + angka 10/20/30/40/50/60. Dipakai sebagai plane transparan di z +0.212 (di atas dial, di bawah indeks).
- **Leather:** kanvas 1024×256: warna dasar `#7A4E2E` dengan bintik pori & serat acak (1500 titik/garis halus alpha 0.08–0.15), dua baris jahitan putus-putus krem `#D8C7A6` di tepi atas & bawah (dash 14px gap 8px, offset 18px dari tepi) → map; roughness map 0.8; bumpMap dari kanvas grayscale grain (bumpScale 0.015). Warna material di-tween ke `#6B4126` di bab strap/final.
- **Sapphire:** `MeshPhysicalMaterial({ color:0xffffff, metalness:0, roughness:0.02, transparent:true, opacity:0.10, envMapIntensity:1.8, clearcoat:1, clearcoatRoughness:0.02, depthWrite:false })` — dipakai crystal depan & caseback; jangan transmission.
- Semua material dibuat sekali, di-dispose saat destroy (tidak wajib saat unload).

### 3.4 Jam Tangan `MERIDIAN 01` (`gl/watch.js`, `gl/shapes.js`)
Skala: radius case = **1.0 unit**; dial menghadap **+Z**; tebal case 0.40 (z dari +0.22 depan ke -0.18 belakang); crown di **+X**. Root `watch` di origin. Semua mesh `castShadow=false` (tanpa shadow map). Target < 220k triangle, < 180 mesh.

**Case (`group: case`):**
- Middle case: `CylinderGeometry(1.0, 1.0, 0.36, 96)` rotX π/2, brushed steel; chamfer ring depan & belakang `TorusGeometry(0.985, 0.028, 12, 96)` polished di z +0.21 & -0.17.
- Bezel: `TorusGeometry(0.93, 0.052, 16, 96)` polished di z +0.235; inner rehaut ring `CylinderGeometry(0.88, 0.86, 0.06, 96, 1, true)` brushed di z +0.20 (dalam, terlihat miring).
- Lugs: 4 `RoundedBoxGeometry(0.2, 0.34, 0.26, 4, 0.07)` brushed di `(±0.42, ±1.02, -0.02)` dengan rotasi Z ±0.18 mengikuti lekuk case; spring bars `CylinderGeometry(0.035,0.035,0.9,12)` rotZ π/2 di `(0, ±1.14, -0.02)` polished.
- Crown: group di `(1.08, 0, 0)` — tube `CylinderGeometry(0.13,0.13,0.1,24)` rotZ π/2 polished; kepala `CylinderGeometry(0.17,0.17,0.16,32)` rotZ π/2 polished di x 1.13; knurling: 20 ridge kecil `BoxGeometry(0.03, 0.05, 0.16)` instanced/loop melingkar di permukaan kepala (atau `ExtrudeGeometry` profil gerigi 20 gigi) — berputar mengelilingi sumbu X saat `reserve` naik (angle = `reserve/42 * 6π`); crown guard kecil opsional.
- Caseback: ring `TorusGeometry(0.86, 0.05, 16, 96)` polished di z -0.19; kaca caseback `CircleGeometry(0.80, 64)` sapphire di z -0.195 (menghadap -Z, rotY π); engravable ring teks opsional (skip bila mepet waktu).
- Crystal depan: `CircleGeometry(0.9, 64)` sapphire di z +0.245; render setelah dial/jarum (`renderOrder = 5`).

**Dial (`group: dial`):**
- Disc: `CircleGeometry(0.9, 96)` di z +0.20 dengan material enamel; print plane `CircleGeometry(0.9, 96)` di z +0.203 material `MeshBasicMaterial({ map: printTex, transparent:true, opacity:0.85, depthWrite:false })`.
- Applied indices: 12× `BoxGeometry(0.042, 0.15, 0.028)` polished steel di radius 0.72, menghadap pusat, di z +0.222; double batang di 12; bingkai tipis kuningan di 12/3/6/9 (opsional).
- Sub-dial detik di `(0, -0.46, +0.205)`: `TorusGeometry(0.17, 0.008, 8, 48)` polished + jarum kecil kuningan `BoxGeometry(0.012, 0.15, 0.01)` pivot di pusat sub-dial (berputar di sumbu Z).
- Rehaut/side: `CylinderGeometry(0.9, 0.9, 0.012, 96)` rotX π/2 enamel di z +0.196 agar tidak terlihat kosong dari samping.

**Hands (`group: hands`):**
- Helper `makeHand(length, tail, width)` via `Shape` + `ExtrudeGeometry({ depth: 0.012, bevelEnabled:false })` — dauphine/tapered: pangkal lebar 0.06, ujung runcing; material polished steel (hour: panjang 0.5, minute: 0.76), pivot di origin, z +0.232 (hour), +0.244 (minute); cap tengah `CylinderGeometry(0.055,0.06,0.03,24)` rotX π/2 polished + jewel kecil kuningan.
- Seconds sub-dial hand: kuningan, `BoxGeometry(0.014, 0.16, 0.008)` dengan ekor 0.05, pivot di pusat sub-dial, z +0.215.
- Rotasi: dari `watchSeconds` (§3.6): hourAngle = `-((watchSeconds % 43200) / 43200) * 2π`; minuteAngle = `-((watchSeconds % 3600) / 3600) * 2π`; subSeconds = `floor((watchSeconds % 60) * 6) / 6` → angle = `-(subSeconds/60)*2π` (6 langkah per detik, searah jarum jam; tanda minus karena rotasi Z positif = berlawanan jarum jam).

**Movement (`group: movement`, di belakang dial, terlihat dari caseback; sub-grup untuk eksplosi):**
- `plate`: main plate `CylinderGeometry(0.82, 0.82, 0.028, 64)` rotX π/2 di z -0.07, material perlage; + 4 pillar kecil.
- `gearTrain`: 6 gear via `makeGear(teeth, radius, thickness, toothDepth)` (ExtrudeGeometry dari Shape gigi trapesium, `curveSegments: 4`, tanpa bevel; lubang poros tengah) material kuningan / baja polished bergantian; susunan kira-kira: barrel wheel r 0.3 di `(0.34, 0.2, -0.115)` (36 gigi, gilt), center wheel r 0.26 di `(0.02, -0.06, -0.125)` (32 gigi, kuningan), third wheel r 0.2 di `(-0.3, 0.08, -0.135)` (28, kuningan), fourth wheel r 0.16 di `(-0.14, -0.3, -0.145)` (24, baja), escape wheel r 0.1 di `(0.16, -0.36, -0.155)` (15 gigi tajam, baja), ratchet wheel r 0.34 di `(0.34, 0.2, -0.095)` (48 gigi halus, baja) + click kecil. Rotasi tiap gear = `dir_i * watchSeconds * ratio_i` dengan `ratio_i` berbanding terbalik radius & gigi (mis. gear yang bertetangga berputar berlawanan arah, rasio `teethA/teethB`); visual harus tampak saling bertautan (setel posisi agar gigi bersinggungan) dan berputar saat scroll (terutama bab movement & hands).
- `barrel`: mainspring barrel drum `CylinderGeometry(0.27,0.27,0.08,40,1,true)` + spiral `TubeGeometry` (14 lilitan spiral radius 0.06→0.23, tube 0.006, 240 segmen) kuningan di dalamnya, di `(0.34, 0.2, -0.11)`; terlihat saat eksplosi.
- `balance`: di `(-0.42, -0.30, -0.17)`: balance wheel `TorusGeometry(0.2, 0.022, 12, 48)` kuningan + 2 palang `BoxGeometry(0.4,0.025,0.02)`; hairspring spiral `TubeGeometry` (6 lilitan, radius 0.05→0.12, tube 0.004, 160 segmen) baja biru `#3E5A7A`; staff + jewel; pallet fork kecil (opsional). Osilasi: `rotation.z = sin(2π * 3 * t) * 0.85` rad (3 Hz = 6 beat/detik) — dibekukan saat reduced-motion.
- `bridges`: 4–5 bridge organik via `ExtrudeGeometry` dari `Shape` bezier (lebar ~0.2–0.4, panjang 0.5–0.9, tebal 0.04) material Geneva stripes, ditempatkan di z -0.155 menutupi sebagian gear dengan celah jendela agar gear terlihat; di atasnya: 21 ruby `CylinderGeometry(0.028,0.028,0.035,14)` warna ruby di titik poros (loop/instanced) + 14 sekrup `CylinderGeometry(0.032,0.032,0.02,12)` polished dengan slot `BoxGeometry(0.06,0.008,0.004)` gelap.
- Eksplosi (offset relatif terhadap posisi terakit, sepanjang **-Z** agar terpisah ke arah kamera belakang): `casebackRing + casebackGlass` → -1.15 · `balance` → -0.95 · `bridges` (ruby + sekrup ikut) → -0.72 (tiap bridge + variasi kecil `i*0.03` x) · `barrel` → -0.5 · `gearTrain` → -0.32 (tiap gear tambah `-0.035*i` agar bertingkat) · `plate` → -0.16. `case/dial/hands/crown` tetap di depan (tidak ikut). Faktor `explode` 0..1 dengan smoothstep dari timeline (§3.6).

**Strap (`group: strap`, dua sisi: 12 o'clock & 6 o'clock):**
- Ribbon melengkung via `shapes.js`: `CatmullRomCurve3` dari spring bar `(0, 1.14, -0.02)` melengkung keluar lalu turun membentuk lingkaran pergelangan imajiner (radius ~1.25, pusat di `(0, 0.15, -0.9)`): sampel 26 titik, bangun `BufferGeometry` penampang persegi lebar 0.72 (menyempit ke 0.64 di ujung) × tebal 0.05, UV u sepanjang tali, v melintang; sisi 6 o'clock dicerminkan dari 12 (atau curve terpisah memutar ke depan bawah). Material leather (map + bump). Ujung bawah: buckle `BoxGeometry(0.78, 0.12, 0.06)` + frame `TorusGeometry` kotak-ish (4 box tipis) + pin, polished brass; 2 keeper loop `RoundedBoxGeometry(0.76, 0.1, 0.075, 3, 0.02)` leather di tali atas.
- Animasi bab strap: `strap.scale.y` (atau scale sepanjang sumbu dari lug) dari `0.03 → 1` mengikuti `strapT = smoothstep(0.76, 0.825, p)` (pivot di tengah lugs sehingga tali "tumbuh" keluar dari lug); warna kulit tween gelap `#7A4E2E → #6B4126` di `strapT`. Saat `p < 0.76`, strap tersembunyi (`visible=false` atau scale 0.03 → tak terlihat); sebelum bab strap jam tampil tanpa tali (fokus case/movement). Di final tetap terpasang.

### 3.5 Pose Kamera & Keyframe (`gl/keyframes.js`) — angka awal, setel setelah melihat hasil
`pose = { pos:[x,y,z], look:[x,y,z] }`. Interpolasi per segmen dengan smoothstep lokal (ease halus di tiap segmen, tidak ada lompatan). Mobile (`max-width: 767px`): jarak kamera ×1.24, look y -0.06; jangan sampai jam terpotong. Semua kamera harus berjarak ≥1.2 dari objek terdekat (bagian explode mencapai z ≈ -1.3).

| p | Bab | Pose kamera (pos → look) | Catatan visual |
|---|---|---|---|
| 0.00 | intro | `(2.3, 1.4, 5.6)` → `(0, 0, 0)` | jam utuh 3/4, dial 10:09:00, mengambang di ink |
| 0.08 | (jeda) | `(3.1, 1.0, 4.6)` → `(0.1, 0, 0)` | mulai orbit ke kanan |
| 0.13 | case | `(3.7, 0.9, 3.3)` → `(0.35, 0, 0.05)` | grazing flank + crown, highlight brushing |
| 0.21 | dial | `(0.5, 0.85, 3.3)` → `(0, 0.12, 0.2)` | dial memenuhi frame, indeks berkilau |
| 0.30 | hands | `(0.55, 0.55, 2.65)` → `(0.03, 0.12, 0.24)` | makro jarum & sub-detik |
| 0.42 | crown | `(2.05, 0.45, 2.05)` → `(0.95, 0, -0.02)` | crown di kanan-tengah, reserve naik |
| 0.48 | movement (masuk) | `(-1.4, -0.8, -4.9)` → `(0, 0, -0.25)` | kamera sudah di punggung; caseback sapphire & movement |
| 0.58 | movement (meledak) | `(-1.0, -0.5, -5.0)` → `(0, 0, -0.55)` | explode ~1, lapisan terpisah, gear berputar |
| 0.68 | movement (akhir) | `(0.9, 0.5, -4.9)` → `(0, 0, -0.5)` | glide melintasi movement |
| 0.76 | strap (masuk) | `(-2.6, 0.5, 3.6)` → `(0, -0.15, 0)` | kembali depan, profil kiri 3/4, tali mulai tumbuh |
| 0.83 | strap | `(-2.2, 0.6, 4.0)` → `(0, -0.25, 0)` | tali melengkung penuh + buckle |
| 0.90 | final | `(1.6, 1.1, 5.3)` → `(0, -0.05, 0)` | terakit, tali penuh, 10:10:42 |
| 1.00 | final | `(2.1, 1.3, 5.5)` → `(0, 0, 0)` | hero akhir tenang, drift kecil |

**State timeline (semua dari `p`):**
- `watchSeconds = 37860 + 102 * p` (10:09:00 → 10:10:42).
- `reserve = 42 * clamp((p - 0.37) / 0.10, 0, 1)` (terisi 0.37→0.47, tetap 42 setelahnya).
- `explode = smoothstep(0.50, 0.64, p) * (1 - smoothstep(0.68, 0.76, p))` (0→1→0).
- `strapT = smoothstep(0.76, 0.825, p)`; strap `visible = p > 0.755`; warna kulit ikut `strapT`.
- Sub-dial tick & hands dari `watchSeconds`; balance wheel dari waktu nyata `t` (3 Hz), gear train dari `watchSeconds` (rasio).
- Pointer parallax (desktop fine pointer, non-reduced): offset look `±0.12` x, `±0.07` y dengan lerp 0.05; tidak mengalahkan pose. Drift idle: `pos.x += sin(t*0.17)*0.06`, `look.y += sin(t*0.21)*0.02` (kecil; beku saat reduced).
- Reduced-motion: semua pose & state langsung (tanpa smoothing tambahan), Lenis off, balance beku di 0, drift & parallax off.

### 3.6 Performa
- Semua geometri dibuat sekali; hindari membuat geometry/material di loop. `makeGear` curveSegments rendah (3–4), gear teeth 15–48.
- DPR cap 1.75 / 1.25; tanpa shadow map; tanpa postprocessing; env PMREM sekali; tekstur kanvas ≤1024²; anisotropy ≤8; matikan render saat `document.hidden`; three di-`import()` lazy setelah first paint (LCP = teks/poster).
- Target: 60 FPS desktop kelas menengah, ≥45 FPS mobile mid-range; total JS gzip wajar (three ~150–170 kB gz).

---

## 4. Copy Final (BAHASA INGGRIS — pakai persis, tanpa lorem)

### 4.1 Bab-bab (`index.html`)
- **Intro** (`data-chapter="intro"`): kicker `MERIDIAN 01 — A MECHANICAL WATCH` · H1 `Time, without the noise.` · sub `No battery. No app. No notifications. Two hundred and fourteen parts, one mainspring, and you. Scroll to wind it.` · cue mono `Scroll to wind the watch ↓` (bounce halus 2s, non-reduced).
- **01 Case** (`data-chapter="case"`): kicker `01 — THE CASE · 316L STEEL` · H2 `Forty-two millimetres of quiet.` · body `The case begins as one billet of 316L stainless steel, pressed nine times, then brushed in a single direction — never across. What looks like a surface is really a rule: light may enter from the left, and only from the left.`
- **02 Dial** (`data-chapter="dial"`): kicker `02 — THE DIAL · FIRED ENAMEL` · H2 `Nothing on it needs to glow.` · body `Grand feu enamel, fired three times until the white settles into bone. Twelve applied indices, cut and polished, catch whatever light the room has left. At night, you simply put it down.`
- **03 Hands** (`data-chapter="hands"`): kicker `03 — THE HANDS · 21,600 VPH` · H2 `Inside, six small beats every second.` · body `The seconds hand does not sweep for show; it steps. Six times a second, the escapement releases one tooth of the wheel and catches it again. Nothing is smoothed over. That tiny hesitation is the sound of a machine keeping its promise.`
- **04 Crown** (`data-chapter="crown"`): kicker `04 — THE CROWN · 42-HOUR POWER RESERVE` · H2 `Forty-two hours of stored intention.` · body `Turn the crown and a flat ribbon of steel coils tighter inside the barrel. That is all a mainspring is: a decision, made once, held for two days. Keep scrolling to wind it, and watch the reserve climb.`
- **05 Calibre** (`data-chapter="movement"`): kicker `05 — CALIBRE M-01 · 214 PARTS` · H2 `Open the back and the argument ends.` · body `Twenty-one jewels. Fourteen bridges. A balance wheel swinging six times a second in an arc thinner than a hair. Every gear here drives another, and none of them knows what time it is — they only know how to keep going.` · data strip `POWER RESERVE 42H · JEWELS 21 · FREQUENCY 21,600 VPH · PARTS 214`
- **06 Strap** (`data-chapter="strap"`): kicker `06 — THE STRAP · VEGETABLE-TANNED LEATHER` · H2 `It will look better after a year.` · body `Vegetable-tanned leather from a single hide, cut so the grain runs the length of your wrist. Saddle-stitched with two needles and one thread. It starts the colour of pale honey and ends the colour of every day you wore it.`
- **Final** (`data-chapter="final"`, center): small mono `ASSEMBLED · 10:10:42 · RESERVE 42H` · H2 `Wind it once. Wear it for <em>forty-two hours.</em>` · sub `Then wind it again.` · link `Watch it again ↑` (`href="#story-top"`).

### 4.2 Header, HUD, rail
- Header kiri: `MERIDIAN` + `01`; kanan: `CALIBRE M-01 · 21,600 VPH` (mobile `M-01 · 21,600 VPH`).
- HUD: `WATER` tidak ada — `POWER RESERVE` · `00H` … `42H` · waktu `10:09:00` … `10:10:42`.
- Rail labels: `01 Case` · `02 Dial` · `03 Hands` · `04 Crown` · `05 Calibre` · `06 Strap`.
- Skip link: `Skip to the story`.

### 4.3 Footer
- Wordmark: `Meridian 01` (Bodoni italic).
- Tagline: `Time, without the noise.`
- Colophon: `MERIDIAN is a fictional watch. It cannot be bought, shipped, or serviced; it exists only in this browser, assembled from code.` / `A single-page 3D scrollytelling piece built with Three.js, GSAP, and Lenis. No external models, textures, images, or audio.`
- Link: `Back to top ↑` (`#story-top`). Baris bawah: `© 2026 MERIDIAN — a fictional object`.

### 4.4 404 (`404.html`)
- `<html lang="en">`; title `A minute off — MERIDIAN 01`; desc `This page does not exist. Somewhere, a second hand keeps moving anyway.`
- Isi: wordmark kecil `MERIDIAN 01`; H1 serif `A minute off.`; sub `This page does not exist. Somewhere, a second hand keeps moving anyway.`; link `Back to MERIDIAN 01` (`/`). Latar ink, teks bone, dial SVG blueprint kecil (sama dengan poster) di belakang samar.

### 4.5 Poster fallback (SVG inline di `index.html`)
- Blueprint jam: lingkaran luar r 280, r 262, r 236, r 200 (minute track 60 tick, 12 tick panjang), 12 indeks persegi panjang, sub-dial lingkaran r 48 di bawah tengah dengan 60 tick mini, jarum jam panjang 120 di sudut -60° (10), jarum menit panjang 185 di sudut 54° (9 menit → 10:09: sudut menit = 54°, jam = 304.5° dari 12), jarum detik sub-dial di 12, dua lug rounded rect di atas-bawah, crown rect di kanan, garis bantu tipis putus-putus + crosshair, label mono: `MERIDIAN 01` (kiri-atas), `CAL. M-01 · 21,600 VPH` (kiri-bawah), `SCALE 1:1` (kanan-bawah). Stroke `#EDE6D6` opacity 0.5, aksen amber untuk jarum detik & tick 12. Diposisikan fixed center (max-width 70vmin), di belakang konten.

### 4.6 Meta
- `/` title `MERIDIAN 01 — Time, without the noise.` · desc `A 3D scrollytelling story about a mechanical watch with nothing to charge. Scroll to wind it, open the back, and see what forty-two hours of stored intention looks like.`
- `og:title` `MERIDIAN 01`; `og:description` `Time, without the noise.`; `og:type` `website`.
- `404.html`: title `A minute off — MERIDIAN 01`; desc `This page does not exist. Somewhere, a second hand keeps moving anyway.`

---

## 5. Fase Kerja

### Fase 0 — Scaffold, Dokumen Statis, Poster Blueprint
1. `npm init -y` → `"type":"module"`; `npm i three gsap lenis && npm i -D vite`; struktur §2; `vite.config.js` (mpa, input `index.html` + `404.html`); `public/favicon.svg`.
2. `index.html`: header, HUD, poster SVG blueprint, canvas, semua bab §4.1 dengan `data-chapter`, footer, skip link. `404.html`. `config.js`.
3. `base.css`, `story.css`, `motion.css`: tokens §3.1, reset, tipografi, header/HUD/rail/footer, bab overlay, scrim, poster, 404, fallback dokumen tanpa JS, reduced-motion dasar.
4. `core/scroll.js`, `motion.js`, `dom.js`, `story.js` (HUD waktu/reserve/rail + bab) dengan director stub; `main.js` boot.
5. **Selesai jika:** `npm run dev` → `/` & `/404.html` 200; tanpa JS semua bab + poster blueprint terbaca rapi; dengan JS (tanpa GL) bab aktif bergantian, HUD jam/reserve/rail akurat; tanpa error console.

### Fase 1 — Scroll Engine & Koreografi Overlay
1. Lenis + ScrollTrigger scrub; `story.setProgress` → bab, HUD waktu (`10:09:00`→`10:10:42`), reserve `00H→42H`, rail aktif, scrim center pada bab center.
2. Animasi bab masuk/keluar (620/340ms); cue scroll; reduced-motion mematikan smoothing & transisi; uji 375/768/1440, tanpa overflow.
3. **Selesai jika:** seluruh timeline overlay akurat maju-mundur; HUD tabular tidak "goyang"; mobile chip reserve & waktu rapi; performa overlay ringan.

### Fase 2 — Material, Environment, Jam Tangan (Front)
1. `stage.js` (renderer, camera, lights, fog, resize, DPR, ticker), lazy boot, `html.has-gl` menyembunyikan poster; `env.js` studio PMREM.
2. `materials.js` semua tekstur & material prosedural (§3.3); `shapes.js`; `watch.js` bagian depan: case, bezel, crown knurling, lugs, dial + print texture, 12 indeks, sub-dial, crystal sapphire, jarum jam/menit/detik; `director` pose `intro` + update jam (`watchSeconds`).
3. **Selesai jika:** pada `p=0` jam tampak seperti render produk mewah — highlight panjang di bezel & flank, dial enamel terbaca, jarum di 10:09:00, sub-detik melangkah 6×/detik saat scroll; tidak ada z-fighting (atur z & renderOrder sapphire); 60 FPS desktop.

### Fase 3 — Movement, Eksplosi, Strap
1. `watch.js` movement lengkap: plate perlage, gear train bergerigi bertautan (berputar mengikuti `watchSeconds` dengan rasio & arah berlawanan), barrel + spiral, balance wheel + hairspring berosilasi 3 Hz, bridges Geneva stripes, 21 ruby, 14 sekrup, caseback ring + kaca sapphire.
2. Eksplosi berlapis sepanjang -Z sesuai §3.4; `strap.js` (di `shapes.js`/`watch.js`): dua ribbon kulit melengkung, buckle kuningan, keeper, tekstur leather + jahitan, tumbuh via `strapT`.
3. **Selesai jika:** dilihat dari punggung (pose 0.58), movement terbaca jelas & meyakinkan; saat explode=1 tiap lapisan terpisah rapi tanpa tumpang tindih parah; gear tampak bertautan; balance berosilasi halus; tali tumbuh mulus dari lug di bab strap; tidak ada bagian yang menembus case saat terakit.

### Fase 4 — Keyframe Kamera, Timeline Dunia, Polish
1. `keyframes.js` lengkap (§3.5): pose semua bab + interpolasi smoothstep, state timeline (watchSeconds, reserve, explode, strapT, warna kulit), pointer parallax desktop, idle drift, mobile distance factor; jaga kamera tidak menembus objek meledak (cek jarak ke z -1.3).
2. Setel visual tiap bab: cek screenshot di 1440×900 & 375×812 untuk p = 0.03, 0.13, 0.21, 0.30, 0.42, 0.48, 0.58, 0.68, 0.80, 0.90, 0.98 — pastikan objek yang diceritakan bab terlihat jelas, teks tidak menutupi objek utama (geser pose/look bila perlu), highlight metal tidak clipping.
3. Reduced-motion: semua pose/state instan, balance beku, drift/parallax off, tanpa Lenis.
4. **Selesai jika:** scroll maju-mundur halus tanpa patah; transisi kamera dari depan ke punggung (0.44–0.50) terasa sinematik (tidak menembus case); bab movement adalah puncak visual; final identik hero namun lebih tenang & 10:10:42; 60 FPS desktop / ≥45 FPS mobile.

### Fase 5 — Aksesibilitas, Performa, Build, Server
1. A11y: `lang="en"`, h1 + h2 hierarki, landmark, skip link, fokus amber terlihat, kontras teks di atas scrim ≥4.5, `aria-hidden` pada canvas/poster/HUD/dekorasi, bab tersembunyi visual tidak dihapus dari DOM, tautan ≥44px, reduced-motion lengkap.
2. Performa: lazy three, DPR cap, tanpa shadow map/postprocessing, `document.hidden` pause, dispose geometry/material saat destroy (jika relevan), cek 375×812, 768×1024, 1440×900, 10× scroll bolak-balik tanpa error/bocor. **Nol request eksternal** — cek DevTools Network hanya memuat aset same-origin; `grep -r "fonts.googleapis\\|fonts.gstatic\\|https\\?://" dist/ index.html` tidak boleh menemukan URL aset eksternal.
3. `npm run build` sukses; uji `vite preview --port 4173` sekali; cek `/` & `/404.html`; perbarui `PROGRESS.md`.
4. **Selesai jika:** seluruh DoD §6 terpenuhi, tanpa error/warning kritis di console.

---

## 6. Definisi Selesai (DoD)
- [ ] `npm run dev` & `npm run build` sukses; `/` & `/404.html` berfungsi; tanpa error/warning kritis di console.
- [ ] Nol input: hanya scroll; tanpa form/modal/tombol wajib/audio; pointer parallax hanya bonus.
- [ ] Jam 3D prosedural meyakinkan: case brushed steel + bezel polished, crown berknurling berputar saat reserve naik, dial enamel berprint (minute track, teks, sub-dial), 12 indeks, 3 jarum + sub-detik melangkah 6×/detik, sapphire crystal, movement lengkap (plate perlage, gear train bertautan berputar, barrel + spiral, balance 3 Hz, bridges Geneva stripes, 21 ruby, 14 sekrup, caseback sapphire), strap kulit berjahit + buckle.
- [ ] Environment studio prosedural (PMREM) + 3 lampu langsung; highlight metal panjang & bersih; tanpa shadow map/postprocessing.
- [ ] Timeline scroll 900vh: pose kamera per bab + swing ke punggung; watchSeconds 10:09:00→10:10:42; reserve 0→42H; explode 0→1→0; strap tumbuh; warna kulit menggelap; semua fungsi murni dari `p`.
- [ ] 8 blok teks Inggris persis §4 (intro, 01–06, final) muncul sesuai range; HUD waktu, reserve, rail akurat; strip data di bab Calibre.
- [ ] Poster blueprint SVG (fallback tanpa GL) dan dokumen no-JS rapi & terbaca; 404 dengan dial blueprint.
- [ ] Reduced-motion: tanpa Lenis, transisi/HUD instan, balance beku, drift/parallax off; scroll tetap menggerakkan dunia.
- [ ] A11y: lang, heading, landmark, skip link, fokus terlihat, kontras, aria tersembunyi, target link ≥44px.
- [ ] Responsif rapi 375×812, 768×1024, 1440×900 tanpa overflow; objek utama terlihat di tiap bab pada mobile & desktop.
- [ ] Performa: 60 FPS desktop / ≥45 FPS mobile; DPR cap; three lazy; LCP teks/poster.
- [ ] Seluruh copy §4; footer + favicon + 404 final; `PROGRESS.md` diperbarui tiap fase.

## 7. Larangan
- Jangan pakai file GLB/GLTF/HDRI/tekstur/gambar/foto/audio/video eksternal atau stok; semua geometri, material, tekstur kanvas, poster SVG, favicon buatan kode.
- Jangan tambah library di luar `three` (addons resmi boleh), `gsap`, `lenis`; jangan React/Tailwind/Barba/Swup/OrbitControls/plugin GSAP berbayar/EffectComposer-Bloom.
- Jangan tambah input apa pun (form, pilihan, klik wajib, kuis) — pengguna hanya scroll & menikmati.
- Jangan autoplay audio / menambah audio; jangan backend/analytics; jangan scroll-jacking (`preventDefault` wheel) / pin ScrollTrigger.
- Jangan `opacity: 0` pada konten di CSS statis; jangan preloader/persentase palsu; jangan `cursor: none`/kursor kustom; jangan underline animasi; jangan emoji ikon; jangan gradient ungu/SaaS cards; jangan menyalin aset/teks merek jam asli (Rolex, Patek, Omega, dll.) — nama, teks dial, dan desain fiktif.
- Jangan memakai copy Indonesia di website (semua copy website berbahasa Inggris; komentar kode/instruksi bebas).
- Jangan menyentuh file di luar `~/meridian/` kecuali memperbarui `~/PROGRESS.md`.
- OpenCode (Director) tidak menulis kode; hanya Hermes (Worker) yang mengeksekusi.

## 8. Langkah Terakhir (Wajib)
Setelah semua fase selesai dan `npm run build` sukses, **wajib** menyalakan server preview lokal di latar belakang agar hasil bisa diaudit visual via FlipsiBridge:
1. Dari `~/meridian/`, jalankan di latar belakang (pakai `nohup` + `&`, jangan blokir sesi):
   `nohup npm run dev -- --host 0.0.0.0 --port 3000 > /data/data/com.termux/files/usr/tmp/opencode/meridian-dev.log 2>&1 &`
   (bila gagal, fallback: `nohup npx vite preview --host 0.0.0.0 --port 4173 > /data/data/com.termux/files/usr/tmp/opencode/meridian-preview.log 2>&1 &`).
2. Verifikasi `/` dan `/404.html` dengan `curl -I -s` (HTTP 200 / 404 sesuai), cek log tidak ada error.
3. Laporkan di `PROGRESS.md` dan balasan akhir: URL lokal (`http://localhost:3000`), port, dan PID server.
4. Biarkan server tetap menyala sampai audit Director selesai.

---

# 9. REVISI AUDIT DIRECTOR #1 (WAJIB DIKERJAKAN — belum memenuhi standar Awwwards)

**Cara audit:** FlipsiBridge (Android, Chrome, 1220×2712 px ≈ 412×915 CSS) pada `http://localhost:3000`, scroll penuh dari hero sampai footer + `/404.html`, plus pembacaan kode. Yang sudah bagus dan **jangan diubah**: arsitektur & struktur file, seluruh copy Inggris, tipografi & palet, halaman 404, blueprint poster, konsep cerita, performa loop, `README.md`, self-host font, dan pemisahan modul. Yang di bawah ini **fatal secara visual** dan harus dibetulkan sebelum audit #2.

## P0 — Rusak / wajib sebelum audit berikutnya

### P0-1. Dial hancur oleh garis-garis radial gelap di SEMUA tampilan depan (hero, case, dial, hands, crown, strap, final)
**Bukti:** screenshot `01-hero`, `02`, `03`, `seq-01`…`seq-08`, `seq-19`…`seq-26` — enamel bone tertutup pola hatch radial gelap dari tengah ke tepi; makin parah saat kamera dekat. Ini membuat jam terlihat rusak, bukan mewah.
**Penyebab paling mungkin:** pertarungan depth (z-fighting) antar-permukaan yang sangat berdekatan + presisi depth rendah di GPU mobile (16-bit):
- `watch.js:40` middle case `CylinderGeometry(1,1,0.36,96)` punya tutup depan di z=+0.20 (posisi 0.02 + 0.18) — **tepat di belakang** dial disc `z=0.20` (`watch.js:136`), hanya beda 0.000–0.02. Tutup belakangnya juga tepat di belakang movement/caseback.
- `watch.js:139-143` print plane di z=0.206 hanya 0.006 di atas dial; `subRing` z=0.205; indices z=0.222; hour 0.232, minute 0.244.
- `stage.js:19` kamera `near=0.1, far=80` — rasio 800 memboroskan presisi depth.
**Perbaikan wajib:**
1. `watch.js:40` → `CylinderGeometry(1, 1, 0.36, 96, 1, true)` (open-ended, tanpa tutup). Kalau perlu penutup belakang, pakai disc terpisah jauh dari caseback ring (z ≤ -0.16) dan jangan menaruh geometri tersembunyi di belakang dial.
2. `stage.js:19` → `PerspectiveCamera(30, 1, 0.5, 24)` (kamera selalu ≥1.2 dari objek; ini melipatgandakan presisi depth 10×).
3. Re-layer dial dengan jarak aman: dial disc `z=0.20`; print `z=0.214`; subRing `z=0.214` (torus 3D, aman); sub-dial ticks/print ikut print plane; indices tengah `z=0.228` (kedalaman box 0.028 → depan 0.242); hour `z=0.246`; minute `z=0.258`; cap `z=0.264`; jewel `z=0.282`; crystal `z=0.30` (rehaut/bezel/chamfer ikut digeser bila perlu). Atur ulang `renderOrder` (crystal 5, caseback glass 4, print 2).
4. Tambahkan `polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1` pada material `dialPrint` (dan `polygonOffsetFactor: 1` pada `enamel`) sebagai pengaman kedua.
5. **Verifikasi di perangkat:** tidak boleh ada satu pun garis/hatch radial di dial pada p = 0.00, 0.13, 0.21, 0.30, 0.42, 0.76, 0.83, 0.90, 0.98. Kalau masih ada setelah langkah 1–4, bisect: matikan sementara `clearcoat`/`envMapIntensity` pada enamel lalu `crystal` (sapphire) — laporkan penyebab pastinya di `PROGRESS.md`.

### P0-2. HUD POWER RESERVE mobile menutupi header dengan balok amber raksasa
**Bukti:** `seq-10`…`seq-26`, `30-footer` — label `POWER RESERVE` hilang tertutup persegi amber ±130×24 CSS px; tersisa potongan teks `SERVE 00H`; menutupi wordmark.
**Penyebab:** `src/styles/story.css:185` pada `@media (max-width: 899px)` `.hud-reserve-bar { position: static }`, sehingga anak `i` (yang `position:absolute; width: var(--r); height:100%`) memposisikan diri terhadap `.hud-reserve` (fixed) dan melebar penuh.
**Perbaikan wajib:**
- `.hud-reserve-bar { position: relative; }` di media mobile (jangan `static`); `i` tetap `height:100%; width:var(--r)`.
- Chip mobile: taruh di bawah header tanpa menabrak wordmark, mis. `top: calc(22px + 1.35rem + 18px)` atau lebih rapi: jadikan baris sendiri di kanan-atas di bawah jam (`top: 100px; right: var(--pad-x-head); left: auto;`), label 0.62rem + angka + bar 72×2px linear; beri latar tipis `background: rgba(7,11,9,.55); padding: 6px 10px; border: 1px solid var(--line)` bila perlu agar terbaca di atas dial terang.
- Pastikan `10:09:00` dan chip tidak saling tumpuk; cek 375×812 & 412×915.

### P0-3. Komposisi mobile: teks menimpa bagian utama jam, header/HUD hilang kontras di atas dial terang
**Bukti:** `01-hero` (H1 menimpa pusat dial & sub-dial), `seq-03`…`seq-08` (wordmark `MERIDIAN` putih di atas enamel bone hampir tak terbaca; waktu amber di atas bone low-contrast), `seq-03`–`seq-12` jam terpotong di semua tepi (lug hilang, case keluar frame), kicker amber panjang menumpuk di atas dial.
**Perbaikan wajib:**
1. **Pose mobile terpisah** (`gl/keyframes.js`): jangan hanya `d=1.24, ly=-0.06`. Buat tabel `MOBILE` per-pose (atau override `scale` + `offsetY` per rentang bab): objek utama ditempatkan di **atas 52–58% layar**, area bawah 42% untuk teks; jarak tambahan ×1.35–1.6 untuk pose makro (dial/hands/strap) agar case tidak terpotong dan bagian yang diceritakan tetap utuh. Contoh target: hero & final — jam utuh diameter ≤ 62% lebar layar, pusat di y≈36% layar; case — crown + flank terlihat utuh di kanan-atas; dial/hands — lingkaran dial utuh (tidak terpotong) di atas; crown — crown utuh di kanan-atas; movement — seluruh caseback bulat utuh di atas; strap — jam 3/4 kiri dengan tali melengkung terlihat penuh.
2. **Pose strap (semua viewport):** saat ini tali hampir tak terlihat di mobile (`seq-19`–`seq-22` hanya dial penuh). Ganti pose bab strap ke 3/4 profil lebih jauh (mis. pos `(-2.6, 0.9, 5.2)`, look `(0, -0.35, -0.2)` desktop; mobile ×1.4) sehingga kedua sisi tali + buckle terlihat sejak p≈0.79. Verifikasi screenshot p = 0.80, 0.83, 0.86.
3. **Scrim mobile lebih kuat & terstruktur:** gradient bawah `rgba(7,11,9,.94)` di 0–28%, `.78` di 45%, transparan di 66%; gradient atas `rgba(7,11,9,.88)` di 0%, `.55` di 9%, transparan di 20%. Pastikan kontras teks (termasuk kicker amber) ≥ 4.5:1 di atas dial paling terang (enamel `#EDE6D6`). Kicker max-width dan `font-size: 0.68rem` di mobile; jangan biarkan kicker 2 baris menimpa enamel tanpa scrim.
4. **Header & HUD kebal latar terang:** beri `.site-head` latar `linear-gradient(to bottom, rgba(7,11,9,.92) 0%, rgba(7,11,9,.72) 55%, transparent 100%)` + `padding-bottom: 28px` (atau pill `backdrop-filter: blur(8px)` untuk wordmark & hud-time di mobile). Uji di frame paling terang (p=0.21, 0.30) — wordmark dan `10:09:xx` harus terbaca jelas.
5. **Teks bab tidak boleh menutupi subjek utama**: setelah pose mobile diubah, cek setiap bab: titik fokus (dial center, crown, gear train, strap) tidak berada di belakang blok heading/body. Geser `look`/`pos` sampai bersih.

### P0-4. Bab Calibre (movement) belum meyakinkan & teks menimpanya
**Bukti:** `sheet-3` dan `sheetB-1`: plate perlage tampak abu-abu baja datar (bukan gilt bertekstur), bridge Geneva hanya 2–3 gumpalan emas, gear train terlihat 3 buah, eksplosi nyaris tak terbaca di mobile (lapisan menumpuk), teks H2+body menutupi setengah movement; caseback ring terpotong di tepi.
**Perbaikan wajib:**
- Perbaiki material: plate `perlage` harus terbaca kuningan/gilt dengan pola perlage jelas (perbesar kontras roughness map; `color #B08A4F`), bridge Geneva stripes harus menampilkan garis diagonal jelas (tekstur lebih kontras, `roughness 0.34`), gear kuningan / baja kontras.
- Eksplosi lebih terbaca: perlebar offset -Z (caseback −1.15 → tetap; balance −0.95; bridges −0.72; barrel −0.5; gears −0.32..−0.5 bertingkat; plate −0.16) TAPI geser kamera lebih jauh saat puncak eksplosi (mis. `pos z ≈ -6.2`, mobile ×1.15) dan tambahkan sedikit offset lateral (x/y) antar-layer sehingga tumpukan terlihat sebagai lapisan terpisah, bukan tumpukan.
- Tambah kepadatan visual: minimal 5–6 gear terlihat, 21 ruby tersebar di poros, 14 sekrup slot, pallet fork + regulator, engraving/teks kecil di bridge (opsional) — target: frame p=0.58 harus terlihat seperti calibre nyata, bukan maket.
- Mobile: movement diletakkan di atas 55% layar; blok teks di bawah pada area scrim gelap; datastrip tidak menutupi mekanisme.
- Kriteria lulus: screenshot p=0.50, 0.58, 0.64, 0.68 di 412×915 & 1440×900 — lapisan terpisah jelas, gear bertautan, ruby & sekrup terbaca, teks tidak menutupi fokus.

### P0-5. Footer: teks final & HUD bertabrakan dengan footer/header
**Bukti:** `30-footer` — "Watch it again ↑" menumpuk dengan wordmark `MERIDIAN 01` footer dan header; `it for forty-two hours.` terpotong di belakang header; jam 3D masih terlihat di belakang teks footer; bar reserve ikut menimpa.
**Perbaikan wajib:**
- Saat `p ≥ 0.985` atau saat `footer` masuk viewport (ScrollTrigger `trigger: '.site-foot', start: 'top bottom'`), tambahkan class `is-ended` pada `html`/`body`: `.chapter` overlay & `.hud` fade-out (`opacity: 0; pointer-events: none`), dan `.scrim` opacity 0 — sehingga tidak ada teks overlay yang tersisa di belakang header.
- `.site-foot` beri latar solid/nyaris solid: `background: linear-gradient(to bottom, #0b110e 0%, #070b09 40%)` (cukup opaque agar jam di belakang tidak mengganggu), dan `z-index` di atas canvas + stage.
- `Watch it again ↑` dan `Back to top ↑` beri area sentuh ≥ 44×44px (`padding: 12px 0; display:inline-block`).
- Verifikasi: scroll sampai bawah — tidak ada teks terpotong/tumpang tindih di belakang header, footer bersih.

## P1 — Kualitas & detail (wajib sebelum rilis jual)

### P1-1. Minute track dial terpotong di tepi kanvas
`materials.js` `dialPrintCanvas`: tick menit digambar di radius `0.905–0.965 * u` dengan `u = 512/0.9` → 515–549 px, **di luar kanvas 512 px** (terlihat di `test/textures.html` hanya tick bagian dalam). Geser track ke dalam: tick panjang `0.80u → 0.88u`, tick pendek `0.86u → 0.885u`, lingkaran `0.89u` & `0.78u`; pastikan seluruh tick utuh di tepi dial. Teks `M E R I D I A N` pertahankan.

### P1-2. Kesiapan komersial (§1A) belum lengkap
- `LICENSE-TEMPLATE.md` dan `THIRD_PARTY_LICENSES.md` **belum ada** di `~/meridian/` → buat sesuai §1A.2 (three/gsap/lenis + 3 font OFL).
- `package.json`: isi `description` (Inggris), hapus `"main": "index.js"` (tidak relevan), `"keywords"`, `"license": "SEE LICENSE IN LICENSE-TEMPLATE.md"`.
- `README.md` menulis `npm run dev # http://localhost:3000` padahal `vite.config.js` belum menyetel port (default 5173). Tambah `server: { port: 3000, host: true }` dan `preview: { port: 4173, host: true }` di `vite.config.js` (atau perbaiki README).
- Pastikan `dist/` di-build ulang setelah semua revisi dan tetap bebas URL eksternal (kecuali file lisensi OFL).

### P1-3. Lain-lain
- Target tap link footer / `Watch it again` ≥ 44px.
- Cek ulang kontras: kicker amber di atas dial terang; body `--bone-dim` di atas scrim (≥4.5:1); hud-time amber di atas dial terang.
- `test/out/` jangan ikut ter-commit/di-`dist` (abaikan; atau hapus setelah audit).
- Verifikasi ulang 1440×900 & 768×1024 (desktop/tablet belum terfoto di audit #1 karena keterbatasan perangkat): pastikan watch tidak tertutup blok teks, header terbaca, rail kiri & reserve bar kanan tidak menabrak jam, footer bersih. Jika perlu, minta bantuan Director untuk sesi screenshot desktop.

## Urutan kerja yang diminta
1. P0-1 (dial z-fighting) → screenshot hero & dial untuk konfirmasi bersih.
2. P0-2 (reserve mobile) + P0-3 (pose mobile + scrim + header/HUD).
3. P0-4 (movement + eksplosi) + pose strap.
4. P0-5 (footer/overlay).
5. P1-1, P1-2, P1-3.
6. `npm run build` ulang, restart tidak perlu (dev server hot reload), perbarui `PROGRESS.md` dengan ringkasan + daftar screenshot verifikasi (`test/out` atau lampirkan path), lalu lapor ke user agar Director melakukan audit #2.

**Definisi lulus audit #2:** tidak ada artefak visual di dial; HUD mobile rapi tanpa tumpang tindih; setiap bab di 412×915 memperlihatkan subjek utamanya utuh di atas dan teks terbaca di area gelap; movement meyakinkan; strap terlihat; footer bersih; semua item §1A ada; build sukses; tanpa error console.

---

# BAGIAN V2 — "MERIDIAN: FIVE WAYS TO KEEP TIME" (v2.0 — REDESIGN TOTAL, MULTI-HALAMAN, 5 MODEL)

> **GERBANG EKSEKUSI (WAJIB):** JANGAN mulai bagian V2 sebelum (1) seluruh revisi §9 selesai, (2) audit Director #2 menyatakan LULUS, dan (3) user/Director memberi aba-aba mulai V2. Selama gerbang belum terbuka, V2 hanya dibaca sebagai rencana. Setelah gerbang terbuka, V2 **menggantikan** §3–§4 untuk tampilan, layout, rute, dan copy; prinsip §1A (kesiapan komersial), §2 (stack), §7 (larangan) tetap berlaku dan diperluas di sini. Semua copy website tetap **bahasa Inggris**.

## V2.1 Konsep & Sitemap

**MERIDIAN — Five Ways to Keep Time.** Satu rumah jam fiktif dengan **5 model** dalam **satu halaman showcase** yang bisa digeser antar model, **satu halaman Configurator/Sandbox**, dan **satu halaman Craftsmanship** — semuanya berada dalam **satu shell dokumen dengan satu WebGL canvas persisten** sehingga perpindahan halaman memakai camera fly-through + shader wipe (lihat V2.16). Ditambah **Order Drawer** slide-over di atas kanvas 3D (lihat V2.18). Tanpa audio, tanpa backend, tanpa aset eksternal, tanpa payment gateway. Scroll tetap satu-satunya kendali narasi; interaksi opsional (drag, pilih varian, hotspot, drawer) tidak pernah diwajibkan untuk menikmati situs.

| Rute | Peran |
|---|---|
| `/` | **Showcase** — 5 model dalam satu pengalaman scroll + transisi particle dissolution antar model + finale + **Coda On the Wrist (V2.19)** |
| `/studio` | **The Studio** — Interactive Configurator / Sandbox: putar 360°, ganti varian material/warna real-time, hotspot spesifikasi, tombol `Reserve this piece` → Order Drawer |
| `/atelier` | **The Bench** — Engineering / Craftsmanship deep dive: 6 bab cara jam dibuat + epilogue **Fifty Years On** (jam menua 2026→2076) |
| rute tak dikenal | **Lost time** view (404 V2, dirender oleh shell; `dist/404.html` = salinan shell sebagai fallback host statis) |

**Navigasi header (global, di atas semua rute):** wordmark `MERIDIAN` → `/`; link `Showcase` → `/`, `Studio` → `/studio`, `Atelier` → `/atelier`; tombol `Tray (n)` di kanan untuk membuka Order Drawer. Klik link = page transition (V2.16), bukan reload. Di mobile: wordmark + tombol `Index` (≥44px) yang membuka overlay indeks layar penuh (link 3 halaman + lompat ke 5 model saat di showcase + tombol Tray). Overlay bisa ditutup dengan Esc / klik scrim, fokus terkelola, `aria-expanded`.

## V2.2 Design System — "Modernist Gallery"

**Mood:** galeri modern terang — kertas bone, tinta hitam pekat, hairline grid, tipografi grotesk raksasa, satu objek 3D presisi di ruang lapang. Tiap model punya "ruang" warna sendiri (terang atau gelap) di atas grid yang sama; halaman Atelier hangat seperti kertas meja kerja; Fifty Years seperti album keluarga. Tanpa gradien ungu, tanpa kartu SaaS, tanpa emoji, tanpa kursor kustom.

**Token dasar (CSS `:root`):**
`--paper #F1EFE9` · `--ink #0D0E0C` · `--ink-2 #171915` · `--accent #FF4A1C` (signal global) · `--line: color-mix(in srgb, currentColor 18%, transparent)`.
Token tema yang di-drive per model/halaman: `--field` (latar), `--fg` (teks), `--fg-dim` (teks sekunder), `--line`, `--accent`. Body memakai `background: var(--field); color: var(--fg)` transisi warna di-drive JS dari `story.setProgress` (interpolasi linear antar-tema saat transisi; tanpa CSS transition agar tidak tertinggal scroll).

| Tema | `--field` | `--fg` | `--fg-dim` | `--accent` |
|---|---|---|---|---|
| **01 Origin** | `#F1EFE9` | `#0D0E0C` | rgba(13,14,12,.62) | `#A87C3B` |
| **02 Depth** | `#061A33` | `#EAF0F8` | rgba(234,240,248,.66) | `#58A6FF` |
| **03 Orbit** | `#0B0E1F` | `#ECEAE2` | rgba(236,234,226,.64) | `#D9B36C` |
| **04 Split** | `#EFEBE2` | `#0D0E0C` | rgba(13,14,12,.64) | `#FF4A1C` |
| **05 Veil** | `#F3F3EF` | `#0E100F` | rgba(14,16,15,.60) | `#2F6B66` |
| **Studio** | `#F1EFE9` | `#0D0E0C` | rgba(13,14,12,.62) | ikut model terpilih |
| **Atelier** | `#E9E1D0` | `#14130F` | rgba(20,19,15,.64) | `#9A6B2F` |
| **Fifty Years (epilogue Atelier)** | `#F1ECE0` → `#E7DCC6` | `#141310` | rgba(20,19,16,.64) | `#9A6B2F` |

**Tipografi (self-host yang sudah ada; Bodoni Moda DIHENTIKAN dari V2):**
- **Display / heading:** Archivo variable, `font-variation-settings: 'wdth' 125; font-weight: 700;` (expanded grotesk), uppercase untuk judul model/nomor, `letter-spacing: -0.035em`, `line-height: 0.88`. H1 intro `clamp(3rem, 11.5vw, 12.5rem)`; H2 bab `clamp(2.2rem, 5.4vw, 5.8rem)`; italic opsional pakai Archivo Italic untuk satu kata penekanan.
- **Body/UI:** Archivo `wdth 100`, 400/500, body `clamp(1rem, 1.05vw, 1.125rem)`, line-height 1.55, max 44ch.
- **Mono:** IBM Plex Mono 400/500, 0.68–0.8rem, uppercase, tracking 0.08–0.12em — kicker, index, HUD, rail, readout, caption.
- Hapus preload/`@font-face`/file `BodoniModa*` dari V2 (bersihkan `public/fonts`, `fonts.css`, README, `THIRD_PARTY_LICENSES.md`). Font yang dipakai: Archivo + italic, IBM Plex Mono 400/500 + OFL masing-masing.

**Grid & layout bab (variatif — bukan satu template):**
- Container grid 12 kolom, margin `clamp(20px, 4vw, 64px)`, gutter `clamp(12px, 1.6vw, 28px)`; hairline rule tipis; nomor indeks besar (mono atau display outline) sebagai elemen visual.
- Setiap bab di markup punya `data-layout` salah satu dari:
  - `left` — teks di kolom 1–5, objek di kanan-tengah (desktop); mobile: objek di atas 50%, teks di bawah.
  - `right` — teks di kolom 8–12, objek di kiri; mobile sama seperti `left` (objek atas, teks bawah).
  - `bottom` — teks lebar di bawah sepanjang kolom 1–8 dengan rule atas; objek center-atas.
  - `center` — teks center, untuk intertitle/finale.
  - `corner` — kicker + judul di satu sudut, body di sudut berlawanan (desktop); mobile: digabung jadi satu blok bawah.
- Scrim bukan gradient gelap default: gunakan **plate** — blok teks boleh berdiri di area field polos (objek 3D diposisikan tidak menabrak teks); bila objek terang di belakang teks gelap, boleh `backdrop-filter: blur(10px)` panel tipis `color-mix(in srgb, var(--field) 78%, transparent)` dengan border hairline. Kontras teks ≥ 4.5:1.
- **Kicker:** mono accent, di atas H2, jarak 16px; **H2 → body** 20px; body `--fg-dim`. Nomor bab besar (`01`…`04`) boleh muncul sebagai ghost numeral di belakang judul.
- **Header:** fixed top, `padding: 18px var(--pad-x)`, flex space-between, warna `var(--fg)`, latar gradient halus dari `var(--field)` 70% → transparan (agar selalu terbaca di atas objek), hairline bawah muncul setelah intro. Wordmark `MERIDIAN` Archivo expanded 700 1.05rem + sup mono `®`? cukup `MERIDIAN` + tag mono `FIVE`. Link nav mono 0.7rem uppercase tracking 0.1em, active = accent underline tipis. Target sentuh ≥ 44px.
- **Footer bersama (ketiga rute):** hairline atas; wordmark `MERIDIAN` raksasa Archivo expanded `clamp(3.5rem, 14vw, 15rem)` line-height 0.82; grid kolom: tagline `Time, without the noise.` · kolom link (`Showcase`, `Studio`, `Atelier`) · colophon (teks §1A, `MERIDIAN is a fictional house…` + `No external models, textures, images, audio, or trackers.`); baris bawah mono `© 2026 MERIDIAN — a fictional object` + `Back to top ↑` (target ≥44px). Footer memakai `background: var(--field)` solid dan `z-index` di atas canvas; saat footer masuk viewport, overlay bab & HUD fade-out (pelajaran P0-5). Footer ikut di-swap oleh router per rute (bukan reload).
- **Motion:** `--ease-out: cubic-bezier(0.16,1,0.3,1)`; `--ease-io: cubic-bezier(0.65,0,0.35,1)`; bab masuk 620ms / keluar 320ms; intertitle 700ms; rail indicator 400ms; tidak ada animasi yang menghalangi scroll.
- **Page transition:** berbasis persistent WebGL canvas + camera fly-through + shader wipe (bukan View Transitions MPA) — spesifikasi lengkap di **V2.16**.
- **Grain:** noise SVG halus opacity 0.035 di atas field (fixed, pointer-events none), dimatikan saat reduced-motion (statis).

## V2.3 Arsitektur Teknis & File

Stack tetap: Vite + Vanilla JS ES modules + Three.js + GSAP + Lenis. **Tanpa library baru.** Addon resmi Three yang boleh: `RoomEnvironment` (tidak wajib), `MeshSurfaceSampler` (untuk sampling partikel; kalau bermasalah boleh sampler segitiga sendiri). **Arsitektur berubah dari MPA ke Single-Shell SPA** (satu `index.html`, satu WebGL context persisten, routing History API) agar camera fly-through & shader wipe antar halaman mungkin tanpa reload. `404.html` tetap ada di `dist/` sebagai salinan shell untuk fallback host statis.

```
meridian/
  index.html                      # satu-satunya shell (semua rute + lost-time view)
  404.html                        # (dev) opsional; di dist dihasilkan postbuild = salinan index.html
  vite.config.js                  # appType 'spa'; base '/'; server:{port:3000,host:true}; preview:{port:4173,host:true};
                                  # plugin closeBundle menyalin dist/index.html → dist/404.html
  src/
    main.js                       # boot: CSS, router, DOM shell, theme; lazy import GL saat idle
    router.js                     # History API routes '/', '/studio', '/atelier', fallback lost-time; pushState/popstate
    config/
      site.js                     # nama, nav, footer, meta per rute
      models.js                   # 5 MODEL meta: nama, harga, tema, varian/swatch, hotspot, spesifikasi
      showcase.js                 # timeline, segmen transisi, bab + copy Showcase
      studio.js                   # copy + anchor hotspot + default varian
      atelier.js                  # chapter ranges + copy + readout + epilogue Fifty Years
    core/{scroll,motion,dom,theme,store}.js   # store.js: localStorage tray + konfigurasi Studio
    story/{chapters,hud,rail,intertitle}.js
    ui/{header,indexOverlay,footer,drawer,studioPanel}.js
    gl/
      stage.js env.js materials.js shapes.js keyframes.js   # (refactor dari v1)
      router.js                   # world manager: activate/deactivate world, camera fly-through, shader wipe quad
      wipe.js                     # fullscreen ShaderMaterial: liquid ripple / chromatic / pixel dissolve
      models/common.js            # case/lugs/crown/crystal/strap base + helper
      models/origin.js depth.js orbit.js split.js veil.js
      particles.js                # point cloud + shader dissolution
      worlds/showcase.js studio.js atelier.js wrist.js   # director per rute (+ Coda On the Wrist V2.19)
      models/wrist.js             # cropped forearm bust + strap wrap + clasp snap + Fresnel/depth fade (V2.19)
    styles/{base.css,fonts.css,views.css,showcase.css,studio.css,atelier.css,motion.css}
```

- Satu entry JS (`main.js`) memuat CSS + router + DOM dulu (LCP = teks), lalu `requestIdleCallback` → `import()` GL stage + world aktif; world lain di-lazy-import saat pertama dinavigasi. Tanpa GL → fallback poster blueprint SVG (gaya V2) per rute + bab tetap berganti; tanpa JS → dokumen vertikal lengkap (shell bisa dibaca).
- **Satu WebGL context untuk seluruh situs.** Hanya world aktif yang di-update/di-render. Di Showcase: hanya model aktif (+ pasangan saat transisi) yang di-update; di Studio: hanya model terpilih; di Atelier: hanya dunia bench. Model/world lain `visible=false`, tanpa update; geometri/texture model dipool dan dipakai ulang lintas world (Origin di Showcase, Studio, Atelier, Fifty Years adalah objek yang sama dengan material terpisah per world).
- Simpan `scroll.js` (Lenis `autoRaf:false`, `lerp 0.1`, GSAP ticker, ScrollTrigger scrub 0.5, `reduced ? true`), `motion.js`, `dom.js` dari v1; tiap rute punya ScrollTrigger sendiri yang di-kill saat world nonaktif dan `scrollTo(0,{immediate:true})` saat pindah rute.
- `theme.js`: `applyTheme(partialVars)` menulis `--field/--fg/--fg-dim/--line/--accent` ke `document.documentElement.style`; saat transisi, lerp RGB antar-tema model/halaman.
- `store.js`: `meridian.tray.v1` dan `meridian.studio.v1` di localStorage (try/catch, aman bila storage diblokir; fallback memori). Tray = array item `{modelId, variant, price, qty?}`; konfigurasi Studio = `{modelId, choices}`.

## V2.4 Showcase `/` — Timeline, Bab, Copy

Tinggi `.story { height: 3200vh }` desktop / `2900vh` mobile; sticky stage 100svh; scroll native tanpa pin ScrollTrigger. `p` 0..1 satu-satunya sumber kebenaran. Segmen:

| Segmen | Rentang `p` | Isi |
|---|---|---|
| Intro | 0.000–0.040 | Lineup vitrine 5 jam + judul house |
| **01 ORIGIN** | 0.040–0.204 | 4 bab + teaser |
| → The Turn 01→02 | 0.204–0.226 | Particle dissolution + intertitle `02 — DEPTH` |
| **02 DEPTH** | 0.226–0.390 | 4 bab + teaser |
| → The Turn 02→03 | 0.390–0.412 | Particle dissolution + intertitle `03 — ORBIT` |
| **03 ORBIT** | 0.412–0.576 | 4 bab + teaser |
| → The Turn 03→04 | 0.576–0.598 | Particle dissolution + intertitle `04 — SPLIT` |
| **04 SPLIT** | 0.598–0.762 | 4 bab + teaser |
| → The Turn 04→05 | 0.762–0.784 | Particle dissolution + intertitle `05 — VEIL` |
| **05 VEIL** | 0.784–0.948 | 4 bab + teaser |
| Finale | 0.948–1.000 | Kelima jam sejajar + manifesto + cue `On the wrist ↓` |
| **Coda — On the Wrist** | di luar `p` (setelah `.story` habis) | Adegan pergelangan tangan: exploded → menyatu → tali terkunci → tilt + specular sweep; section terpisah sebelum footer (V2.19) |

> **Coda On the Wrist (V2.19)** adalah section terpisah **setelah** Finale/`.story` dan **sebelum footer** (`<section class="coda">`, ±380vh) — bukan bagian dari `p` 0..1; spec lengkap di V2.19.

**Range bab di dalam tiap model** (S = awal segmen model, L = 0.164): bab 1 `S+0.004 … S+0.040`; bab 2 `S+0.044 … S+0.080`; bab 3 `S+0.084 … S+0.120`; bab 4 `S+0.124 … S+0.160`; teaser `S+0.150 … S+0.164` (cue `NEXT — …` muncul di sudut/rail). Di antara range = dunia saja. Hanya satu bab aktif; toggle `.is-active` + `aria-hidden`.

**Layout per bab (Showcase):**

| Model | Bab 1 | Bab 2 | Bab 3 | Bab 4 |
|---|---|---|---|---|
| 01 Origin | `left` | `center` | `right` | `bottom` |
| 02 Depth | `left` | `right` | `bottom` | `corner` |
| 03 Orbit | `center` | `right` | `left` | `bottom` |
| 04 Split | `left` | `corner` | `right` | `bottom` |
| 05 Veil | `center` | `left` | `right` | `bottom` |
| Intro / Finale | `center` | — | — | — |

**Intertitle (The Turn):** selama transisi (progres lokal `t` 0.10–0.92), tampil layar-penuh di tengah: mono `02 / 05` (accent baru) → nama model display raksasa `DEPTH` → satu kalimat → hairline sweep. Keluar dengan mask/translate halus; tidak ada cut.

**HUD Showcase (fixed, `aria-hidden`):**
- Kiri-atas di bawah header (desktop) / kanan-atas (mobile): `01 / 05` + nama model (`ORIGIN`) mono — berubah mengikuti model aktif; saat transisi berputar seperti odometer (translateY angka).
- Readout per model (mono, muncul hanya di bab terkait):
  - Origin bab 3: `21 JEWELS · 21,600 VPH · 42H · 214 PARTS`
  - Depth bab 4: `DEPTH 000.0 M` naik seiring scroll hingga `300.0 M` (bab 2 bezel `BEZEL 000° → 120°`; bab 3 `LUME 100%`).
  - Orbit bab 3: `LUNAR CYCLE 00.0 / 29.5 D` (fase bulan).
  - Split bab 3–4: `CHRONO 00:00.0` berjalan mengikuti scroll saat aktif, lalu kembali `00:00.0` saat reset.
  - Veil bab 3: `3 HZ · 6 BEATS / S`.
- Rail pemilih model (kanan-tengah desktop; bottom bar mobile) — lihat V2.10.

**Copy final Showcase (Inggris — pakai persis):**

*Intro (0.000–0.036), layout `center`:*
- Kicker: `MERIDIAN — FIVE PIECES · ONE HOUSE`
- H1: `Time, without the noise.`
- Sub: `Five mechanical watches. No battery, no app, no notifications. Scroll to move between them — or swipe the index to choose one.`
- Cue: `Scroll to enter the vitrine ↓`
- Strip label di bawah/samping vitrine (mono): `01 Origin · 02 Depth · 03 Orbit · 04 Split · 05 Veil`

**01 ORIGIN** — spec line `CAL. M-01 · 42 MM · 316L STEEL · 42H`
1. (left) Kicker `01 — ORIGIN` · H2 `Forty-two millimetres of quiet.` · Body `One billet of 316L steel, pressed nine times and brushed in a single direction. Nothing on it is there for show.`
2. (center) Kicker `ORIGIN · FIRED ENAMEL` · H2 `Nothing on it needs to glow.` · Body `Grand feu enamel fired three times, twelve applied indices, and a seconds hand that steps six times a second — not for show, but because that is how an escapement breathes.`
3. (right) Kicker `ORIGIN · CALIBRE M-01` · H2 `Open the back and the argument ends.` · Body `Twenty-one jewels, fourteen bridges, one balance wheel swinging six times a second. Two hundred and fourteen parts that only know how to keep going.` · Readout `21 JEWELS · 21,600 VPH · 42H · 214 PARTS`
4. (bottom) Kicker `ORIGIN · VEGETABLE-TANNED LEATHER` · H2 `It starts the colour of honey.` · Body `One hide, saddle-stitched with two needles and one thread. It ends the colour of every day you wore it.` · Teaser `NEXT — 02 DEPTH ↓`

**02 DEPTH** — intertitle `02 — DEPTH` · `For the part of the world that will not stay dry.` · spec `CAL. M-02 · 44 MM · 300 M · CERAMIC BEZEL`
1. (left) Kicker `02 — DEPTH` · H2 `Three hundred metres is a promise, not a feature.` · Body `A 44 mm steel case rated to 300 metres, with a unidirectional bezel that clicks in one direction and refuses politely in the other.`
2. (right) Kicker `DEPTH · CERAMIC BEZEL` · H2 `Sixty clicks. One way only.` · Body `A ceramic insert on a steel ratchet, machined to sixty positions. Turn it and it never lets go of your time.` · Readout `BEZEL 000° → 120°`
3. (bottom) Kicker `DEPTH · LUMINOUS DIAL` · H2 `At 300 metres, light is a memory.` · Body `Luminous compound on the twelve indices and the hands, charged by one minute of daylight and good for the whole night — or the whole dive.` · Readout `LUME 100%`
4. (corner) Kicker `DEPTH · DEPTH GAUGE` · H2 `A small hand that tells the truth.` · Body `A depth gauge at nine o'clock, rated to 300 metres. It does not need charging. It does not lose signal. Neither do you.` · Readout `DEPTH 000.0 M` · Teaser `NEXT — 03 ORBIT ↓`

**03 ORBIT** — intertitle `03 — ORBIT` · `A month, told in fifty-nine teeth.` · spec `CAL. M-03 · 39 MM · MOONPHASE · 59-TOOTH CAM`
1. (center) Kicker `03 — ORBIT` · H2 `The sky, scaled down to a wrist.` · Body `A moonphase aperture that follows the real lunar month to within one day every one hundred and twenty-two years.`
2. (right) Kicker `ORBIT · THE DIAL` · H2 `A dark dial with room for the night.` · Body `Midnight lacquer, applied silver indices, two hands, and one small moon that crosses the aperture once every twenty-nine days, twelve hours and forty-four minutes.`
3. (left) Kicker `ORBIT · THE MECHANISM` · H2 `Every month, the moon has to count.` · Body `A fifty-nine-tooth cam under the dial advances once a day. When a month runs short, the cam carries the error into the next month — by design.` · Readout `LUNAR CYCLE 00.0 / 29.5 D`
4. (bottom) Kicker `ORBIT · THE APERTURE` · H2 `A watch that makes you look up.` · Body `At night the aperture matches the sky above you to within a day. Wear it for a month and you stop needing to check.` · Teaser `NEXT — 04 SPLIT ↓`

**04 SPLIT** — intertitle `04 — SPLIT` · `For the moments you want to keep.` · spec `CAL. M-04 · 41 MM · COLUMN-WHEEL CHRONOGRAPH · 30 MIN`
1. (left) Kicker `04 — SPLIT` · H2 `A machine for measuring moments.` · Body `A manual column-wheel chronograph: two pushers, two registers, one sweeping hand that can start, stop and return to zero as many times as you ask.`
2. (corner) Kicker `SPLIT · THE PUSHER` · H2 `One push turns everything.` · Body `Press the upper pusher and a column wheel rotates through sixty degrees. The click you feel is not a spring — it is precision.`
3. (right) Kicker `SPLIT · THE COLUMN WHEEL` · H2 `The brain of the chronograph.` · Body `Eight columns of polished steel decide who moves and who waits. No lever drags, no wheel touches. It is a traffic light made of brass.` · Readout `CHRONO 00:00.0`
4. (bottom) Kicker `SPLIT · THE COUNTERS` · H2 `Thirty minutes, counted to the beat.` · Body `The sweep hand measures each second down to a sixth; the thirty-minute counter remembers the rest. Stop the interval and both wait until you return to zero.` · Teaser `NEXT — 05 VEIL ↓`

**05 VEIL** — intertitle `05 — VEIL` · `Time with nothing left to hide.` · spec `CAL. M-05 · 40 MM · SKELETON · 5.8 MM`
1. (center) Kicker `05 — VEIL` · H2 `We removed everything except the reason.` · Body `A skeletonised case, 5.8 mm thin. Bridges filed by hand to a curve, every wheel open to the light, nothing left to hide behind a dial.`
2. (left) Kicker `VEIL · THE BRIDGES` · H2 `Taken from one slab, filed into arches.` · Body `Geneva stripes and bevelled edges by hand, until a bridge catches light like a horizon. There are seven, and no two are the same shape.`
3. (right) Kicker `VEIL · THE ESCAPEMENT` · H2 `The beat you can see.` · Body `Seen from the front, the balance swings at three hertz — six beats a second, in an arc thinner than a hair. There is no caseback to open.` · Readout `3 HZ · 6 BEATS / S`
4. (bottom) Kicker `VEIL · THE LIGHT` · H2 `A watch that lets the room in.` · Body `Without a dial, light passes straight through the calibre and out the other side. It changes with every room you walk into.` · Teaser `ALL FIVE — TOGETHER ↓`

*Finale (0.948–1.000), layout `center`:*
- Kicker: `MERIDIAN — FIVE WAYS TO KEEP TIME`
- H2: `One house. Five ways to keep time.`
- Sub: `Every MERIDIAN is mechanical, serviceable, and built to be worn for fifty years. No battery. No app. No notifications.`
- Cue lanjut (mono, di akhir Finale): `On the wrist ↓` — mengarah ke Coda On the Wrist (V2.19). Tiga link CTA (`Make it yours in the studio →` · `Visit the bench →` · `Replay from the top ↑`) **dipindah ke akhir Coda** (lihat V2.19).

**Meta `/`:** title `MERIDIAN — Five Ways to Keep Time`; description `Five mechanical watches, one scroll. Move between Origin, Depth, Orbit, Split and Veil as each one dissolves into particles and becomes the next. No battery. No app. No notifications.`

## V2.5 The Turn — Particle Dissolution (WAJIB, teknik utama transisi)

Setiap transisi 01→02, 02→03, 03→04, 04→05 (rentang 22 unit `p`) memakai **particle dissolution** antara dua model; tidak ada cut kering.

**A. Point cloud (precompute, tanpa aset):**
- Untuk tiap model, buat `BufferGeometry` partikel dengan sampling luas-segitiga dari mesh solid model pada pose hero/assembled (pakai `MeshSurfaceSampler` addon resmi atau sampler segitiga sendiri). Jumlah: **24.000 titik desktop, 10.000 mobile**; lakukan lazy saat idle setelah boot (boleh bertahap per model) dan simpan dipool.
- Atribut per titik: `position` (posisi di model A, koordinat lokal root), `aTarget` (posisi di model B — hasil resample ke ruang yang sama; bila skala/offset beda, samakan dulu ke bounding sphere ~radius 1.1), `aColorA`, `aColorB` (warna material rata-rata permukaan + aksen tema), `aSeed` (0..1), `aNormal`.
- Tiap model butuh dua cloud (sebagai A dan sebagai B) → cukup satu cloud per model plus warna target dari cloud model berikutnya; `position` = cloud A, `aTarget` = cloud B.

**B. Shader (`particles.js`, `THREE.Points` + `ShaderMaterial`, blending: additive di field gelap, normal di field terang):**
- Uniform: `uProgress` (0..1), `uTime`, `uSize`, `uAccentA`, `uAccentB`, `uSwirl`, `uPixelRatio`.
- Vertex: `delay = aSeed * 0.35`; `t = smoothstep(delay, 1.0, uProgress)`; `base = mix(position, aTarget, t)`; tambah `swirl = curlNoise(base*freq + uTime*0.15 + aSeed*10) * uSwirl * sin(PI * t)` (simplex/noise GLSL); posisi akhir `base + swirl + aNormal * 0.04 * sin(PI*t)`. Ukuran titik: `uSize * (0.6 + aSeed*0.8) * (0.5 + sin(PI*t)*0.9) / -mvPosition.z`, dikali DPR.
- Warna: `mix(mix(aColorA, uAccentA, edgeGlow), mix(aColorB, uAccentB, edgeGlow), t)` dengan `edgeGlow = smoothstep(0.0, 0.25, t) * (1.0 - smoothstep(0.75, 1.0, t))`.
- Fragment: disc lembut (`smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5))`), alpha mengikuti `t` (fade-in 0–0.12, full 0.12–0.88, fade-out 0.88–1.0).
- Update hanya saat transisi aktif; `uProgress` = fungsi murni progres lokal `t` dari scroll. `frustumCulled = false`.

**C. Sinkronisasi solid ↔ partikel:**
- Fase transisi lokal `t`: `0.00–0.12` solid model lama fade-out cepat (opacity) sementara partikel muncul di posisi persis sama → siluet tidak "pop"; `0.12–0.80` hanya partikel yang menyatu dari bentuk A ke B; `0.80–1.00` partikel memudar saat solid model baru ramp-in (opacity 0→1) di pose awal model baru.
- Selama transisi, kedua root (A keluar, B masuk) berada di origin ruang panggung yang sama (skala & pusat disamakan) — kamera memakai pose transisi (lihat V2.6) yang bergerak/berayun sehingga perpindahan terasa spasial, bukan swap diam.
- Karena material solid berbagi per model, buat opacity fade hanya lewat `visible` + opacity pada klon material transisi (atau `transparent:true` sementara di material model saat transisi) dan kembalikan setelah selesai. Jangan mengubah property material yang dipakai model lain.
- `prefers-reduced-motion`: tanpa gerak partikel — transisi memakai crossfade opacity solid A→B (320ms) + intertitle statis; `Points` tidak di-update.
- Efek karakter per pasangan (warna/turbulensi, tanpa aset): 01→02 `uSwirl` lebih rendah, partikel jatuh seperti tetesan, aksen `#A87C3B → #58A6FF`; 02→03 partikel naik seperti bintang, swirl sedang, `#58A6FF → #D9B36C`; 03→04 swirl cepat + percikan jingga `#D9B36C → #FF4A1C`; 04→05 swirl halus + debu kaca `#FF4A1C → #2F6B66`.
- Gangguan/rail: drag rail = scrub timeline yang sama (V2.10) sehingga particle dissolution tetap terlihat saat pindah model.

## V2.6 Dunia 3D & Kamera per Model (Showcase)

Semua model berbagi `models/common.js`: case/lugs/crown/crystal/strap base + helper gear/hand/bridge; tiap model menambah bagian khas. Semua material PBR + CanvasTexture prosedural (tanpa file gambar/GLB/HDRI). Render: ACESFilmic exposure 1.0–1.1, kamera fov 30 (`near 0.5, far 24`), DPR ≤1.75 desktop / ≤1.25 mobile, tanpa shadow map/postprocessing, `document.hidden` pause, loop tunggal `gsap.ticker`.

**Environment:** `env.js` membuat 3 PMREM studio sekali: `bright` (light cards hangat/putih untuk Origin, Split, Veil, Atelier), `deep` (biru redup + satu strip cyan untuk Depth), `night` (biru gelap + satu strip moonlight untuk Orbit). Simpan `scene.environment` per model saat aktif; dispose di akhir.

**Base pose/prinsip:** objek utama di Showcase **tidak boleh tertutup blok teks**; tiap bab memakai pose unik. Mobile: objek di 46–52% atas layar + jarak tambahan ×1.25–1.45; desktop: objek di sisi berlawanan layout (`left` → objek kanan-tengah; `right` → objek kiri-tengah; `bottom/center` → objek center-atas). Semua angka pose di bawah adalah **awal** — setel dengan screenshot 412×915 & 1440×900 di tiap bab.

**A. 01 ORIGIN (field terang, studio bright)** — watch v1 yang sudah bersih (case brushed, bezel polished, dial enamel print, 3 jarum + sub-detik, movement, strap):
- Bab 1 `left`: hero 3/4 `(2.3,1.4,5.6)→(0,0,0)` → flank `(3.7,0.9,3.3)→(.35,0,.05)`; crown berputar pelan.
- Bab 2 `center`: dial front `(0.5,0.85,3.5)→(0,.12,.2)`, ± orbit kecil; jarum bergerak `10:09:00 → 10:10:42` sepanjang seluruh segmen Origin.
- Bab 3 `right`: pinggul ke punggung `(3.0,0.2,1.6)→(.2,0,0)` → back explode `(-2.1,0.9,-5.2)→(0,0,-.6)` (explode 0→1→0 dalam bab 3); gear berputar mengikuti `watchSeconds`, balance 3 Hz.
- Bab 4 `bottom`: 3/4 kiri-depan jauh `(-2.6,0.9,5.2)→(0,-.35,-.2)`; strap tumbuh `strapT` 0→1; kulit menggelap `#7A4E2E→#6B4126`.
- Pose keluar (akhir bab 4 → awal transisi): `(-1.2,0.6,5.2)→(0,-.1,0)` lalu partikel.

**B. 02 DEPTH (field gelap `#061A33`, studio deep)** — dasar ORIGIN varian diver 44 mm: case lebih tebal, **bezel** gelang berputar dengan insert keramik + angka 10..60 & pip lume segitiga (CanvasTexture prosedural), crown besar, **jarum depth gauge di 9 o'clock** (skala 0–300 m), indices & jarum dengan material lume emissive (intensity di-drive `dark`), **gelombang/air**: plane permukaan air shader di atas/kristal saat penyelaman + gelembung `Points` naik + caustic lembut (tekstur noise bergerak pada spotlight/plane).
- Bab 1 `left` (surface): hero 3/4 `(2.4,1.2,5.4)→(0,0,0)`; baseline lume 0.2; air tenang di bawah.
- Bab 2 `right` (bezel): close kanan-atas `(3.5,0.9,3.2)→(.3,0,.1)`; bezel berputar 0→120° dalam 60 klik (diskret 2° per klik) seiring scroll; lume 0.3.
- Bab 3 `bottom` (descent & lume): air naik melewati kristal (waterline plane turun relatif kamera), cahaya meredup `dark 0→1` (lume emissive 0→1.6, lampu key turun 50%), gelembung naik; pose `(0.2,1.0,4.6)→(0,.1,.2)` → makro `(0.4,0.5,3.4)→(0,.1,.2)`; Readout `LUME 100%`.
- Bab 4 `corner` (depth gauge): side close `(2.8,0.6,3.4)→(.4,-.1,.1)`; depth gauge hand berputar 0→300 m; lume 1.2; Readout `DEPTH 000.0 m → 300.0 m`.
- Pose keluar: `(0.5,1.8,5.0)→(0,.2,0)` (mulai naik ke permukaan) → transisi ke Orbit.
- **Transisi 01→02 di dunia:** air mulai naik melewati dial Origin sebelum partikel (boleh tone biru mulai masuk di 30% akhir bab 4 Origin) — partikel Origin berubah menjadi tetesan yang jatuh.

**C. 03 ORBIT (field `#0B0E1F`, studio night)** — dasar ORIGIN varian dress 39 mm: dial midnight lacquer (MeshPhysicalMaterial biru gelap + clearcoat), indices silver, **aperture moonphase di 6 o'clock** (dial dibentuk dari Shape dengan lubang lingkaran ganda; di belakangnya disc moonphase gelap dengan 2 bulan (sphere/disc gradasi krem) + bintang kecil); **kubah bintang**: sphere besar `BackSide` gradient malam + `Points` bintang (800–1500 titik) berputar pelan; **moon sphere** besar di belakang jam saat bab aperture; caseback transparan menampilkan **59-tooth cam** + lever + gear moonphase.
- Bab 1 `center` (sky): hero 3/4 `(2.4,1.3,5.5)→(0,0,0)`, kubah bintang samar di belakang; kamera mundur `(0,1.6,7.0)→(0,.3,0)` memperlihatkan bintang & bulan.
- Bab 2 `right` (dial): macro aperture `(0.4,-0.35,3.2)→(0,-.42,.22)`; disc moonphase mulai maju; bulan naik di aperture.
- Bab 3 `left` (mechanism): ke punggung `(-1.8,0.6,-4.8)→(0,0,-.3)`; caseback terbuka, 59-tooth cam berputar satu langkah per "hari" (drive oleh scroll, total ~1 siklus 29.5 hari di bab 3); lever mengunci; Readout `LUNAR CYCLE 00.0 / 29.5 D`.
- Bab 4 `bottom` (aperture): kembali depan `(0.5,1.0,4.6)→(0,-.15,.1)`; moonphase disc berhenti di full moon; bintang terang; bulan besar di belakang; pose keluar `(0,1.2,5.4)→(0,0,0)`.
- Transisi 02→03: partikel Depth naik menjadi bintang-bintang Orbit; field `#061A33 → #0B0E1F`.

**D. 04 SPLIT (field terang `#EFEBE2`, studio bright + satu rim flame)** — dasar ORIGIN varian chronograph 41 mm: dua **pusher** di 2 & 4 o'clock (kanan), crown di 3; dial dengan **dua sub-register** (30-menit di 3, small seconds di 9), **jarum sweep tengah** (kuningan/aksen), jarum jam/menit; caseback transparan menampilkan **column wheel** 8 kolom + lever + wheel chrono.
- Bab 1 `left`: hero 3/4 `(2.4,1.3,5.5)→(0,0,0)`; jarum sweep diam di 12.
- Bab 2 `corner` (pusher): macro sisi kanan `(2.9,0.5,2.4)→(.75,.15,-.02)`; pusher atas tertekan (translasi -X 0.06) → column wheel berputar 60° (step 0→1); aksen flame menyala di tepi.
- Bab 3 `right` (column wheel & run): ke punggung `(-1.2,-0.4,-5.0)→(0,0,-.3)`; column wheel berindeks, lever bergerak, gear chrono berputar; Readout `CHRONO 00:00.0 → 00:30.0` berjalan mengikuti scroll (sweep hand berputar 1 putaran/detik virtual, 30-min register melangkah).
- Bab 4 `bottom` (counters & reset): kembali depan `(0.3,1.0,3.8)→(0,.05,.15)` → side `(2.6,.3,3.6)→(.3,0,.05)`; pusher bawah tertekan → jarum sweep & register snap balik ke nol (reset 0.2 detik, easing out); Readout `00:00.0`.
- Pose keluar: `(1.4,0.9,5.0)→(0,0,0)`.
- Transisi 03→04: bintang Orbit memanas menjadi percikan jingga; field `#0B0E1F → #EFEBE2`.

**E. 05 VEIL (field `#F3F3EF`, studio bright)** — varian skeleton 40 mm, 5.8 mm: **tanpa dial solid** — hanya chapter ring tipis (indices di ring luar) + movement terbuka: main plate dengan cut-out (Shape), bridges melengkung (Geneva stripes), gear train, barrel, balance wheel di 7 o'clock terlihat dari depan (hairspring berosilasi 3 Hz), ruby & sekrup; jarum jam/menit di atas semuanya.
- Bab 1 `center`: hero 3/4 `(1.8,1.0,5.2)→(0,0,0)`; sedikit lebih jauh agar kerangka terbaca.
- Bab 2 `left` (bridges): makro depan `(0.4,0.8,3.6)→(0,.05,.12)`; highlight menyapu bridge (light card bergerak / rim); bridge tampak sebagai lapisan terpisah.
- Bab 3 `right` (escapement): close ke balance di kiri-bawah `(-0.9,-0.7,3.3)→(-.42,-.28,.1)`; balance 3 Hz; Readout `3 HZ · 6 BEATS / S`.
- Bab 4 `bottom` (light & reassemble): exploded lembut: bridge/gear/balance terpisah ringan sepanjang -Z (`explode` 0→0.6→0) sambil kamera mundur `(2.8,1.2,5.8)→(0,0,-.2)`; cahaya belakang (backlight) naik sehingga siluet kerangka bercahaya; lalu semua merapat kembali di pose `(2.2,1.2,5.4)→(0,0,0)` menjelang finale.
- Transisi 04→05: partikel Split mendingin menjadi debu kaca; field `#EFEBE2 → #F3F3EF`.

**Finale (0.948–1.000):** kelima model berdiri sejajar dalam satu baris horizontal (spacing ~3.0 unit, skala 0.85, semua menghadap depan 3/4 dengan rotasi berbeda halus; kamera mundur `(0,1.2,16)→(0,0,0)` lalu drift pelan). Lighting netral terang; tema field `#F1EFE9`, teks ink, aksen signal `#FF4A1C`. Jam boleh idle: jarum detik berjalan (waktu nyata dibulatkan, atau tetap 10:09) dan balance 3 Hz; tidak ada teks overlay yang menutupi jam di tengah. Footer masuk → semua overlay fade-out.

**Transisi kamera (semua The Turn):** selama `t 0–0.12` kamera bertahan di pose akhir model lama; `0.12–0.55` kamera berayun/ mundur (menjauh ~×1.2 + rotasi orbit 20–30° + look ke center) mengikuti pusaran partikel; `0.55–0.88` kamera masuk ke pose awal model baru; `0.88–1` settle. Interpolasi smoothstep; jangan pernah menembus objek (`jarak ≥ 1.2` dari bagian terluar).

## V2.7 `/atelier` — The Bench (Engineering & Craftsmanship Deep Dive)

- Rute di shell SPA (bukan entry terpisah); `.story { height: 880vh }` desktop / `820vh` mobile (6 bab + epilogue Fifty Years). Tema `atelier`: field `#E9E1D0`, fg `#14130F`, accent `#9A6B2F`. Meta title `The Bench — MERIDIAN`; desc `Six chapters on how a MERIDIAN is made: a sketch, a billet of steel, enamel fired three times, two hundred and fourteen parts, and one pair of hands. Then fifty years on the wrist. Scroll to assemble it.`
- **Dunia 3D:** meja kerja/bench: plane luas dengan tekstur kertas kerja procedural (CanvasTexture halus, grid sketsa tipis), plus bercak bayangan lembut (plane gelap transparan); komponen jam (case, dial, calibre parts, hands, strap) mulai sebagai kumpulan benda/billet yang tersusun di sekitar meja lalu **merakit**; `env` studio warm bright; lampu warm key + fill dingin.
- **Gaya editorial deep dive (wajib):** tipografi besar menempati ruang (judul bab `clamp(2.4rem, 6vw, 6.4rem)`), satu **makro render 3D** per bab (bagian kecil objek memenuhi 40–60% viewport di bab terkait: chamfer lug, enamel permukaan, roda gigi & ruby, balance yang bergetar, jahitan tali), hairline rule + nomor bab ghost; **micro-interactions** murni CSS/JS ringan (hairline sweep saat bab aktif, underline kicker menggambar, readout timing counting, label mono yang menempel ke objek via proyeksi 3D — bukan kursor kustom, bukan hover wajib).
- **HUD:** kiri-atas `ATELIER — 01 / 06` + nama tahap; kanan-atas readout timing (hanya bab 05): `RATE +09 s/d → +00 s/d · AMPLITUDE 240° → 284° · BEAT ERROR 0.6 → 0.0 ms` mengikuti scroll.
- **Bab & copy (Inggris — pakai persis):**
  - Hero (0–0.05, `center`): kicker `ATELIER — HOW IT IS MADE` · H1 `The bench.` · sub `Six steps between a line on paper and a watch that keeps time. Scroll to assemble one.` · cue `Scroll to begin ↓`
  - 01 `[0.055–0.185]` `left` · kicker `01 — THE SKETCH` · H2 `It begins as a line.` · Body `Before steel there is a drawing: forty-two millimetres across, twelve and a half thin, every curve chosen so the eye has nowhere to trip.` — 3D: wireframe watch (`EdgesGeometry`/LineSegments) tergambar bertahap (drawRange 0→100%), objek: garis ink di atas meja kertas.
  - 02 `[0.20–0.33]` `right` · kicker `02 — THE CASE` · H2 `Steel arrives as a billet.` · Body `One block of 316L, pressed nine times into shape, then brushed in a single direction — never across. Forty-two millimetres of quiet, taken from four hundred grams of noise.` — 3D: silinder billet baja → berubah jadi case ter-brushing (highlight menyapu), chamfer & lug muncul.
  - 03 `[0.345–0.475]` `bottom` · kicker `03 — THE DIAL` · H2 `Fired until it stops changing.` · Body `Enamel is laid wet on a copper blank and fired three times at eight hundred degrees. It comes out the colour of bone, and it will look the same in fifty years.` — 3D: dial disc di atas copper blank; warna/material berubah basah → bone; glow hangat "firing" naik-turun 3×; print indices/minitrack muncul.
  - 04 `[0.49–0.62]` `left` · kicker `04 — THE CALIBRE` · H2 `Two hundred and fourteen parts, one order.` · Body `Main plate, gear train, barrel, escapement, bridges, jewels, screws. Each has one place, and the order they arrive in matters. We build it twice: once to check, once to keep.` — 3D: komponen berdatangan satu per satu dari sekitar meja ke posisi movement lalu terkunci; gear mulai berputar; kamera ke punggung/movement close.
  - 05 `[0.635–0.765]` `right` · kicker `05 — REGULATION` · H2 `Then we listen.` · Body `On the timing machine a movement shows its honesty: rate, amplitude, beat error. We turn the regulator until the numbers settle, then let it run for two weeks before the case is closed.` — 3D: balance berosilasi; regulator arm berputar halus; readout timing membaik mengikuti scroll; lingkaran timing abstrak (ring hairline) di sekitar movement.
  - 06 `[0.775–0.875]` `bottom` · kicker `06 — THE STRAP` · H2 `Finished by hand, then worn in by you.` · Body `One hide, cut so the grain runs the length of the wrist, saddle-stitched with two needles and one thread. The bench is done. The rest is yours.` — 3D: tali tumbuh & jahitan muncul; jam terakit penuh di atas meja, kamera pull-back; pada akhir bab muncul cue `FIFTY YEARS LATER ↓`.
  - Epilogue **Fifty Years On** `[0.885–0.995]` — dunia meja memudar hangat menjadi latar album `#F1ECE0 → #E7DCC6`; jam yang sama mulai menua; lihat **V2.8** di bawah.
  - Selesai → footer + link `Back to the collection →` (`/`) dan `Make it yours in the studio →` (`/studio`).
- **Mobile:** objek di 48% atas; teks bawah; scrim/plate kertas solid di area teks bila perlu.

## V2.8 Fifty Years On — epilogue di `/atelier` (bukan rute terpisah)

- Bagian terakhir `/atelier` (setelah bab 06, `p ≈ 0.885–0.995`), `.story` tetap satu; tema `fifty`: field bergeser halus `#F1ECE0 → #E7DCC6`, fg `#141310`, accent `#9A6B2F`. Ghost year raksasa muncul di belakang jam.
- **Dunia 3D:** MERIDIAN 01 (base ORIGIN, instance/material world `atelier`) di studio bright yang makin hangat; **penuaan prosedural** di-drive `age` 0→1 (dan per bab):
  - Kulit: warna `#7A4E2E → #3E2618`, roughness naik, bump lebih dalam, jahitan `#D8C7A6 → #CDB58E`, sedikit mengkilap karena minyak.
  - Kristal sapphire: peta micro-scratch CanvasTexture (garis halus acak) di opacity/roughness dari 0 → 0.5; envMapIntensity turun tipis.
  - Baja: roughness `0.32 → 0.5`, warna sedikit lebih hangat `#C6CACD → #BFB8A8` (patina), bezel polished `#D8DCDE → #C9C2B2`.
  - Dial enamel: sedikit menguning `#EDE6D6 → #E8DCC0`; indices & jarum sedikit patina.
  - Strap wear: lengkungan lebih "lembut" (tekstur), keeper/buckle patina.
- **Elemen tipografi khas:** tahun raksasa sebagai ghost numeral di belakang/di samping objek (`2026`, `2031`, `2040`, `2055`, `2076`) — display Archivo expanded `clamp(6rem, 22vw, 22rem)` color `color-mix(in srgb, var(--fg) 8%, transparent)`, berganti per bab dengan mask/translate; jam di-drive jam 10:09 sepanjang halaman (tidak berubah detik; balance tetap 3 Hz).
- **Bab & copy epilogue (Inggris — pakai persis; `e` = progres lokal 0..1 di dalam epilogue):**
  - Opening `e 0–0.13` `center`: kicker `FIFTY YEARS ON — MERIDIAN 01` · H2 `Bought once. Worn for fifty years.` · sub `A watch is not a device. It does not get replaced; it gets kept. Scroll to see what time does to one.` — pose `(2.3,1.4,5.6)→(0,0,0)`, age 0.
  - 2026 `e 0.14–0.28` `left` · kicker `2026 · NEW` · H3 `The first morning.` · Body `Honey-coloured leather, cold steel, an enamel dial the colour of a clean sheet of paper. It is 10:09, and the day has not touched it yet.` — age 0–0.05; ghost `2026`; pose dial 3/4 dekat `(1.6,1.1,4.6)→(0,0,0)`.
  - 2031 `e 0.29–0.42` `right` · kicker `2031 · EVERY DAY` · H3 `The first scratches.` · Body `The glass collects tiny lines, one for each door handle and desk edge. The leather warms from honey toward tobacco. Nothing is damaged; everything is being used.` — age 0.05–0.25; ghost `2031`; pose strap/glass `(-2.4,0.9,4.8)→(0,-.25,0)`.
  - 2040 `e 0.43–0.56` `bottom` · kicker `2040 · RAIN AND WORK` · H3 `The steel learns your hand.` · Body `Patina settles into the brushed flank, a soft grey-gold sheen where your wrist keeps it. The bezel has met a wall or two. The enamel has only grown warmer.` — age 0.25–0.5; ghost `2040`; pose flank macro `(3.4,0.9,3.4)→(.3,0,0)`.
  - 2055 `e 0.57–0.70` `left` · kicker `2055 · PASSED ON` · H3 `It stops being your watch.` · Body `The strap is dark and soft as an old belt, the stitches faded to cream. A movement serviced three times, a case opened and closed by someone who now knows it by sound. You hand it to someone who was not born when it was made.` — age 0.5–0.8; ghost `2055`; pose strap close `(-2.6,0.7,4.6)→(0,-.3,-.1)`.
  - 2076 `e 0.71–0.82` `right` · kicker `2076 · FIFTY YEARS` · H3 `It still only needs winding.` · Body `Fifty years later the movement is the same three hertz, six beats a second, and the dial still says MERIDIAN. Nothing here is obsolete. It never needed an update.` · Readout `50 YEARS · 3 SERVICES · 0 BATTERIES · STILL TICKING` — age 1; ghost `2076`; pose punggung terbuka `(-1.8,0.7,-4.9)→(0,0,-.3)` memperlihatkan movement yang masih berputar → kembali depan.
  - Final `e 0.83–0.99` `center`: jam tua 2076 di depan, **bayangan/wireframe versi 2026** samar di belakangnya (line + opacity 0.25); kicker `MERIDIAN — SINCE 2026` · H2 `Buy once. Keep it for fifty years.` · Body `Then hand it on.` · Links `Back to the collection →` (`/`) · `Make it yours in the studio →` (`/studio`); lalu footer (overlay fade-out).

## V2.9 Rute `Lost time` (404 V2)

- Dirender oleh shell yang sama (tanpa WebGL; canvas disembunyikan/di-clear) untuk pathname tak dikenal, dan `dist/404.html` = salinan `dist/index.html` sehingga host statis (GitHub Pages/Netlify/Cloudflare) ikut menampilkan view ini. Meta title `Lost time — MERIDIAN`; desc `This page does not exist. Even stopped watches are right twice a day.`
- Tema paper/ink Modernist Gallery. Isi: header global; kicker `404 — LOST TIME`; H1 display expanded `Even a stopped watch is right twice a day.`; sub `This page does not exist. The collection is still keeping time.`; link `Enter the showcase →` (`/`) dan `Open the studio →` (`/studio`). Latar: garis besar/blueprint jam wireframe SVG tipis di kanan/bawah (opacity rendah) + ghost numeral. Target link ≥44px, kontras ≥4.5, `lang="en"`.

## V2.10 Rail Pemilih Model, HUD, Readout

- **Model rail (Showcase saja):**
  - Desktop (≥900px): fixed kanan-tengah, kolom 5 item: `01 Origin` … `05 Veil` (mono nomor + nama Archivo kecil); item aktif accent + garis hairline memanjang; item lain `--fg-dim`; tersembunyi di intro & finale (fade).
  - Mobile (<900px): fixed bottom-center (di atas safe-area): pill bar dengan 5 segmen nomor `01 02 03 04 05` + nama model aktif di kiri; tinggi area sentuh ≥44px; `touch-action: none` pada rail agar bisa drag horizontal.
  - **Perilaku "tinggal geser":** rail bisa di-drag/swipe (pointer events, bukan hanya klik): saat drag, hitung delta → target model terdekat (snap tiap 1/5 lebar rail); saat dilepas, `gsap.to` `lenis.scrollTo` ke `p` = awal model target (sebelum bab 1, `S+0.002`) dengan durasi 0.9–1.1s ease `--ease-io` — jadi transisi particle dissolution tetap terlihat (scrub cepat), bukan lompat. Klik/tap item = pindah ke model itu dengan durasi sama. Keyboard: rail `role="tablist"`? gunakan `<nav aria-label="Models">` + tombol `<button>` (bukan link) dengan `aria-current="true"` pada aktif; ArrowLeft/Right memindah fokus & memilih (boleh). Saat pengguna scroll native melewati batas model, rail & HUD otomatis update.
  - Sinkron dengan Lenis: pakai `scroll.js` yang sama; saat programmatic scroll, update `story` tetap lewat ScrollTrigger.
  - Reduced-motion: `lenis.scrollTo` diganti `window.scrollTo({top})` instan; rail & HUD langsung update.
- **HUD umum:** `aria-hidden` untuk dekoratif; readout angka memakai `font-variant-numeric: tabular-nums`; jangan menulis DOM tiap frame — hanya jika string berubah. HUD & overlay otomatis fade-out saat footer terlihat (ScrollTrigger `footer top bottom`, class `is-ended` di `<html>`).
- **Kicker/teaser NEXT:** `NEXT — 02 DEPTH ↓` sebagai mono accent di sudut kanan-bawah (desktop) / di atas rail (mobile), muncul di 6% terakhir segmen model, fade-out saat transisi mulai.

## V2.11 Aksesibilitas, Performa, Kesiapan Komersial

- **A11y semua halaman:** `lang="en"`, satu `<h1>` per halaman, hierarki h2 benar, landmark (`header`, `main`, `footer`, `nav`), skip link `Skip to the story`, fokus ring `2px solid var(--accent)` offset 3px terlihat di field terang & gelap (kontras ≥3:1), target interaktif ≥44×44px, `aria-hidden` pada canvas/poster/HUD/ghost numeral/dekorasi, bab non-aktif tetap di DOM, rail `<button>` dengan `aria-label` (mis. `Go to 02 Depth`), overlay indeks mobile: fokus terperangkap, Esc menutup, `aria-expanded`. Kontras teks ≥4.5:1 di semua tema (cek `--fg-dim` di atas field terang & gelap — naikkan opacity bila perlu).
- **Reduced-motion:** tanpa Lenis (scroll native), tanpa particle motion (crossfade), tanpa idle drift/parallax/balance oscillation/auto-rotate studio, tanpa grain animasi, tanpa fly-through & wipe shader (cut/fade 180ms), durasi bab 0ms; scroll tetap menggerakkan kamera, waktu, lapisan, dan penuaan. Drag manual di Studio tetap berfungsi.
- **Performa Showcase/SPA:** hanya world & model aktif (+ pasangan transisi) di-update; matikan `matrixAutoUpdate` untuk mesh statis (optional); point cloud dihitung lazy sekali & dipool; `Points` satu buffer aktif; DPR cap 1.75/1.25; tekstur kanvas ≤1024²; total request nol eksternal; lazy-import GL stage & world saat idle/navigasi pertama; target 60 FPS desktop, ≥45 FPS mobile. Satu WebGL context; world nonaktif tidak di-render dan geometri/material dipool lintas rute; `renderer.domElement` tidak pernah dilepas dari DOM.
- **Komersial (§1A diperluas):** `README.md` diperbarui (single-shell SPA, 3 rute `/`, `/studio`, `/atelier`, 5 model, peta edit konten baru: `src/config/*`, `src/gl/models/*`, `src/gl/particles.js`, `src/gl/wipe.js`, catatan hosting SPA + fallback `404.html`), `LICENSE-TEMPLATE.md` mencakup seluruh showcase, studio, atelier & 5 desain model, `THIRD_PARTY_LICENSES.md` diperbarui (Archivo, IBM Plex Mono saja), font Bodoni dihapus dari repo & dokumen. Semua nama/desain model & alamat email domain `.example` fiktif. `dist/` memuat `index.html`, `404.html` (salinan shell), aset, tanpa URL eksternal; `vite preview` dan `npm run dev` melayani `/studio` & `/atelier` sebagai fallback ke `index.html`.
- **Verifikasi visual wajib (bukan hanya `node smoke`):** Hermes wajib memeriksa hasil render nyata via screenshot perangkat/bridge untuk tiap halaman & tiap bab sebelum melapor; di lingkungan tanpa WebGL, gunakan FlipsiBridge (atau minta sesi audit Director). Jangan pernah melaporkan visual "sudah benar" hanya dari harness tanpa WebGL.

## V2.16 Page Transitions — Persistent Canvas, Camera Fly-Through, Shader Wipe (WAJIB)

Perpindahan halaman tidak pernah reload. Satu WebGL canvas (`position:fixed; inset:0; z-index:0`) hidup dari rute ke rute; konten DOM tiap rute berada di layer di atasnya (`#page-layer`, z-index 10). Router (`src/router.js`) menangani klik link internal + `popstate` + `history.pushState`.

**Lapisan z-index:** canvas `0` → `#page-layer` `10` → header `30` → overlay indeks `35` → Order Drawer + backdrop `40` → skip link `50`. Wipe digambar di dalam canvas (render terakhir), bukan DOM, sehingga tidak menutupi header/drawer.

**Matriks transisi:**

| Dari → Ke | Teknik | Durasi |
|---|---|---|
| `/` → `/studio` | **Camera fly-through + shared element (FLIP)** — jam terpilih tetap objek yang sama: kamera terbang dari pose akhir showcase ke orbit turntable studio, jam berputar ke pose 3/4 studio; teks Showcase fade/stagger out (220ms), teks Studio stagger in setelah kamera settle | 700ms kamera + 380ms teks |
| `/studio` → `/` | Kebalikan fly-through; jam kembali ke pose hero showcase; scroll di-reset ke model terpilih di showcase (`S+0.002`) | 700ms |
| `/studio` ganti model (tab/swipe) | **Particle dissolution** mini (pakai `particles.js` yang sama) + kamera re-center | 520ms |
| `/` → `/atelier`, `/studio` → `/atelier`, `/atelier` → `/` atau `/studio` | **Shader wipe** menutupi swap world (world lama dibuang/di-deactivate di puncak wipe, world baru di-bangun/diaktifkan di balik wipe) + crawl teks baru | wipe 560ms (masuk 0→0.55, tahan 0.1, keluar 0.55→1) |
| `/` → `/studio` saat tidak ada model terpilih | fly-through ke model default (01 Origin) | 700ms |
| Rute tak dikenal | wipe yang sama ke `Lost time` view (canvas di-clear) | 560ms |

**Alur navigasi (semua kasus):**
1. Intersep klik `<a href>` internal (kecuali Ctrl/Cmd/Shift/klik tengah/target `_blank`). Abaikan klik selama transisi berjalan.
2. `out`: konten `#page-layer` aktif diberi class `.is-leaving` → teks anak stagger fade/translateY(-12px) 220ms; kunci interaksi pointer layer; freeze Lenis (`lenis.stop()`) dan simpan posisi scroll rute lama (khusus `/studio` & `/` kembali ke posisi tersimpan; `/` menyimpan model terakhir).
3. `move`: jalankan fly-through atau wipe (di bawah). Puncak/blend: update `document.title`, meta description, `history.pushState`, swap DOM view (view lama `hidden`, view baru ditampilkan), reset theme ke tema rute baru, `window.scrollTo(0,0)`/`lenis.scrollTo(0,{immediate:true})`, daftarkan ulang ScrollTrigger view baru, aktifkan world GL baru.
4. `in`: `#page-layer` baru `.is-entering` → stagger in 380ms (translateY 16px→0, opacity 0→1, `--ease-out`); fokus pindah ke `<h1 tabindex="-1">` rute baru (tanpa outline visual untuk programmatic focus); `lenis.start()`.
5. Total blokir ≤ 900ms; tombol Back/Forward browser memakai transisi yang sama; deep-link/reload langsung merender rute target tanpa transisi.

**A. Camera fly-through (persistent watch):** world Showcase dan Studio berbagi instance 5 model yang sama (`gl/models/*` + pool material per world). Saat pindah, root jam tidak dihancurkan: posisi/rotasi/skala dan pose kamera di-tween dengan `smoothstep` dari pose asal ke pose tujuan (kamera `fov 30`; jangan menembus objek, jarak ≥ 1.2 dari bounding). Selama fly, environment di-lerp (`bright/deep/night`) dan model lain di-showcase disembunyikan setelah 100ms. Teks lama sudah pergi sebelum 40% fly supaya yang terlihat hanya objek + ruang.

**B. Shader wipe (`gl/wipe.js`):** fullscreen quad (`PlaneGeometry(2,2)`, `ShaderMaterial` depthTest false) di-render terakhir oleh ortho camera setelah world. Uniform: `uProgress` (0→1), `uVariant` (0 ripple, 1 chromatic, 2 pixel dissolve), `uTime`, `uAspect`, `uAccentA`, `uAccentB`. Fragment: noise/ripple menggeser UV + chromatic split RGB di tepi + blok pixel dissolve; alpha 0→1 di luar tepi sehingga menutupi seluruh layar saat `uProgress ≈ 0.5–0.62`; warna = campuran `--field` lama → baru dengan aksen. Pilih varian bergiliran per navigasi (ripple untuk ke Atelier, pixel dissolve untuk kembali, chromatic untuk 404) agar tiap perjalanan terasa berbeda. Swap world dilakukan saat alpha ≥ 0.98. `prefers-reduced-motion`: wipe dilewati, ganti crossfade DOM 180ms + `renderer.render` langsung; fly-through diganti cut pose instan.

**C. Shared element / FLIP (opsional ringan, wajib untuk satu kasus):** saat `Reserve this piece` di Studio menekan drawer, snapshot canvas 112×112 px (data URL dari `renderer.domElement` pada frame terakhir) muncul sebagai thumbnail jam yang terbang (transform translate/scale 320ms `--ease-out`) dari posisi jam di layar ke baris item pertama di drawer; setelah selesai thumbnail asli drawer ditampilkan. Reduced motion: tanpa terbang.

**Tanpa scroll-jacking:** transisi hanya dipicu navigasi; scroll biasa tidak pernah dikunci kecuali selama ≤900ms transisi halaman. Drawer tidak mengunci scroll halaman di belakang (kecuali focus trap untuk keyboard).

## V2.17 `/studio` — The Studio (Interactive Configurator / Sandbox)

- Rute shell `/studio`; satu layar utama `100svh` (tanpa scrollytelling panjang; di desktop panel kiri/kanan, di mobile kanvas atas + panel bawah). Tema `studio` (paper/ink) dengan `--accent` mengikuti model terpilih. Meta title `The Studio — MERIDIAN`; desc `Turn any MERIDIAN through 360 degrees, change its case, dial and strap in real time, open the hotspots, then reserve it in the tray.`
- **Header konten:** kicker `THE STUDIO — 360° · MATERIALS · SPECS` · H1 `Make it yours.` · Sub `Choose a piece, turn it in your hand, and change what it is made of. Nothing here needs a form; the watch stays in view while you decide.`
- **Dunia 3D:** panggung turntable: plane lantai gelap transparan lembut (contact shadow radial gradient procedural, bukan kartu), satu ring hairline tipis di lantai opsional; jam terpilih di tengah, skala mengisi ±55% tinggi viewport; env sesuai model (`bright` Origin/Split/Veil, `deep` Depth, `night` Orbit). Kamera fixed `fov 30`, target `(0,0,0)`, distance ≈ 5.6 desktop / 6.8 mobile.
- **Rotasi 360°:** pointer drag pada kanvas (Pointer Events + `setPointerCapture`): dx → yaw bebas tanpa batas (rad), dy → pitch clamp ±0.55 rad; ada inertia (velocity decay 0.94/frame); auto-rotate idle 0.12 rad/s setelah 4 detik tanpa sentuh; berhenti saat drawer terbuka. Keyboard: wrapper kanvas `tabindex="0"` + `role="application"` `aria-label="3D watch viewer — drag or use arrow keys to rotate"`; ArrowLeft/Right yaw ±15°, ArrowUp/Down pitch ±10°. Tanpa zoom wheel (jangan hijack scroll). Di mobile area kanvas `touch-action: none` hanya pada blok kanvas; panel bawah tetap bisa di-scroll. Reduced motion: tanpa auto-rotate & inertia.
- **Pemilih model:** bar 5 tab (`01 Origin` … `05 Veil`) di atas kanvas (desktop) / di bawah kanvas (mobile, horizontal scroll, target ≥44px). Pindah model memakai particle dissolution mini 520ms (V2.5 `particles.js`, 8k titik mobile / 16k desktop) lalu model baru settle; reduced motion crossfade 200ms. Tab `aria-pressed`/`aria-current`.
- **Panel konfigurasi (Varian):** skema di `config/models.js`; setiap opsi punya `id`, `label`, `swatch` (hex), dan `apply(model, variant)` yang mengubah warna/material (procedural; tanpa rebuild berat — cukup set color/roughness/metalness/emissive/map pada material bernama). Swatch = tombol bulat 32px dengan area sentuh 44px + label teks di samping/bawah (tidak mengandalkan warna saja), `aria-pressed`. Perubahan real-time (<50ms) tanpa rebuild world. Daftar varian final:
  - **Origin** — harga dasar **$2,850** · Case: `Steel` / `Warm Gold` (+$450) · Dial: `Bone` #EDE6D6 / `Midnight` #141C1C · Strap: `Honey` #7A4E2E / `Espresso` #4A2E1E / `Ink` #1B1C1A.
  - **Depth** — **$3,400** · Bezel: `Cobalt` #16457A / `Emerald` #0E4A3C / `Graphite` #2A2E33 · Dial: `Abyss` #061A33 / `Graphite` #1C2229 · Strap: `Rubber Black` #15181B / `Steel Bracelet` (+$250, metal links prosedural).
  - **Orbit** — **$3,600** · Case: `Steel` / `Rose Gold` (+$450) · Dial: `Midnight` #10162E / `Deep Green` #10251F · Strap: `Ink` #1B1C1A / `Cognac` #6B4024.
  - **Split** — **$4,950** · Case: `Steel` / `Warm Gold` (+$450) · Dial: `Paper` (dial terang, register gelap) / `Reverse Panda` (dial gelap, register terang) · Strap: `Honey` #7A4E2E / `Ink` #1B1C1A.
  - **Veil** — **$5,800** · Case: `Steel` / `Black DLC` (+$450) · Bridges: `Rhodium` #C9CDD0 / `Warm Brass` #B08A4A · Strap: `Graphite` #2A2C2E / `Espresso` #4A2E1E.
  - Varian disimpan di `localStorage` (`meridian.studio.v1`) per model; kembali ke Studio menampilkan pilihan terakhir. Harga live = dasar + delta opsi terpilih (format `$2,850`).
- **Hotspot spesifikasi:** 4 anchor 3D per model (koordinat di `config/studio.js`), diproyeksikan ke layar tiap frame → `<button>` 44×44px dengan titik 8px + ring hairline; label mono muncul saat aktif/di-fokus; menghindari tepi & saling tumpang tindih (sembunyikan bila di belakang objek via arah normal/depth). Klik/tap = buka kartu tipis (plate `color-mix(in srgb, var(--field) 86%, transparent)` + blur, hairline) berisi judul + 1 kalimat spesifikasi; hanya satu kartu terbuka; Esc/tutup menutup. Daftar hotspot:
  - Origin: `Case` — `316L steel, 42 mm, brushed in one direction.` · `Dial` — `Grand feu enamel, fired three times.` · `Calibre M-01` — `21 jewels, 21,600 vph, 42-hour reserve.` · `Strap` — `Vegetable-tanned leather, saddle-stitched.`
  - Depth: `Bezel` — `Unidirectional ceramic insert, sixty clicks.` · `Lume` — `Super-luminous compound on indices and hands.` · `Depth gauge` — `Rated to 300 metres at nine o'clock.` · `Crown` — `Screw-down, guarded, 44 mm case.`
  - Orbit: `Aperture` — `Double opening at six o'clock.` · `Moon disc` — `Two moons on a midnight lacquer disc.` · `59-tooth cam` — `Advances once a day; carries the short-month error.` · `Star dome` — `The sky above the dial, slowly turning.`
  - Split: `Pushers` — `Start, stop and return to zero at two and four.` · `Column wheel` — `Eight columns of polished steel.` · `Sweep hand` — `One sixth of a second per beat.` · `Registers` — `Thirty minutes at three, running seconds at nine.`
  - Veil: `Bridges` — `Seven hand-filed arches, Geneva striped.` · `Balance` — `Three hertz, six beats a second, visible from the front.` · `Main plate` — `Skeletonised, 5.8 mm thin.` · `Crystal` — `Sapphire, front and back, light passes through.`
- **Tombol utama:** `Reserve this piece — $X` (menambah konfigurasi aktif ke tray, membuka Order Drawer, memicu FLIP snapshot V2.16C) + tombol sekunder `Reset to standard` (kembali ke varian default). Harga diumumkan via `aria-live="polite"` saat varian berubah.
- **Mobile (<900px):** kanvas ±52svh di atas; panel bawah `max-height: 48svh; overflow-y:auto` dengan model tabs sticky di atas panel, judul + harga, swatch horizontal wrap, tombol Reserve sticky di bawah panel; header ringkas (kicker + H1 kecil). Tidak ada teks yang menutupi jam.
- **Tanpa mouse wajib:** semua fitur dapat diakses dengan sentuh dan keyboard; tidak ada fitur yang membutuhkan hover.

## V2.18 Order Drawer (Pre-Order Slide-Over, Front-End Only)

- Komponen global `ui/drawer.js` (tersedia di ketiga rute, dipicu tombol header `Tray (n)` atau `Reserve this piece` di Studio). **Drawer transparan di atas kanvas 3D** — jam tetap terlihat; saat terbuka di desktop kamera Studio bergeser halus ke pose "vitrine corner" sehingga jam muncul di sisi kiri layar dan panel drawer di kanan tidak menutupinya (500ms smoothstep); di mobile kamera menggeser jam ke atas 42svh.
- **Bentuk:** desktop — panel kanan `width: min(440px, 38vw)`, full height, latar `color-mix(in srgb, var(--field) 86%, transparent)` + `backdrop-filter: blur(18px)` + hairline kiri; tanpa scrim gelap penuh (boleh gradient tipis dari kanan agar teks terbaca). Mobile — bottom sheet `max-height: 82svh`, sudut atas 0 (garis hairline), drag handle 44px; swipe-down pada handle menutup. Animasi buka/tutup 420ms `--ease-out` (translateX / translateY); reduced motion instan.
- **A11y:** `role="dialog" aria-modal="true" aria-labelledby="tray-title"`, focus trap, Esc menutup, fokus kembali ke pemicu, tombol tutup ≥44px, scroll di dalam panel; halaman di belakang tidak di-scroll-lock (kecuali keyboard trap).
- **Isi drawer (copy Inggris — pakai persis):**
  - Kicker `ORDER DRAWER — RESERVATION` · H2 `Your tray.` · tombol tutup `Close ×` (ikon garis SVG, bukan emoji).
  - Kosong: `Nothing on the tray yet.` + link `Open the studio →` (`/studio`, menutup drawer lalu page transition fly-through ke Studio).
  - Item: thumbnail 56×56 (snapshot kanvas data URL bila ada; fallback render prosedural CSS kecil), nama model (Archivo), chip varian mono (`WARM GOLD · BONE · HONEY`), harga baris, kontrol jumlah `− 1 +` (tombol 44px, min 1, max 3) dan `Remove` (teks mono 44px). Boleh lebih dari satu item (model/konfigurasi berbeda = baris berbeda; konfigurasi identik menambah jumlah).
  - Ringkasan: `Subtotal` + total terformat; catatan mono `SHIPPING AND TAX ARE CONFIRMED BY THE ATELIER.`
  - Tombol utama `Request reservation →`: membangun `mailto:reserve@meridian.example?subject=...&body=...` berisi daftar item, konfigurasi, dan subtotal; **tidak ada request jaringan dari situs** — hanya membuka aplikasi email pengguna saat diklik. Tombol sekunder `Copy summary`: menyalin teks ringkasan ke clipboard (fallback: tampilkan `<pre>` read-only + tombol `Select`), status `Copied.` 2 detik.
  - `Continue looking` (menutup drawer) · `Clear tray` (teks mono, mengosongkan tray tanpa konfirmasi; item bisa ditambah lagi).
  - Disclaimer wajib (mono kecil, `--fg-dim`): `MERIDIAN is a fictional house. No payment is taken and this site sends nothing; Request reservation only opens your own email app with a draft. Your tray stays in this browser.`
- **Data:** `store.js` tray `meridian.tray.v1` = `[{ modelId, variant, price, qty, thumb? }]` (thumb data URL ≤ 20 KB, boleh tidak disimpan → fallback). Badge jumlah di header `Tray (n)` = total qty; update tanpa reload. Checkout/payment/backend **tidak ada** — jangan membuat form nama/email/alamat yang datanya tidak terkirim ke mana pun.
- **FLIP:** lihat V2.16C — snapshot jam terbang dari kanvas ke thumbnail baris item.

## V2.19 Coda — "On the Wrist" (Showcase, setelah Finale; diformalkan 2026-12-25)

**Tujuan:** adegan pergelangan tangan memakai jam — potongan pergelangan abstrak (*cropped forearm silhouette*) + animasi jepretan tali (*strap wrap & clasp snap*) + shader kontras material — sebagai *payoff* setelah Finale. Fokus tetap pada detail jam; tanpa anatomi manusia realistis; tanpa membebani performa browser.

### Penempatan & struktur
- **Section terpisah di dalam rute `/`** — sibling **setelah `.story` (3200vh) dan sebelum footer**: `<section class="coda" aria-labelledby="coda-title">` berisi `.coda-stage` sticky. **Bukan bagian dari `p` 0..1** 5 model — timeline V2.4 tidak berubah.
- Tinggi `.coda { height: 380vh }` desktop / `340vh` mobile; `.coda-stage { position: sticky; top: 0; height: 100svh; overflow: clip }`; scroll native, tanpa pin ScrollTrigger. Progres lokal `c` 0..1 = `clamp((scrollY − codaTop) / (codaHeight − innerHeight), 0, 1)`; `c` satu-satunya sumber kebenaran segmen ini.
- **Transisi masuk:** setelah `p` mencapai 1.000 (Finale selesai), cue mono `On the wrist ↓` tampil di akhir Finale; saat `.coda` mulai menutupi viewport, world Showcase (group shot) di-fade keluar 240–320 ms dan world `wrist` masuk (kamera fly singkat atau crossfade — pilih yang paling mulus, tanpa cut). Kembali ke atas → world Showcase aktif lagi.
- **HUD & rail:** rail model + HUD `0X / 05` disembunyikan selama coda; ganti satu label mono kiri-atas `ON THE WRIST — 01 ORIGIN` + readout kanan `21,600 VPH · 6 BEATS / S` (aktif saat `c≥0.60`). Toggle kelas `html.is-coda` (atau `html[data-coda="1"]`).
- Footer tetap di bawah `.coda`; tidak ada tumpang tindih.

### Jam & material (model: 01 ORIGIN)
- Jam yang dipakai: **01 ORIGIN** (42 mm, 316L brushed, enamel dial, tali kulit + buckle/clasp). Pakai instance ORIGIN yang sudah ada (di-reparent selama coda aktif) bila memungkinkan — jangan membangun duplikat penuh bila bisa dihindari.
- **Pergelangan — cropped forearm bust** (`models/wrist.js`, prosedural, tanpa aset):
  - Hanya potongan **pertengahan lengan bawah → pangkal telapak tangan**; tanpa jari lengkap (pangkal telapak menyatu/minimalis — siluet, tanpa detail anatomis, tanpa warna kulit).
  - Profil elips `LatheGeometry` (sumbu lengan); kedua ujung potongan ditutup **cap datar matte** → kesan patung galeri modern.
  - **Material monokromatik matte gelap** (arang `#1B1C1A`, roughness 0.82, metalness 0.0) di atas tema Paper — kontras membuat kilau case, kaca safir, dan enamel menonjol.
  - **Rim lighting:** satu spotlight lembut di belakang siluet (rim putih/hangat) → garis cahaya tipis di sepanjang tepi pergelangan, memisahkan dari latar; key light depan lembut.
  - **Fresnel & depth fade:** custom shader (`onBeforeCompile` pada material lengan) — di ujung potongan warna lengan memudar halus ke warna field Paper (`#F1EFE9` / `--field`), menghilangkan kesan potongan kaku. Fallback tanpa shader (reduced-motion/no-GL): cap matte biasa.
- **Tali (strap wrap & clasp snap):** tali ORIGIN awalnya lurus/terbuka; pada `c 0.60–0.85` melengkung mengikuti kontur pergelangan (bend bertahap via morph target 3 state atau bend vertex per frame — tanpa library skeletal baru), lalu **clasp/buckle menutup** dengan micro-bounce (overshoot ±6% → settle, ~180 ms). Tidak boleh melayang atau menembus lengan.
- **Mekanik:** jam mekanik (bukan smartwatch) → saat clasp menutup (`c≈0.85`) jarum detik mulai berjalan (6 step/detik), balance berdenyut, readout `21,600 VPH · 6 BEATS / S` aktif.

### Timeline lokal coda (`c` 0..1) + copy (Inggris — pakai persis)

| `c` | Aksi 3D & kamera | Copy |
|---|---|---|
| 0.00–0.30 | Jam melayang sendiri, **exploded view** (case, dial, hands, movement, strap terpisah) berputar pelan; kamera 3/4 close-up | Kicker `01 ORIGIN · ON THE WRIST` · H2 `Precision, before it becomes one piece.` · Body `Case, enamel dial, calibre, strap — laid open in the air. Nothing hidden, nothing extra.` |
| 0.30–0.60 | Komponen menyatu menjadi jam utuh; **siluet pergelangan muncul perlahan** dari bawah/samping (fade + rise 30–40 px); kamera mundur sedikit | Kicker `THE TRANSITION` · H2 `Then it becomes a watch.` · Body `Parts close into a case. The strap draws open. A wrist arrives — not a hand, just the place the watch was made for.` |
| 0.60–0.85 | Tali melingkari pergelangan & **clasp snap** (micro-bounce); kamera **close-up** ke case + buckle; jarum detik mulai berjalan | Kicker `FIT` · H2 `It closes the way a good door does.` · Body `The strap bends around the wrist and the clasp meets its catch. A small pull, a soft click, and it sits where it will sit for the next fifty years.` · Readout `21,600 VPH · 6 BEATS / S` |
| 0.85–1.00 | Pergelangan **miring 15–30°** (wrist flick) + **specular sweep** menyapu kristal/bezel; kamera settle; CTA muncul di akhir | Kicker `THE WRIST` · H2 `Turn it to the light.` · Body `A slight turn of the wrist, and the crystal gives the room back as a thin bright line. This is how it is meant to be seen.` |

- **CTA (akhir coda, `c≥0.92` — menggantikan link Finale):** `Make it yours in the studio →` (`/studio`) · `Visit the bench →` (`/atelier`) · `Replay from the top ↑` (`#top`) — dua link pertama memicu page transition V2.16 (fly-through ke Studio, shader wipe ke Atelier).
- Tiap beat: satu blok teks aktif (toggle `.is-active` + `aria-hidden`), mengikuti safe-zone: desktop teks kolom kiri 1–5 (pergelangan/jam di kanan-tengah), mobile pergelangan di 50% atas + teks di bawah (scrim paper lembut bila perlu). Overlap teks × subjek **0%**, kontras teks ≥ 4.5:1 di 1024×768, 1280×800, 1440×900, 1920×1080, 375×812, 412×915, 768×1024 (pelajaran §14).
- **Kamera:** fov 30, near 0.5, far 24 (sama); pose per beat `{f, look, pos}`; potret subjek 46–52% atas; lanskap subjek kanan, teks kiri. Tema Paper sepanjang coda.
- **Lazy & performa:** world `wrist` di-lazy-import saat `.coda` mendekati viewport (±1 viewport) atau saat pertama `p > 0.95`; selama coda aktif world Showcase 5 model di-skip (`visible=false`); FPS ≥ 60 desktop / ≥ 45 mobile; DPR cap V2.11; tanpa partikel 24k di coda.
- **Reduced-motion:** tanpa motion scroll-linked — satu komposisi statis (jam terpasang, tali terkunci, tanpa explode/tilt/specular sweep); 4 blok copy tetap tampil berurutan sebagai blok biasa (bukan driven `c`), fade 200 ms.
- **Tanpa GL / fallback:** poster SVG/gradient adegan pergelangan (siluet + jam) + 4 beat copy tetap ada; tidak ada kanvas kosong.
- **Larangan:** tanpa jari lengkap/detail anatomi realistis, tanpa warna kulit, tanpa foto/aset eksternal, tanpa GLB — semua prosedural (`LatheGeometry`, `ShaderMaterial`/`onBeforeCompile`, `CanvasTexture`).

## V2.12 Fase Kerja V2 (setelah gerbang terbuka)

- **Fase A — Design System V2 + Single Shell + Router + Transisi:** token, `fonts.css` (tanpa Bodoni), `base.css` gaya Modernist Gallery, shell SPA (`index.html` + `main.js` + `router.js` History API + fallback `Lost time` + `config/site.js`), header + overlay indeks + footer bersama (di-swap router), `theme.js`, komponen bab (`data-layout`), persistent WebGL stage + `gl/router.js` + `gl/wipe.js` (shader wipe), fly-through skeleton, halaman kosong 3 rute + lost-time; screenshot 412×915 & 1440×900.
- **Fase B — Showcase: kerangka + 01 ORIGIN + rail/HUD:** view `/` (intro, 5×4 bab, finale), scroll/story/rail/intertitle skeleton, `worlds/showcase.js` dengan 01 Origin bersih; particle system infrastructure (`particles.js` + sampling) siap; tanpa transisi antar model penuh dulu.
- **Fase C — 02 DEPTH + The Turn 01→02:** dunia Depth (bezel, lume, air, gelembung, depth gauge), partikel penuh untuk transisi 01→02 + intertitle `02 — DEPTH`; verifikasi screenshots bab + transisi (p di tengah transisi).
- **Fase D — 03 ORBIT + The Turn 02→03:** moonphase aperture, star dome, 59-tooth cam, partikel transisi 02→03.
- **Fase E — 04 SPLIT + The Turn 03→04:** pusher, column wheel, chrono hands/registers, readout, partikel transisi 03→04.
- **Fase F — 05 VEIL + The Turn 04→05 + Finale + Coda On the Wrist (V2.19):** skeleton front, balance, explode, backlight, partikel transisi 04→05, group shot 5 jam, finale copy, rail scroll-to; Coda On the Wrist (section `.coda` setelah `.story`, dunia `wrist.js` + `models/wrist.js`, siluet pergelangan, strap wrap + clasp snap, rim light, Fresnel/depth fade, 4 beat `c`, CTA dipindah ke akhir coda).
- **Fase G — `/studio` + Order Drawer + Page Transitions penuh:** `config/models.js` (varian, harga, hotspot), panggung turntable + rotasi 360° (drag/inertia/keyboard), varian real-time, hotspot 3D→layar, particle mini antar model, `ui/drawer.js` + `store.js` (tray localStorage, qty, remove, clear), `Reserve this piece`, mailto summary + copy, FLIP snapshot, fly-through `/`↔`/studio`, shader wipe ke `/atelier` & lost-time; screenshot Studio desktop/mobile, drawer terbuka, semua varian model.
- **Fase H — `/atelier` + epilogue Fifty Years On:** dunia bench, wireframe, billet→case, enamel firing, assembly, regulation readout, strap; epilogue aging 2026→2076 (kulit, kristal, baja, enamel), ghost year, 5 sub-bab; copy §V2.7–V2.8; screenshot tiap bab + epilogue.
- **Fase I — Polish, A11y, Performa, Build, Dokumentasi:** semua item V2.11, hapus sisa v1 yang tak terpakai (Bodoni, komponen lama, `atelier/index.html`, `fifty-years/index.html`), `npm run build` sukses (postbuild `dist/404.html`), uji deep-link `/studio` & `/atelier` + reload, `PROGRESS.md`, `README`, lisensi, lalu lapor server port 3000 untuk audit V2.

Setiap fase: perbarui `PROGRESS.md`; jangan lanjut fase berikutnya sebelum screenshot verifikasi fase sebelumnya bersih di mobile (dan desktop bila memungkinkan). Karena total fase besar, Hermes boleh melapor bertahap (A–C, D–F, G, H–I) agar Director mengaudit di tiap gerbang.

## V2.13 DoD V2

- [ ] Single-shell SPA: `/`, `/studio`, `/atelier` deep-link & reload berfungsi; rute tak dikenal menampilkan Lost time; `dist/` memuat `index.html` + `404.html` salinan shell; nol URL eksternal; nol error console.
- [ ] Satu WebGL context persisten; page transition: fly-through `/`↔`/studio` (kamera + jam yang sama), shader wipe ke/dari `/atelier` & lost-time, Back/Forward bertransisi, fokus pindah ke H1, title/desc update, reduced-motion cut/fade.
- [ ] Redesign Modernist Gallery penuh: token & tema §V2.2, Archivo expanded + IBM Plex Mono, tanpa Bodoni, header/index/footer, layout bab variatif.
- [ ] Showcase: 5 model dalam satu halaman, timeline §V2.4 akurat, semua copy Inggris persis §V2.4, rail bisa digeser/diklik (snap + scrub transisi), HUD/readout akurat.
- [ ] Particle dissolution di 4 transisi: point cloud precompute (24k/10k), shader noise + morph + glow, solid fade sinkron, intertitle, tanpa pop; reduced-motion crossfade.
- [ ] Tiap model punya dunia & mekanik khas sesuai §V2.6 (Depth bezel-lume-air-gauge; Orbit aperture-kubah-59 cam; Split pusher-column wheel-chrono; Veil skeleton-balance-explode) dan tampil utuh tanpa tertimpa teks di 412×915 & 1440×900.
- [ ] Finale: 5 jam sejajar + copy + cue `On the wrist ↓`; footer bersih tanpa tumpang tindih.
- [ ] Coda On the Wrist (V2.19): section terpisah setelah Finale sebelum footer (380vh/340vh); pergelangan abstrak monokromatik (tanpa jari/kulit), tali melingkar + clasp snap (micro-bounce), tilt 15–30° + specular sweep, rim light, Fresnel/depth fade; 4 beat copy Inggris persis V2.19; CTA di akhir coda; overlap 0% & kontras ≥4.5:1 di 7 viewport; reduced-motion statis; lazy world.
- [ ] `/studio`: 5 model bisa dipilih (dissolution mini), rotasi 360° drag + inertia + keyboard, semua grup varian §V2.17 berfungsi real-time sesuai daftar, harga update, 4 hotspot per model bisa dibuka, `Reserve this piece` menambah tray + membuka drawer, persisten localStorage, target sentuh ≥44px, mobile kanvas atas/panel bawah tanpa tumpang tindih.
- [ ] Order Drawer: slide-over transparan di atas kanvas (jam tetap terlihat & kamera bergeser), item + qty + remove + clear, subtotal, `Request reservation` mailto draft, `Copy summary`, disclaimer fiktif, focus trap/Esc, FLIP snapshot, badge Tray (n).
- [ ] `/atelier`: 6 bab + micro-interactions + epilogue Fifty Years On (`e` timeline, aging 2026→2076, ghost year, copy §V2.7–V2.8) lengkap 3D + readout.
- [ ] Lost time view + a11y (semua poin V2.11, termasuk drawer & studio), reduced-motion, performa (60/45 FPS, DPR cap, lazy world), komersial (§1A + README/lisensi/font, hosting SPA) lengkap.
- [ ] `PROGRESS.md` diperbarui tiap fase; screenshot verifikasi tiap rute/bab/transisi/drawer dilaporkan.

## V2.14 Larangan V2

- Semua larangan §7 tetap berlaku: tanpa GLB/GLTF/HDRI/gambar/foto/audio/video/aset stok, tanpa library baru di luar `three` (+ addon resmi), `gsap`, `lenis`, tanpa audio/backend/analytics/cookie/payment gateway, tanpa scroll-jacking/pin ScrollTrigger, tanpa preloader palsu, `cursor:none`, emoji ikon, gradient ungu, SaaS cards, lorem ipsum, nama/desain merek jam asli.
- **Revisi aturan input (V2.16–V2.18):** interaksi opsional di `/studio` (drag, swatch, hotspot) dan Order Drawer **diizinkan** karena diminta user; larangan yang tetap: tidak ada form/input wajib untuk menikmati situs, tidak ada field data pribadi yang tidak terkirim, tidak ada request jaringan dari fitur reserve/copy (hanya `mailto:` saat diklik), tidak ada payment/checkout palsu yang berpura-pura memproses pesanan. Narasi Showcase & Atelier tetap nol input (scroll saja).
- Jangan memakai kembali desain gelap Bodoni v1 di halaman V2 (kecuali warna dunia 3D yang memang diminta per model).
- Jangan membuat 5 halaman produk terpisah — 5 model wajib dalam **satu** Showcase `/`; `/studio` adalah configurator bersama untuk kelima model, bukan halaman produk per model. Jangan membuat rute `/fifty-years` terpisah (sudah menjadi epilogue `/atelier`).
- Jangan memulai V2 sebelum gerbang V2.0 terbuka.

## V2.15 Langkah Terakhir (Wajib)

Setelah Fase I selesai & build sukses: nyalakan dev server di latar belakang (`nohup npm run dev -- --host 0.0.0.0 --port 3000 > /data/data/com.termux/files/usr/tmp/opencode/meridian-dev.log 2>&1 &`), verifikasi dengan `curl -I -s` untuk `/`, `/studio`, `/atelier`, `/tidak-ada` (harus 200 shell → Lost time view di klien), perbarui `PROGRESS.md`, dan laporkan URL + PID ke user untuk audit V2 oleh Director via FlipsiBridge.

---

# §10 AUDIT DIRECTOR #2 — HASIL & REVISI (2026-12-24)

**Verdict: BELUM LULUS.** Sisa 2 P0 + 1 P2. V2 tetap **BELUM** boleh dimulai sampai §10 selesai dan audit #3 LULUS.

**Yang sudah LULUS (pertahankan):**
- P0-1 dial bersih — tidak ada artefak hatch radial di semua frame (hero, case, dial, hands, crown, strap, final).
- P0-2 HUD reserve mobile rapi (chip kanan-atas, bar 72px, label satu baris, tanpa balok amber).
- P0-3 komposisi mobile membaik: subjek utuh, teks di bawah, header terbaca, strap terlihat di bab 06.
- P1-1 minute track tidak lagi terpotong; P1-2 `LICENSE-TEMPLATE.md`, `THIRD_PARTY_LICENSES.md`, `package.json`, `vite.config.js` (port 3000/4173) lengkap; P1-3 `.foot-base .top` & `.again` sudah 44px; 404 tetap bersih; build & 404 OK.

## P0-A — Footer handoff masih bocor (chapter final tetap tampil di atas footer)
**Bukti (412×915, scroll maksimum):** di dasar halaman, footer sudah mengisi ~60% bawah layar, tetapi chapter final masih terlihat di atasnya: potongan H2 `…it for forty-two hours.` terpotong di belakang header, `Watch it again ↑`, dan tali jam masih mengintip di atas garis footer.
**Akar masalah:** spesifisitas CSS. `html.js .chapter.is-active` (0,3,1) di `story.css:43` mengalahkan `html.is-ended .chapter` (0,2,1) di `base.css:231`; selain itu canvas/stage tidak ikut disembunyikan saat footer masuk.
**Fix wajib:**
1. Aturan handoff dengan spesifisitas cukup tinggi, mis.:
   `html.js.is-ended .chapter, html.js.is-ended .chapter.is-active, html.js.is-ended .hud, html.js.is-ended .scrim { opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; }`
2. Fade canvas/stage saat `is-ended`: `.stage { transition: opacity 420ms var(--ease-out); } html.js.is-ended .stage { opacity: 0; }` (jangan `display:none` agar tidak memicu resize WebGL). Footer sudah solid `z-index` di atas canvas.
3. Header: saat `is-ended` boleh tetap ada, tapi pastikan tidak ada teks chapter di belakangnya; beri latar solid/gradient field pada header bila perlu.
4. **Verifikasi:** screenshot pada scroll maksimum di 412×915 → di atas garis footer hanya field gelap polos (tanpa H2, tanpa `Watch it again`, tanpa HUD, tanpa potongan jam); footer (`Meridian 01`, tagline, colophon, `Back to top ↑`) bersih dan terbaca. Cek juga pada reduced-motion.

## P0-B — Calibre M-01 belum meyakinkan (mata utama produk)
**Bukti (bab 05, a2-07/a2-08):** movement masih gelap & berlumpur (plate cokelat/hijau tua sulit dibaca), cincin caseback + kaca transparan raksasa mengambang menutupi movement, gear train/barrel/bridge/ruby tidak terbaca jelas, dan kicker `05 — CALIBRE M-01 · 214 PARTS` menimpa lug/strap bawah. Secara visual belum "wow" dan belum meyakinkan sebagai mesin jam.
**Fix wajib:**
1. **Material & cahaya:** plate rhodium/perak terang (mis. `#B9BDC0`–`#C6CACD`, perlage kontras sedang) atau gilt hangat; gear train kuningan terang `#D2A85A`–`#DCB56A`; bridge Geneva stripes dengan kontras garis jelas (bukan emas blob); ruby `#B2333B` jenuh + setting emas; screw baja. Tambah key light khusus movement (Directional/Point intensity di-drive rentang bab 05) + rim hangat dari belakang-kanan agar tepi gear & bridge menyala; hindari plate terlalu gelap.
2. **Buang penghalang:** saat `explode > 0.05`, sembunyikan/mundurkan jauh cincin caseback & `cbGlass` (atau pindahkan ke `z` lebih negatif) sehingga pandangan ke movement bebas; jangan ada ring mengambang di depan gear.
3. **Eksplosi lebih terbaca & frontal:** perlebar jarak lapisan sepanjang -Z (mis. caseback −0.95, plate −0.35, gear train 0.0…+0.15, bridges +0.45, balance +0.6, case depan +0.95); gear train ≥6 roda saling bertaut dengan gigi jelas, barrel + spiral, balance 3 Hz, 21 ruby, 14 sekrup tersebar. Kamera bab 05 lebih frontal (kurangi sudut miring) dan cukup dekat sehingga movement mengisi ~55–65% lebar layar desktop, ~70–80% lebar mobile; hindari siluet gelap di belakang.
4. **Bebas tabrakan teks:** pose bab 05 (semua sub-range: masuk, explode, kembali) harus berakhir ≥16px di atas kicker pada 412×915; kurangi `r`/turunkan `lift` pose calibre atau geser kamera. Readout `POWER RESERVE 42H · JEWELS 21 · FREQUENCY 21,600 VPH · PARTS 214` tetap.
5. **Verifikasi:** screenshot penuh 412×915 pada p ≈ 0.50, 0.58, 0.64, 0.70 → gear, barrel, balance, ruby, bridge, sekrup terbaca; tidak ada ring menutupi; teks tidak menimpa subjek; plate tidak lagi cokelat gelap. Ulangi juga cek desktop (resize/AR 16:9 via preview software minimal).

## P2-C — Tabrakan kecil HUD/kicker dengan subjek (bab 04 Crown)
**Bukti (a2-05):** chip `POWER RESERVE 25H` menimpa lug atas jam yang membesar; kicker `04 — THE CROWN · 42-HOUR POWER RESERVE` menyentuh lug/strap bawah.
**Fix:** beri jarak aman ≥12px: kecilkan sedikit pose bab 04 (atau geser subjek turun) sehingga tepi atas subjek di bawah chip dan tepi bawah di atas kicker; pastikan sama untuk bab 03 (hands) dan bab 06 (strap) yang memakai subjek besar.

## Urutan & Kriteria Lulus Audit #3
1. Kerjakan P0-A, P0-B, P2-C.
2. `node test/smoke.mjs` + `npm run build` (pastikan `dist/` terbarui; dev server hot reload).
3. Verifikasi nyata via FlipsiBridge/screenshot perangkat: 412×915 p ≈ 0, 0.14, 0.22, 0.30, 0.42, 0.50, 0.58, 0.64, 0.70, 0.80, 0.86, 0.94, 1.0 + **scroll maksimum footer** + `404.html`; cek juga tidak ada error console.
4. Perbarui `PROGRESS.md` (ringkasan + bukti), lalu lapor ke user agar Director menjalankan audit #3.

**Definisi lulus audit #3:** di scroll maksimum tidak ada satu pun teks/HUD/jam yang tampil di atas area footer; movement Calibre terang, tajam, terbaca (gear, barrel, balance, ruby, bridge) tanpa cincin penghalang dan tanpa tabrakan teks; bab 03/04/06 punya jarak aman HUD/kicker; build sukses; 404 & §1A tetap lengkap. Setelah LULUS, gerbang V2.0 dibuka dan Hermes mulai BAGIAN V2 Fase A.

---

# §11 AUDIT DIRECTOR #3 — HASIL & REVISI (2026-12-24)

**Verdict: BELUM LULUS** — 1 P0 sisa (Calibre M-01) + 1 catatan kecil. V2 tetap **BELUM** boleh dimulai.

**Catatan lingkungan:** saat audit, dev server `:3000` sempat mati (`ERR_CONNECTION_REFUSED` di Chrome) — Director menyalakan ulang (`nohup npm run dev -- --host 0.0.0.0 --port 3000 …`, pid 21911). Pastikan server tetap hidup sampai audit berikutnya.

**Yang sudah LULUS (pertahankan):**
- **P0-A footer handoff: LULUS.** Pada scroll maksimum (412×915, a3-12/a3-13) di atas garis footer hanya field gelap polos — tidak ada H2, `Watch it again ↑`, HUD, atau potongan jam; footer (`Meridian 01`, tagline, colophon, `Back to top ↑`) bersih. Aturan `html.js.is-ended .chapter.is-active` + fade `.stage` bekerja.
- **P2-C jarak aman HUD: LULUS.** Bab 03/04/06: subjek mulai 18–131 px di bawah chip `POWER RESERVE`, dan berakhir 80–309 px di atas kicker. Tidak ada tabrakan.
- Dial bersih, HUD mobile, komposisi umum, 404, build & §1A tetap baik.

## P0-B (lanjutan) — Calibre M-01 masih belum meyakinkan
Perbaikan terang/plate sudah terasa, tapi close-up (a3-07 p≈0.58, a3-08 p≈0.64, a3-06 p≈0.52) masih menunjukkan masalah berikut:

1. **Barrel jadi bulatan hitam terbesar.** Drum `CylinderGeometry(0.27,…)` open-ended + `side: DoubleSide` memperlihatkan dinding dalam yang tidak kena cahaya → tampak sebagai piringan arang gelap yang menutupi gear 36 gigi di posisi yang sama (`0.34, 0.2`). Mainspring spiral tidak terlihat. **Fix:** barrel harus terbaca sebagai *drum kuningan bergigi*: (a) beri tutup atas kuningan solid (disc) dengan spiral mainspring di atasnya (radius 0.19–0.21, 8–10 lilitan, tube 0.008, warna baja-biru atau kuningan terang) sehingga terbaca sebagai pegas utama; (b) pindahkan/ hapus gear 36 gigi yang bertumpuk di titik yang sama — barrel cukup punya gigi di rim (pakai `makeGear` atau drum dengan gerigi); (c) warna drum kuningan terang `#D9AF66`, roughness 0.25, envMapIntensity 1.3; jangan biarkan dinding dalam tak bercahaya mendominasi.
2. **Jewel terlalu banyak, besar, dan bertumpuk.** Ruby `r 0.028` + chaton `0.036` × 21 buah, 3 di tiap bridge + 6 pivot + 2 ekstra → di dekat pusat gerombolan 4–6 cakram merah saling menumpuk (baca: confetti merah). **Fix:** kecilkan (ruby `r 0.018`, chaton `0.024`), warna ruby lebih dalam `#8E1F2A` (bukan salmon), tempatkan hanya di pivot nyata: 5 pivot gear train + balance + 2 pallet + 2 escape = ±10 terlihat; sisanya boleh tersembunyi di bawah bridge. Tidak boleh ada dua jewel berjarak < 0.10 unit; jangan taruh 3 jewel berjajar di atas bridge.
3. **Bridge berupa blob emas menutupi seluruh gear train.** 4 bridge `len 0.62/0.5/0.62/0.34`, `wid 0.3/0.26/0.22/0.18`, warna gilt + peta geneva gelap → tampak sebagai bidang kuning-cokelat besar dengan garis diagonal. **Fix:** jadikan 2 bridge ramping melengkung (wid ≤ 0.14–0.16) + 1 balance cock + 1 small train bridge; warna rhodium terang `#D3D7DA` (atau gilt sangat pucat `#E3C896`) dengan geneva hanya di roughnessMap (bukan albedo gelap), beri chamfer/bevel tipis (`bevelEnabled:true, bevelSize:0.006, bevelThickness:0.006`) agar tepi menangkap cahaya; naikkan bridge 0.04–0.05 di atas gear supaya ada bayangan pemisah dan gear terlihat di bawah/sekitar.
4. **Gear train belum terbaca sebagai rangkaian.** Hanya 2 roda kuningan yang jelas; roda lain tertutup barrel/bridge. **Fix:** susun 5 roda yang saling bertaut dengan jarak pusat ≈ (r1+r2)·0.95: barrel (r 0.24, gigi di rim), center (0.22), third (0.17), fourth (0.13), escape (0.09) + ratchet steel (0.20) + click. Warna kuningan lebih terang `#E0B872`, roughness 0.22; kedalaman gigi 0.05–0.06·r; z bertingkat 0.012 dengan celah ≥ 0.02 antar roda; pastikan tiap roda terlihat minimal 60% lingkarnya di puncak explode.
5. **Plate belum perlage.** Plate sekarang putih datar dengan garis vertikal (brushed). **Fix:** ganti `perlage` jadi tekstur *circular graining* prosedural (baris-baris lingkaran kecil bertumpuk, radial gradient tiap lingkaran, kontras sedang) di albedo+roughnessMap, warna `#BFC4C7`, roughness 0.4, envMapIntensity 1.4. Tambah 3 lubang sekrup countersunk + 1 chaton emas di tengah agar plate terasa "mesin".
6. **Framing explode meleset.** Pada p≈0.64 (a3-08) balance wheel keluar ke kanan hingga menyentuh tepi frame, dan seluruh rakitan bergeser ke kanan-atas. **Fix:** nolkan offset lateral bridge (`i*0.03` → 0), kurangi offset balance (`z −1.15` → `−0.70`), batasi semua bagian explode dalam silinder radius ≤ 1.05; kalibrasi kamera bab 05 agar seluruh rakitan (dari barrel kiri sampai balance kanan) berada dalam 70% lebar layar mobile dan tidak menyentuh tepi; ulangi cek p ≈ 0.50, 0.52, 0.56, 0.60, 0.64, 0.68.
7. **Terapkan juga pada tampilan caseback tertutup (p≈0.50–0.54, a3-06):** movement di dalam ring harus langsung terbaca sebagai kaliber (barrel kuningan + spiral, roda bergigi, bridge ramping, ruby kecil) — bukan blob emas di atas piringan putih dengan bulatan hitam.

## P2-D — Jarak aman bab 06 (strap) sedikit mepet
Pada a3-10 (p≈0.86) puncak tali hanya 18 px di bawah tepi bawah chip `POWER RESERVE`. **Fix:** beri ≥ 28 px (turunkan sedikit pose bab 06 atau kecilkan `r`/naikkan `lift`).

## Urutan & Kriteria Lulus Audit #4
1. Kerjakan P0-B (poin 1–7) + P2-D.
2. `node test/smoke.mjs` + `npm run build` (dist terbarui), **pastikan dev server tetap hidup**.
3. Verifikasi nyata via screenshot perangkat 412×915 pada p ≈ 0 (hero), 0.30 (hands), 0.44 (crown), 0.50, 0.52, 0.56, 0.60, 0.64, 0.68 (calibre), 0.80 (strap awal), 0.86, 0.94, 1.0 + scroll maksimum + 404. Lampirkan screenshot close-up calibre (crop) di laporan.
4. Perbarui `PROGRESS.md`, lalu lapor untuk audit #4.

**Definisi lulus audit #4:** pada semua frame bab 05, kaliber terbaca sebagai mesin jam nyata — barrel kuningan dengan spiral terlihat, ≥4 roda gigi saling bertaut terbaca, bridge ramping bertepi cahaya tidak menutupi seluruh train, ruby kecil di pivot (tanpa gerombolan merah), plate ber-perlage, tidak ada elemen gelap dominan, seluruh rakitan utuh di dalam frame; bab 06 punya jarak ≥28 px dari chip; build sukses; tidak ada regresi P0-A/P2-C. Setelah LULUS → gerbang V2.0 dibuka.

---

# §12 AUDIT DIRECTOR #4 — HASIL & REVISI (2026-12-24)

**Verdict: BELUM LULUS** — 1 P0 regresi baru (dial/case pudar) + 2 sisa P0-B (mini watch & ratchet slab) + 1 P2 opsional. V2 tetap **BELUM** boleh dimulai.

**Catatan lingkungan:** dev server `:3000` hidup (pid 26991, `curl /` 200, `/404.html` 200). Screenshot audit #4 diambil dari `localhost:3000/?a4` pukul 20:48–20:49 (Chrome Android 412×915 CSS / 1220×2712 px) → `/data/data/com.termux/files/usr/tmp/opencode/audit/a4-*.jpg`. Pastikan server tetap hidup sampai audit #5.

## Yang sudah LULUS (pertahankan — jangan diregresikan)
- **P0-A footer handoff: LULUS.** a4-12/13/14: di atas garis footer hanya field gelap polos; footer (`Meridian 01`, tagline, colophon, `Back to top ↑`) utuh.
- **P2-C / P2-D jarak aman HUD: LULUS.** a4-10 puncak tali y≈802–840 px (gap 45–83 px dari tepi bawah chip 757 px); a4-05/09/11 gap ≥ 56 px; tidak ada tabrakan chip/kicker dengan subjek.
- **P0-B poin 1–6 sebagian besar LULUS:** barrel kini drum kuningan + mainspring biru terbaca (a4-07/08 zoom); plate ber-perlage (lingkaran tumpang tindih terbaca di a4-06/07/08); bridge ramping rhodium ber-bevel, 2–4 batang, tidak menutupi train (a4-07); ruby kecil & jarang (tanpa gerombolan merah); ≥4 roda gigi terbaca (a4-08: 3 kuningan + balance + ratchet); explode tetap di dalam frame (a4-07/08; subjek 50–53% lebar layar, pusat x ≈ 206–220 px).

## P0-A (BARU — regresi §11) — Dial, jarum, indeks, dan case pudar / putih susu
**Bukti terukur** (rata-rata RGB area dial, 412×915):

| frame | audit #3 | audit #4 |
|---|---|---|
| hero (a3-00 / a4-00) | (128, 120, 99) | (150, 148, 138) |
| dial bab 02 (a3-03 / a4-03) | (141, 131, 109) | (179, 177, 168) |
| steel flank case (a3-00 / a4-00) | (111, 108, 98) | (136, 136, 130) |

- Kehangatan (R−B) turun 29 → 12; luma dial naik +30–38.
- **Konsekuensi:** di bab 03 (a4-04) dan bab 02 (a4-02/03) jarum jam/menit dan indeks baja polished terbaca abu-abu pucat di atas dial putih — kontras hilang, padahal bab 03 justru tentang jarum. Print `MERIDIAN / MÉCANIQUE · 42H` memudar; case flank kehilangan karakter brushed (a4-00/01/02/05).
- **Akar masalah (kode):**
  1. `src/gl/env.js` baris 43: `card(0xfff4e6, 3.6, 9, 6, [2.4, -1.4, 5.2])` — kartu 9×6 intensity 3.6 di **z > 0 (depan jam)**. Kristal (`sapphire`: `envMapIntensity 1.8`, `clearcoat 1`, `roughness 0.02`) dan enamel (`clearcoat 1`, `clearcoatRoughness 0.05`) adalah bidang datar menghadap +Z → keduanya memantulkan hampir seluruh kartu itu sebagai selubung putih susu di seluruh muka dial. Jarum/indeks baja (`steelPolished`, `envMapIntensity 1.4`) memantulkan kartu yang sama → pucat.
  2. Alasan penambahan kartu itu ("flat mirror facing the calibre camera reflects +Z") salah arah: cermin ber-normal −Z memantulkan hemisfer **−Z** (arah belakang kamera kalibre), yang sudah dilayani kartu `[1.6, -3.4, -4.4]`. Jadi kartu +Z tidak berguna untuk kalibre dan merusak dial.
- **Fix (wajib):**
  1. `src/gl/env.js`: **hapus** `card(0xfff4e6, 3.6, 9, 6, [2.4, -1.4, 5.2])` — atau pindahkan ke belakang kamera kalibre (`z ≈ −5.4`) dengan intensity ≤ 3.0. Hemisfer +Z hanya boleh berisi 3 kartu asli: key hangat kiri-atas `[-4,4,3]`, strip dingin kanan `[5,1,-2]`, strip overhead `[0,6,0]`. Kartu kalibre ber-z < 0 (`[1.5,2.6,-4.6]`, `[5.2,1.4,-3.4]`, `[1.6,-3.4,-4.4]`, dan 2 hot card `[-2.4,-2.6,-3.8]`, `[3.2,-1.8,-3.2]`) tetap.
  2. `src/gl/materials.js`: `sapphire.envMapIntensity 1.8 → 1.1`, `sapphire.clearcoatRoughness 0.02 → 0.06` (opacity tetap 0.08–0.10, `depthWrite:false`); `enamel.clearcoat 1 → 0.6`, `enamel.clearcoatRoughness 0.05 → 0.14`; `dialPrint.opacity 0.85 → 0.92`; `steelPolished.envMapIntensity 1.4 → 1.15`.
  3. Jangan mengubah `key/rim/hemi` (2.0 / 0.9 / 0.22), `toneMappingExposure 1.05`, atau warna `enamel 0xede6d6` — sumber masalah murni env + clearcoat.
- **Kriteria lulus (terukur, bandingkan baseline a3):**
  - hero p=0: rata-rata dial R−B ≥ 20, luma 110–150;
  - bab 03 p≈0.30: piksel tergelap di dalam lingkaran dial ≤ 40 (jarum & indeks terbaca gelap), rata-rata luma dial ≤ 165;
  - case flank ≥ 15 poin luma lebih gelap dari dial.
  - Perbaikan kalibre §11 tidak boleh mundur (barrel kuningan + spiral biru, perlage, bridge bevel, ruby kecil).

## P0-B (sisa) — dua artefak di bab 05
1. **Miniatur "toy watch" melayang di samping kalibre (a4-07, p≈0.60).** `src/gl/watch.js`: `caseG/dialG/handsG.scale.setScalar(1 - explode)`. Pada p≈0.60 explode ≈ 0.80 → cs = 0.20, sehingga jam depan mengecil jadi jam mini 20% dan tetap terlihat di kanan plate (bbox x 780–894, y 1009–1199 px di a4-07) — terbaca sebagai objek asing di samping kalibre.
   **Fix:** sembunyikan case/dial/hands lebih awal: `const cs = 1 - smoothstep(0, 0.45, explode); caseG.visible = dialG.visible = handsG.visible = cs > 0.01;` → pada explode ≥ 0.45 (p ≳ 0.555) tidak ada sisa jam depan; saat explode turun < 0.45 (p ≈ 0.73) jam kembali utuh. Pastikan `crystal` (anak `caseG`) dan `casebackG` ikut aturan ini.
2. **Ratchet wheel terbaca sebagai slab abu-abu datar / hantu (a4-06 p≈0.51, a4-08 p≈0.69).** Gear `ratchet` (r 0.20, 32 gigi, `steelBrushed`) di `(0.6, -0.1, -0.115)`: saat caseback tertutup ia menutupi kuadran kiri-bawah plate sebagai bidang abu-abu polos tanpa gigi terbaca (a4-06 zoom: ±0.4 unit); saat meledak ia nyaris hilang ke plate putih, hanya menyisakan lingkaran titik-titik (a4-08 zoom-left).
   **Fix:** jadikan ratchet *roda bergigi dengan jendela jari-jari*: `makeGear(24, 0.17, 0.01, 0.016, 0.11)` + 4 spoke bar `BoxGeometry(0.30, 0.03, 0.012)` menyilang di tengah, material `gilt` (atau `steelPolished` `roughness 0.18`) agar beda ≥ 20 luma dari plate; z turun ke −0.13, geser ke `(0.56, -0.08)`; `click` tetap di dekatnya. Ratchet harus terbaca sebagai roda, bukan slab.

## P2-E (opsional, kerjakan bila murah)
- Perlage sekarang ~0.10 unit per lingkaran → di zoom terbaca seperti sisik. Kecilkan `step` 26 → 18 (R 18) agar terbaca sebagai *circular graining* halus; jangan hilangkan polanya (sudah lulus).
- Di a4-08 roda `third` dan `fourth` tampak bertumpuk ±40% di proyeksi. Geser `fourth` 0.02–0.03 ke kiri-bawah agar tiap roda terbaca ≥ 60% kelilingnya (kriteria §11 poin 4).

## Urutan & Kriteria Lulus Audit #5
1. Kerjakan **P0-A** (env + material) lebih dulu, lalu **P0-B** (1–2), lalu P2-E.
2. `node test/smoke.mjs` + `npm run build`; **dev server tetap hidup** (restart hanya bila mati; laporkan PID).
3. Verifikasi perangkat 412×915: p ≈ 0 (hero), 0.21 (dial), 0.30 (hands), 0.44 (crown), 0.50, 0.52, 0.56, 0.60, 0.64, 0.68 (calibre), 0.80, 0.86, 0.94, scroll maksimum + 404. Lampirkan crop 1:1 hero/dial & calibre. Sertakan angka rata-rata RGB dial + luma minimum di dalam dial (kriteria P0-A) dan bukti tidak ada mini-watch pada p 0.56–0.64.
4. Perbarui `PROGRESS.md`, lalu lapor untuk audit #5.

**Definisi lulus audit #5:** dial kembali bone hangat (angka P0-A terpenuhi, jarum & print kontras), tidak ada miniatur jam di bab 05, ratchet terbaca sebagai roda bergigi, perbaikan §11 tetap utuh, P0-A/P2-C/P2-D tanpa regresi, build sukses, server hidup. Setelah LULUS → gerbang V2.0 dibuka.

---

# §13 AUDIT DIRECTOR #5 — HASIL (2026-12-24) — **LULUS** + GERBANG V2 DIBUKA

**Verdict v1: LULUS.** Seluruh kriteria §12 terpenuhi; tidak ada regresi P0-A / P2-C / P2-D. **Gerbang V2.0 DIBUKA** — Hermes boleh mulai BAGIAN V2 Fase A sekarang, dengan satu item P1-A yang dikerjakan

> **DIPERBARUI 2026-12-25:** audit #6 (§14) menemukan bug desktop lanskap; revisi §14 dikerjakan Hermes dan **audit #7 LULUS** → **gerbang V2 DIBUKA**. **Keputusan user 2026-12-25: revisi ruang lingkup V2 DIBATALKAN** — BAGIAN V2 yang berlaku adalah versi **v2.0 — FIVE WAYS TO KEEP TIME (5 model)** apa adanya di dokumen ini. Lihat "GERBANG V2" dan §15.

**Lingkungan:** dev server hidup (pid 26991, `curl /` 200, `/404.html` 200). Audit #5 diambil dari `localhost:3000/?a5..?a5h` (Chrome Android 412×915 CSS / 1220×2712 px) → `audit/a5c-*.jpg` (batch bersih utama), `a5h-*.jpg` (sweep penuh), `a5-404.jpg`, zoom `zoom-a5c-*`, `zoom-a5h-*`, sheet `a5sheet-1..3`.

## Bukti LULUS (angka terukur, 412×915)

| Metrik | a3 (baseline) | a4 (gagal) | **a5 (sekarang)** | Target §12 |
|---|---|---|---|---|
| Dial hero rata-rata RGB | (128,120,99) | (150,148,138) | **(133,125,104)** | — |
| Dial hero R−B | 29 | 12 | **29** | ≥ 20 ✔ |
| Dial hero luma | 116 | 145 | **121** | 110–150 ✔ |
| Dial bab 03 luma | 135 | 177 | **139** | ≤ 165 ✔ |
| Piksel tergelap dalam dial (bab 03) | 4 | 15 | **6** | ≤ 40 ✔ |
| Case flank luma (box 700,930→735,1010) | 106 | 136 | **111** (Δ10 vs dial, sama dgn baseline a3) | ≥ baseline ✔ |
| Dial bab 02 R−B / luma | 26 / 126 | 12 / 175 | **27 / 126** | pulih ✔ |

- **P0-A LULUS.** Kartu env +Z sudah hilang; dial kembali bone hangat, jarum & indeks terbaca gelap-putih kontras (a5c-04 bab 03, a5c-03 bab 02, a5c-00 hero), `MERIDIAN / MÉCANIQUE · 42H` terbaca, kristal jernih, case flank kembali berkarakter brushed. Perbaikan kalibre §11 tetap utuh (a5c-06/07/08, a5h-06/07/08): barrel kuningan + mainspring biru, plate perlage, bridge ramping rhodium bevel, ruby kecil jarang.
- **P0-B1 LULUS.** Tidak ada mini-watch di p≈0.60 (a5c-07, a5h-07) maupun p≈0.69 (a5c-08, a5h-08); di p≈0.50 (a5c-06, a5h-06) jam masih utuh. `caseG/dialG/handsG` hilang mulai explode 0.25 dan kembali utuh di p≈0.74+.
- **P0-B2 LULUS.** Ratchet kini roda bergigi berspokes kuningan (a5h-07/08 zoom) — bukan slab; click menempel di gigi; tidak ada elemen gelap dominan.
- **P2-E selesai.** Perlage step 18 terbaca sebagai circular graining halus (zoom a5h-08), roda `fourth` tidak lagi bertumpuk dengan `third`; ≥4 roda gigi terbaca.
- **Tanpa regresi:** P0-A footer handoff bersih (a5c-11, a5h-12: field gelap polos di atas garis footer, footer utuh); bab 06 gap strap 50–62 px dari chip (a5h-09/10, a5c-09); 404 utuh (a5-404); tidak ada tabrakan HUD/kicker; subjek tidak menyentuh tepi.
- Build `dist/` terbarui 22:42 (`director-DaThgwCF.js`, `main-CHmewFQO.js`, `index.html`, `404.html`).

## P1-A (BARU — wajib dikerjakan di V2 Fase A, bukan blocker v1)
**Kehilangan konteks WebGL tidak ditangani → kanvas bisa macet gelap.**
- **Bukti:** dev log 22:53:56 mencatat 14× `THREE.WebGLProgram: Shader Error … VALIDATE_STATUS false` (BackgroundCubeMaterial, MeshBasicMaterial, PMREMSphericalGaussianBlur, PMREMGGXConvolution, PMREMGGXIntegration, MeshStandardMaterial, MeshPhysicalMaterial) dan batch screenshot `a5b-00..07` seluruhnya ter-render material hitam (dial gelap, indeks redup) sementara HUD/teks normal. Batch berikutnya (`a5c`) normal kembali tanpa perubahan kode.
- **Penyebab:** konteks WebGL di-lost oleh Chrome (Director membuka ±10 tab sekaligus saat audit → batas konteks perangkat), dan `src/gl/stage.js` tidak punya handler `webglcontextlost`/`webglcontextrestored`. Tanpa `preventDefault()` konteks tidak pernah dipulihkan → halaman tetap gelap sampai reload.
- **Fix (di V2 Fase A, karena V2 memakai satu kanvas persisten untuk seluruh SPA):**
  1. `canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); /* pause ticker, set flag lost */ })` dan `canvas.addEventListener('webglcontextrestored', () => { /* rebuild PMREM env + re-render, resume */ })`; three akan mengompilasi ulang program otomatis setelah restore.
  2. Selama `lost`, hentikan loop render dan tampilkan poster blueprint (sudah ada) tanpa flicker; jangan pernah biarkan kanvas hitam kosong.
  3. Pastikan hanya ada **satu** `WebGLRenderer` untuk seluruh masa hidup SPA (tidak membuat renderer baru per rute).
- **Catatan tambahan (cek di Fase A):** pada sesi dengan banyak tab, frame WebGL pertama baru muncul ~6–8 s setelah navigasi (2 screenshot pertama hitam). Uji ulang di browser bersih (1 tab): bila > 2,5 s, tahan poster blueprint sampai frame pertama selesai dirender (bukan preloader palsu — poster yang sudah ada tetap tampil). Jangan tambah indikator loading baru.

## GERBANG V2 — DIBUKA (audit #7 LULUS, 2026-12-25) — rencana berlaku: BAGIAN V2 v2.0 (5 model)

> **KEPUTUSAN USER (2026-12-25):** revisi ruang lingkup V2 (3 model · 3 tema · 2000vh · plate objek · shader dissolve · Lenis desktop-only · adaptive DPR · `?p=` dev-only · boot ORIGIN-only · gate Fase B · wrist study) **DIBATALKAN**. Rencana yang berlaku = **BAGIAN V2 v2.0 "MERIDIAN — Five Ways to Keep Time"** apa adanya di dokumen ini. Pekerjaan V2 Fase A→B (3 model) yang barusan dikerjakan Hermes **dihapus dan diulang** — lihat "PERINTAH RESET V2" di §15.

**Urutan wajib sekarang:**
1. **Hermes: RESET V2** — hapus pekerjaan V2 3-model dan kembalikan repo ke keadaan **v1 LULUS audit #7** (daftar file di §15). Dev server `:3000` tetap hidup (restart bila mati, laporkan PID baru).
2. **Hermes: mulai ulang V2 Fase A → I** mengikuti BAGIAN V2 v2.0 (5 model) apa adanya + syarat di bawah. Lapor bertahap: A–C, D–F, G, H–I (V2.12).

Syarat yang tetap berlaku saat V2 dimulai:
1. Sertakan **P1-A** di Fase A: persistent canvas (satu `WebGLRenderer`), handler `webglcontextlost/restored`, poster saat lost, rebuild PMREM saat restored.
1b. Terapkan pelajaran §14 ke grid `left`/`right`/`bottom`/`corner` V2.4: objek dan teks selalu punya zona masing-masing — overlap 0% dan kontras ≥4.5:1 di 1024/1280/1440/1920, bukan hanya potret. Selesaikan juga **P2-G** (pusat h2 final lanskap +35–40 px) saat menyentuh layout final.
2. Ikuti BAGIAN V2 v2.0 apa adanya: Modernist Gallery (paper `#F1EFE9`, ink `#0D0E0C`, signal orange `#FF4A1C`), drop Bodoni, Archivo expanded + IBM Plex Mono, SPA single-shell, 5 model (01 ORIGIN, 02 DEPTH, 03 ORBIT, 04 SPLIT, 05 VEIL) × 4 bab, Showcase `3200vh` / `2900vh`, `/atelier` `880vh` / `820vh`, 9 tema, particle dissolution 24k/10k (`particles.js`), `/studio` configurator 5 model, Order Drawer, `/atelier` + epilogue Fifty Years On, `Lost time` 404, + **Coda On the Wrist (V2.19)** di Showcase (setelah Finale, sebelum footer).
3. Jangan regresi pelajaran v1: dial harus selalu terbaca (jangan taruh light card di hemisfer depan), tidak ada mini-watch saat explode, jangan `opacity:0` statis, tanpa aset eksternal, tanpa backend/audio.
4. Dev server tetap hidup di `:3000` (restart hanya bila mati, laporkan PID baru).
5. Setelah Fase A–C selesai: `node test/smoke.mjs` + `npm run build`, verifikasi 412×915 + 1440×900 (screenshot tiap bab + transisi), perbarui `PROGRESS.md`, lapor untuk audit V2 #1.

---

# §14 AUDIT DIRECTOR #6 — PLAYWRIGHT + WEBGL (2026-12-25) — **BELUM LULUS** (v1 desktop)

> Audit ini dijalankan dengan **Playwright MCP → Browserless Cloud (SwiftShader WebGL)** lewat tunnel `cloudflared` (`https://types-news-layer-wider.trycloudflare.com` → `localhost:3000`). Berbeda dari audit #1–#5 (FlipsiBridge, hanya 412×915), di sini WebGL benar-benar hidup (`has-gl`, poster off) sehingga **frame 3D desktop bisa dinilai untuk pertama kalinya**. Screenshot: `/data/data/com.termux/files/usr/tmp/opencode/audit/a7/` (`1440-p*.jpg`, `*-watchonly-p*.jpg`, `768-*`, `412-*`, `375-*`, `final-*.jpg`, `cl3-*.jpg`, `ctxloss-*.jpg`).

**Verdict v1: BELUM LULUS.** Tidak ada regresi P0-A/P2-C/P2-D di potret (375/412/768 bersih 0% tumpang tindih), tetapi **desktop lanskap (1024/1280/1440/1920) rusak**: jam menimpa blok teks di hampir semua bab dan kontras teks jatuh di bawah WCAG. Ditambah 1 bug CSS (bab final tidak center) dan konfirmasi P1-A.

> **KEPUTUSAN USER (2026-12-25): revisi §14 dikerjakan DI v1 SEKARANG, baru V2.** Semua temuan di bawah (P1-A, P1-B, P1-C, P2-F) adalah **pekerjaan Hermes saat ini**, bukan ditunda ke V2. V2 baru dimulai setelah audit #7 (verifikasi revisi ini) LULUS — lihat "GERBANG V2" di atas.

## LULUS di audit ini (pertahankan)
- **Potret bersih total:** 375×812, 412×915, 768×1024 — pada 10 titik `p` (0.03…0.95), tumpang tindih bbox jam × blok teks = **0%** di semua bab; subjek di pita atas, teks di bawah. Path potret `place()` (`aspect < 1.05`) bekerja.
- **Nol overflow horizontal** di 4 viewport × 13 titik scroll (`scrollWidth === innerWidth`), 0 elemen keluar batas.
- **Touch target** semua ≥44 px: skip 180×44, wordmark 147×44, `Watch it again ↑` 129×44, `Back to top ↑` 105×44.
- **Network:** 33 request, semua 200, **0 URL eksternal** (hanya same-origin). **Console: 0 error, 0 pageerror** di 4 viewport saat WebGL hidup.
- **404** (`/404.html`): title `A minute off — MERIDIAN 01`, h1 `A minute off.`, tanpa overflow di 375/768/1440, link 44 px.
- **A11y tree:** skip link → banner (wordmark link + `CALIBRE M-01 · 21,600 VPH`) → main (1 h1) → contentinfo; `lang="en"`; 1 h1.
- **Footer handoff:** `is-ended` → `.poster`/`.hud`/`.chapter` `opacity:0` + `visibility:hidden`; footer bersih.
- **Reduced-motion:** Lenis off, tanpa kelas `lenis`.
- **P0-A tetap utuh di desktop:** dial hero 1440 = RGB (170,156,127), 88.8% piksel terang — enamel bone hangat, bukan putih susu.
- **HUD berjalan:** 10:09:00 → 10:10:36 pada sweep; reserve muncul p≥0.355; rail aktif sesuai bab.

## P1-B (BARU — BLOCKER desktop) — Jam menimpa blok teks di lanskap; kontras teks gagal WCAG
**Bukti terukur (1440×900, bbox jam dari kanvas watch-only vs rect teks dari DOM):**

| p | Bab | Tumpang tindih (% luas rect teks) |
|---|---|---|
| 0.03 | intro | H1 **50%**, sub **45%** |
| 0.12 | case | H2 **60%**, body **49%** |
| 0.21 | dial | kicker **79%**, H2 **91%**, body **88%** |
| 0.31 | hands | kicker **100%**, H2 **100%**, body **100%** |
| 0.42 | crown | kicker **100%**, H2 **100%**, body **100%** |
| 0.55 | movement | H2 **36%**, body **11%** |
| 0.64 | movement (explode) | kicker **60%**, H2 **82%**, body **77%**, datastrip **80%** |
| 0.80 | strap | kicker **43%**, H2 **64%**, body **42%** |
| 0.95 | final | H2 **65%** |

Ukuran sama di viewport lain: **1024×768** (intro H1 74%, dial 100%, hands 100%, movement H2 64%, final H2 75%), **1280×800** (intro H1 55%, dial 92%, hands 100%, crown 100%, strap 68%, final 69%), **1920×1080** (intro H1 16%, dial H2 66%, hands H2 93%, final H2 40%). Di 1440 bbox jam mencapai lebar 1158 px (dial) dan 1342 px (hands) — hampir seluruh viewport.

**Kontras (WCAG 2.1, diukur dari piksel hasil render pada rect teks):**
- 1440 p=0.31 hands: H2 **3.91:1** (gagal AA 4.5), body 4.26:1, kicker **1.05:1** (tak terbaca).
- 1440 p=0.42 crown: H2 **4.27:1**, kicker **1.13:1**.
- 1440 p=0.64 explode: H2 **3.82:1**, kicker 4.22:1.
- 1440 p=0.21 dial: H2 4.85:1 (marginal — enamel terang di belakang heading).
- Latar `bone` di atas piksel jam terang tanpa scrim: 1.0–1.5:1 di semua bab (jam memang terang).

**Tabrakan HUD di desktop (1440):** `hud-time` (x 1319–1392, y 74–95) tertimpa jam **75%** di dial, **100%** di hands, **53%** di explode; `hud-rail` (x 28–128) tertimpa **54%** di hands, **100%** di crown; `hud-reserve` (x 1285–1392, y 427–473) tertimpa **68%** di explode.

**Akar masalah:** `place()` di `src/gl/keyframes.js` hanya me-reframe untuk potret (`aspect < 1.05`). Untuk lanskap ia memakai `POSES` mentah yang menaruh subjek di tengah layar (`look` ≈ 0), sementara di desktop `.chapter` memakai kolom kiri (`padding-left: clamp(132px, 11.5vw, 168px)` + `.chapter > * { max-width: 34rem }` → teks x 166–710 di 1440). Jam di tengah (x≈720) dengan radius proyeksi 300–670 px menimpa kolom teks di kiri. Pose makro dial (0.21) dan hands (0.30) paling parah karena `f: 0.84–0.86` membuat subjek selebar viewport.

**Fix (wajib, kerjakan bersama V2 Fase B — Showcase; jangan mulai V2 tanpa ini masuk rencana):**
1. **Safe-zone lanskap di `place()`** (`src/gl/keyframes.js`): untuk `aspect >= 1.05`, jangan pakai pose mentah. Tambah tabel offset lanskap per pose (cermin dari `l`/`lx` potret): `{ fL, lxL }` sehingga subjek diproyeksikan ke **kanan kolom teks**: target pusat subjek x ≈ 0.70·W, lebar maksimum ≈ 0.48·W (yaitu bbox kiri ≥ 0.46·W = 662 px di 1440, di atas tepi kanan teks 710 px → aman). Rumus: setelah `d` dihitung dari `fL`, set `look.x -= (targetNdcX) * d * TAN * aspect` (geser look ke kiri agar subjek tampak bergeser ke kanan), lalu clamp agar subjek tidak terpotong tepi kanan.
2. **Pose makro dial (0.21) & hands (0.30) di lanskap:** `f: 0.84–0.86` mustahil muat di 48% lebar. Turunkan ke `fL: 0.46–0.50` (kamera mundur ×1.7–1.9) atau ubah komposisi: dial utuh di kanan, teks kiri bawah; untuk hands pakai close-up yang mengisi kanan 52% dengan crop di tengah (jarum + sub-dial tetap di dalam bingkai kanan).
3. **Hero (0.03) & final (0.95):** hero — jam di kanan (pusat x ≈ 0.68·W), H1 kiri; final (setelah P1-C diperbaiki jadi center) — letakkan blok final di **bawah-tengah** atau jam di belakang dengan scrim radial kuat; jangan biarkan H2 di atas enamel terang.
4. **HUD desktop:** setelah kamera bergeser ke kanan, `hud-time` (kanan-atas) dan `hud-reserve` (kanan-tengah) masih bisa bertemu jam. Beri **plate ink tipis** di belakang HUD desktop (seperti chip mobile: `background: rgba(7,11,9,.55); border: 1px solid var(--line); padding: 6px 10px`) atau pindahkan `hud-reserve` ke kolom kiri bawah. Rail kiri tidak akan bertabrakan lagi setelah subjek pindah ke kanan.
5. **Scrim kiri desktop:** tambah gradien horizontal `linear-gradient(to right, rgba(7,11,9,.86) 0%, rgba(7,11,9,.5) 34%, transparent 52%)` di `@media (min-width: 900px)` sebagai pengaman kontras bila pose bergeser.
6. **Kriteria lulus (harus diukur, bukan dikira):** untuk setiap `p` (0.03, 0.12, 0.21, 0.31, 0.42, 0.55, 0.64, 0.80, 0.95) di 1024×768, 1280×800, 1440×900, 1920×1080: (a) tumpang tindih bbox jam × rect teks = **0%**; (b) kontras WCAG semua elemen teks **≥ 4.5:1** (heading besar ≥ 3:1); (c) jam tidak terpotong tepi kanan/atas/bawah (bbox dalam viewport dengan margin ≥ 16 px); (d) HUD tidak tertimpa jam (0%).

## P1-C (BARU) — `.chapter--final` tidak center (kalah spesifisitas)
- `.chapter--final { justify-content:center; align-items:center; text-align:center }` (spesifisitas 0,1,0) kalah oleh `html.js .chapter { justify-content:flex-end; align-items:flex-start }` (0,2,1). Terukur: `alignItems: "flow-start"`, `justifyContent: "flow-end"`; `textAlign: "center"` bertahan hanya karena tak ada aturan tandingan.
- Akibat: di 1440 h2 box 166–902 → pusat 534 vs pusat viewport 720; di 412 kicker 25–181, h2 25–387 → blok final rata kiri, padahal §3.3/§4.1 menetapkan final = center.
- **Fix:** tambahkan `html.js .chapter--final { justify-content: center; align-items: center; }` (dan `html.js .chapter--final > * { max-width: 46rem; }`) di `src/styles/story.css`, atau bungkus aturan center dengan `:is()` yang menyamai spesifisitas. Verifikasi: pusat h2 == `innerWidth/2` (±2 px) di 412, 768, 1440.
- **Catatan untuk P1-B:** setelah final benar-benar center, aturan safe-zone lanskap harus memperlakukan final sebagai blok tengah (bukan kiri) — letakkan jam lebih tinggi/belakang + scrim radial, atau pindahkan blok final ke bawah-tengah.

## P1-A — DIKONFIRMASI DENGAN ANGKA (wajib di V2 Fase A)
- `grep -rn 'webglcontextlost\|webglcontextrestored' src/` → **nol handler**.
- Reproduksi di Playwright (`WEBGL_lose_context`): sebelum lose — dial 1440 = (170,156,127), 88.8% piksel terang. Setelah `loseContext()` — dial (26,36,31), 0% terang; kelas tetap `has-gl`, `.poster` tetap `display:none` → pengguna melihat panggung kosong gelap, teks saja. Setelah `restoreContext()` — three log `Context Restored`, geometri kembali, **tetapi pencahayaan mati**: dial (135,115,82) vs (170,156,127), 3.0% piksel terang (env PMREM tidak dibangun ulang).
- **Fix (sesuai §13 P1-A, ditambah):** `webglcontextlost` → `e.preventDefault()`, hentikan ticker, tambah kelas `has-lost` yang memunculkan `.poster` (override `html.has-gl .poster{display:none}`) + `aria-busy`; `webglcontextrestored` → bangun ulang PMREM env (`env.js`), render target, kompilasi ulang, hapus `has-lost`, lanjut. Jika restore tidak datang dalam ~2 dtk, biarkan poster. Satu `WebGLRenderer` persisten untuk seluruh SPA.

## P2-F (BARU, murah) — Preload font salah URL → 2× unduh (136 kB terbuang) + warning console
- `index.html` baris 12–13: `href="/fonts/BodoniModa%5Bopsz,wght%5D.woff2"` dan `Archivo%5Bwdth,wght%5D.woff2` (kurung di-percent-encode), sedangkan `src/styles/fonts.css` memakai `url('/fonts/BodoniModa[opsz,wght].woff2')` (kurung mentah) → dianggap URL berbeda.
- Bukti: 7 request `.woff2` untuk 6 berkas (BodoniModa & Archivo masing-masing 2×) + 2 warning `preloaded … but not used within a few seconds`.
- **Fix:** samakan persis — ubah preload di `index.html` menjadi `/fonts/BodoniModa[opsz,wght].woff2` dan `/fonts/Archivo[wdth,wght].woff2` (cek dev + `dist/`), atau hapus preload (font-display: swap sudah cukup).

## PERINTAH KERJA — REVISI §14 (v1, dikerjakan Hermes SEKARANG, sebelum V2)
Kerjakan **keempatnya sekaligus** di v1 (`~/meridian/`), lalu build + verifikasi + lapor untuk audit #7. Jangan mulai BAGIAN V2 sebelum audit #7 LULUS.

**Urutan yang disarankan (paling aman):**
1. **P2-F (2 menit):** samakan URL preload font dengan `fonts.css` (`/fonts/BodoniModa[opsz,wght].woff2` + `/fonts/Archivo[wdth,wght].woff2`), atau hapus kedua `<link rel="preload">` di `index.html`. Verifikasi: hanya **6** request `.woff2`, 0 warning `preloaded … but not used`.
2. **P1-C (2 menit):** `html.js .chapter--final { justify-content: center; align-items: center; }` + `html.js .chapter--final > * { max-width: 46rem; }` di `src/styles/story.css`. Verifikasi: pusat h2 == `innerWidth/2` (±2 px) di 412, 768, 1440.
3. **P1-A (Fase A versi v1):** di `src/gl/stage.js` (atau tempat renderer dibuat): `canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); /* stop ticker, add html.has-lost */ })`, `webglcontextrestored` → bangun ulang PMREM env (`env.js`) + material/tekstur + `renderer.compile`, hapus `has-lost`, lanjut. CSS: `html.has-lost .poster { display: block !important }` (kalahkan `html.has-gl .poster { display:none }`) dan samakan `html.has-lost` memperlakukan seperti tanpa-GL (poster blueprint + label-nya). Uji: `loseContext()` → poster muncul; `restoreContext()` → dial kembali ke RGB (170,156,127) ±5, bukan (135,115,82).
4. **P1-B (paling besar — alokasikan waktu):** safe-zone lanskap di `src/gl/keyframes.js` + `src/styles/story.css`:
   - `place()`: untuk `aspect >= 1.05`, tambah offset lanskap per pose (`fL`, `lxL`) → subjek di **kanan** kolom teks: pusat subjek x ≈ 0.70·W, lebar ≤ 0.48·W (bbox kiri ≥ 0.46·W = 662 px di 1440; teks berakhir di 710 px → aman). Geser `look.x` ke kiri sebesar `targetNdcX * d * TAN * aspect`, clamp agar tidak terpotong tepi kanan.
   - Pose makro dial (0.21) & hands (0.30): `f` 0.84–0.86 mustahil muat 48% lebar → `fL` 0.46–0.50 (mundur ×1.7–1.9) atau crop di kanan 52% dengan jarum + sub-dial tetap dalam bingkai.
   - Hero (0.03): jam di kanan (pusat ≈ 0.68·W), H1 kiri. Final (0.95, sekarang benar-benar center setelah P1-C): jam di belakang/atas + scrim radial kuat, atau blok final di bawah-tengah — H2 tidak boleh di atas enamel terang.
   - HUD desktop: plate ink tipis di belakang `hud-time` & `hud-reserve` (`background: rgba(7,11,9,.55); border:1px solid var(--line); padding:6px 10px`) atau pindahkan `hud-reserve` ke kiri-bawah.
   - Scrim kiri desktop (`@media (min-width: 900px)`): `linear-gradient(to right, rgba(7,11,9,.86) 0%, rgba(7,11,9,.5) 34%, transparent 52%)`.
   - **Jangan regresi potret:** path `aspect < 1.05` yang sekarang bersih 0% tidak boleh berubah perilakunya; hero & final tetap utuh.

**Kriteria lulus (ukur, jangan kira) — untuk SEMUA `p` ∈ {0.03, 0.12, 0.21, 0.31, 0.42, 0.55, 0.64, 0.80, 0.95} di 1024×768, 1280×800, 1440×900, 1920×1080 DAN 375×812, 412×915, 768×1024:**
- (a) tumpang tindih bbox jam × rect teks = **0%** (toleransi ≤2% hanya untuk tepi anti-alias);
- (b) kontras WCAG semua teks **≥ 4.5:1** (heading besar ≥ 3:1);
- (c) jam tidak terpotong tepi (bbox dalam viewport, margin ≥ 16 px);
- (d) HUD (`hud-time`, `hud-reserve`, `hud-rail`) tidak tertimpa jam (0%);
- (e) `scrollWidth === innerWidth` di semua viewport; 0 console error/pageerror; 0 request eksternal.
- **Bukti yang dilampirkan saat lapor:** screenshot tiap bab di 1440×900 + 1 potret (412×915), angka overlap & kontras per bab, hasil uji context-loss (before/lost/restored + RGB dial), jumlah request `.woff2` (harus 6).
- Skrip pengukuran sudah ada: `/data/data/com.termux/files/usr/tmp/opencode/pw/{overlap,lines,d,ctxloss3}.mjs` (butuh tunnel hidup — lihat "Catatan lingkungan" di bawah; minta Director kalau URL tunnel berubah).

**Setelah revisi §14 LULUS (audit #7):** baru Hermes mulai BAGIAN V2 Fase A → I. Pelajaran §14 (objek & teks punya zona masing-masing, overlap 0% + kontras ≥4.5:1 di 1024/1280/1440/1920) wajib diterapkan ke grid `left`/`right`/`bottom`/`corner` V2.4.

## Catatan lingkungan (untuk audit berikutnya)
- Playwright MCP kini lewat Browserless Cloud (`~/.playwright-mcp-wrap.sh` → `--cdp-endpoint`), WebGL SwiftShader aktif (`ANGLE … SwiftShader Device (Subzero)`). `browser_take_screenshot` PNG timeout 5 dtk; **pakai `type: "jpeg"`** atau `Page.captureScreenshot` via CDP. `page.setViewportSize` di-reset Browserless ke 800×600 → pakai `Emulation.setDeviceMetricsOverride` (skrip `d.mjs`).
- Tunnel `trycloudflare` berganti tiap restart `cloudflared`; kalau URL mati: `nohup cloudflared tunnel --url http://localhost:3000 --http-host-header localhost:3000 > cf-tunnel.log 2>&1 &`.

---

# §15 AUDIT DIRECTOR #7 (v1) — HASIL: **LULUS** + PEMBATALAN REVISI RUANG LINGKUP V2 (keputusan user, 2026-12-25)

**Verdict revisi §14 di v1: LULUS.** Seluruh empat item §14 (P1-B, P1-C, P1-A, P2-F) terverifikasi independen oleh Director; tidak ada regresi potret/404/a11y. **Gerbang V2 DIBUKA.**

**Rencana yang berlaku: BAGIAN V2 v2.0 — "MERIDIAN — Five Ways to Keep Time" (5 model) + V2.19 Coda On the Wrist (diformalkan atas permintaan user 2026-12-25).** Revisi ruang lingkup V2 yang sempat ditulis di §15 (3 model · 3 tema · 2000vh · plate objek · shader dissolve · Lenis desktop-only · adaptive DPR · `?p=` dev-only · boot ORIGIN-only · gate Fase B · wrist study) **DIBATALKAN oleh user (2026-12-25)**. Pekerjaan V2 Fase A→B yang dikerjakan Hermes di bawah revisi itu **dihapus dan diulang** (lihat "PEMBATALAN REVISI + PERINTAH RESET V2" di bawah). BAGIAN V2 di dokumen ini sudah dikembalikan ke teks v2.0.

**Lingkungan audit:** Playwright MCP → Browserless Cloud (SwiftShader, `has-gl`, poster off) lewat tunnel `https://types-news-layer-wider.trycloudflare.com` → `localhost:3000`. 7 viewport: 1024×768, 1280×800, 1440×900, 1920×1080, 375×812, 412×915, 768×1024; 9 titik `p` per viewport (0.03, 0.12, 0.21, 0.31, 0.42, 0.55, 0.64, 0.80, 0.95). Bukti: `/data/data/com.termux/files/usr/tmp/opencode/audit/a9/` (`<vp>.json`, `<vp>-p*.jpg`, `<vp>-wo-p*.jpg`, `cl-*.jpg`, `cl-1-lost2.jpg`, `cl-2-restored2.jpg`). Harness: `pw/aud7.mjs`, `pw/aud7b.mjs`, `pw/aud7c.mjs`.

## Bukti LULUS (diukur Director, bukan angka Hermes)

| Viewport | Overlap jam×teks (9 titik `p`) | Tabrakan HUD | cx jam (bab 1–9) | Margin tepi min | `scrollWidth` | console error |
|---|---|---|---|---|---|---|
| 1024×768 | 0% (9/9) | 0 | 0.761–0.788 (final 0.527) | 34 px | 1024 | 0 |
| 1280×800 | 0% (9/9) | 0 | 0.758–0.778 | 40 px | 1280 | 0 |
| 1440×900 | 0% (9/9) | 0 | 0.739–0.745 (final 0.500) | 36 px (p 0.64) | 1440 | 0 |
| 1920×1080 | 0% (9/9) | 0 | 0.677–0.693 | 36 px | 1920 | 0 |
| 412×915 | 0% (9/9) | 0 | 0.432–0.534 | 62 px | 412 | 0 |
| 375×812 | 0% (9/9) | 0 | 0.435–0.533 | 59 px | 375 | 0 |
| 768×1024 | 0% (9/9) | 0 | 0.460–0.521 | 200 px | 768 | 0 |

- **P1-B LULUS.** Desktop lanskap: jam pindah ke kanan (cx 0.68–0.79), lebar 0.15–0.47·W, bbox kiri ≥ 0.46·W; semua blok teks 0% tertimpa di 1024/1280/1440/1920 dan potret tidak berubah (0%). **Kontras** (bone di atas p95 latar watch-only) minimum global **12.41:1** di 7 viewport (semua ≥ 7.0:1) — tidak ada kegagalan WCAG. HUD pindah ke kiri: `hud-time` [48,74,121,95], `hud-reserve` [48,104,280,141], rail kiri-bawah; 0 tabrakan dengan jam/teks. Screenshot tiap bab 1440 (`1440-p0_03…p0_95.jpg`) & potret (`412-p0_95.jpg`, `768-p0_21.jpg`) diperiksa visual: dial & case utuh, teks bersih, tidak ada potongan.
- **P1-C LULUS sebagian, residual P2-G** (bukan blocker, lihat di bawah). `html.js .chapter--final { align-items: center }` menang spesifisitas; potret 412 & 768: pusat h2 = `innerWidth/2` **0.0 px**.
- **P1-A LULUS.** `loseContext()` → kelas `js lenis has-gl has-lost`, `.poster` `display: grid`, panggung 3D berhenti; screenshot `cl-1-lost2.jpg` memperlihatkan poster blueprint + copy tetap terbaca, tidak ada kanvas hitam kosong. `restoreContext()` → kelas kembali `js lenis has-gl`, poster `none`. Dial crop (960,360)–(1170,560) 1440×900: sebelum **(151,139,113) / 59.1% terang** → sesudah restore **(152,140,114) / 60.2%** → +3 dtk **(152,140,114) / 60.1%** (stabil, setara baseline; bukan 135,115,82). 0 console error; tiga log three (Context Lost/Restored) informasional.
- **P2-F LULUS.** 31 request total, semua 200, **0 URL eksternal**; **5 `.woff2` unik** (BodoniModa, Archivo, IBMPlexMono-400, BodoniModa-Italic, IBMPlexMono-500), tanpa duplikat; **0 warning preload**; 4 warning console hanya GL driver `ReadPixels` akibat proses screenshot. (Face ke-6 `Archivo-Italic` memang tidak dipakai halaman — tidak dimuat = benar.)
- **Tanpa regresi:** 404 (`A minute off.`, title `A minute off — MERIDIAN 01`, link 44 px, tanpa overflow di 1440), a11y (skip link, banner, 1 h1, `lang=en`), footer handoff, reduced-motion; 1440 run MCP: 0 error console.
- **Build Hermes:** `node test/smoke.mjs` ok; `npm run build` sukses (`main` 144.52 kB, `director` 605.22 kB, 6 woff2 + 3 OFL, tanpa URL eksternal).

## P2-G (residual kecil, kerjakan saat menyentuh layout final Showcase V2 — bukan blocker) — blok final lanskap meleset +35–40 px dari tengah
- **Bukti (pusat h2 final − `innerWidth/2`):** 1024×768 → 547.0 (**+35.0 px**, +3.42%); 1280×800 → 675.0 (**+35.0**, +2.73%); 1440×900 → 760.0 (**+40.0**, +2.78%); 1920×1080 → 996.0 (**+36.0**, +1.88%). Potret 412/768 → 0.0 px. Eyeball `1440-p0_95.jpg`: blok terlihat di tengah, tapi secara matematis tidak center.
- **Sebab:** `@media (min-width:900px) .chapter { padding-left: clamp(132px,11.5vw,168px); padding-right: 5.4rem }` → content box bergeser ke kanan; `align-items:center` hanya memusatkan di dalam content box yang tidak simetris.
- **Fix (1 aturan):** di `src/styles/story.css` tambah `@media (min-width:900px){ html.js .chapter--final{ padding-left:0; padding-right:0 } }` (atau `margin-inline:auto` pada blok). Verifikasi: pusat h2 final == `innerWidth/2` ±2 px di 1024/1280/1440/1920.

---

## PEMBATALAN REVISI RUANG LINGKUP V2 + PERINTAH RESET V2 (Hermes, kerjakan SEKARANG)

**Keputusan user (2026-12-25):** rencana dikembalikan ke rencana **sebelum** diubah (BAGIAN V2 v2.0 — 5 model); revisi ruang lingkup dibatalkan; **Hermes menghapus dan mengulang pekerjaan V2 Fase A→B yang barusan** (versi 3 model).

1. **Rencana berlaku = BAGIAN V2 v2.0** (5 model: 01 ORIGIN, 02 DEPTH, 03 ORBIT, 04 SPLIT, 05 VEIL × 4 bab; Showcase `.story` 3200vh / 2900vh; Atelier 880vh / 820vh; 9 tema; particle dissolution 24k/10k; Lenis di semua perangkat; tanpa plate objek; tanpa shader dissolve; tanpa adaptive DPR; tanpa `?p=` dev hook; tanpa wrist study; tanpa gate antara Fase B/C/D). Teks BAGIAN V2 di dokumen ini sudah kembali ke v2.0 — jangan mengacu lagi ke revisi 3 model (dibatalkan).
2. **Hapus pekerjaan V2 3-model (Fase A→B):** kembalikan `~/meridian/` ke keadaan **v1 yang LULUS audit #7** (sebelum V2 dimulai). File yang dibuat/ditimpa selama V2 Fase A→B (mtime 04:47–05:44 hari ini): `index.html`, `vite.config.js`, `src/main.js`, `src/router.js`, `src/views.js`, `src/ui/header.js`, `src/ui/footer.js`, `src/ui/indexOverlay.js`, `src/core/theme.js`, `src/core/scroll.js`, `src/config/showcase.js`, `src/config/site.js`, `src/gl/stage.js`, `src/gl/env.js`, `src/gl/keyframes.js`, `src/gl/watch.js`, `src/gl/wipe.js`, `src/gl/dissolve.js`, `src/gl/plate.js`, `src/gl/router.js`, `src/gl/worlds/showcase.js`, `src/gl/models/origin.js`, `src/story/chapters.js`, `src/styles/base.css`, `src/styles/fonts.css`, `src/styles/showcase.css`, `src/styles/views.css`, `dist/`, `public/fonts/` (sekarang tinggal 4 woff2 — v1 memuat 6: BodoniModa + BodoniModa-Italic + OFL-nya kembali), serta artefak/dokumen V2 lain (`README.md` bila berubah). File khusus V2 (tidak ada di v1) dihapus; sisanya dikembalikan ke isi v1 LULUS audit #7 memakai riwayat/backup Hermes sendiri. Jangan menyisakan campuran v1/v2 (tidak boleh ada sisa string/layout 3 model, `object-plate`, `2000vh`, "Three Ways", dsb.).
3. **Verifikasi v1 pulih:** `npm run build` exit 0 + `node test/smoke.mjs` ok; 404 utuh; 0 console error; `dist/` tanpa URL eksternal; dev server `:3000` hidup (restart bila perlu, laporkan PID). Perbarui `PROGRESS.md` ("V2 3-model dihapus, v1 pulih").
4. **Mulai ulang BAGIAN V2 v2.0 dari Fase A** mengikuti teks BAGIAN V2 (5 model) apa adanya — termasuk **V2.19 Coda On the Wrist** (dikerjakan bersama Fase F) + pelajaran §10–§14 yang tetap berlaku (P1-A handler context-loss, P2-G saat menyentuh layout final, overlap 0% & kontras ≥4.5:1 di 1024/1280

---

# §16 AUDIT V2 #1 — SHOWCASE (Fase A–B, 5 model) — **GAGAL** (2026-12-25)

**Verdict:** Showcase 5 model belum lulus. Ada **4 blocker P1** + 2 P2 yang wajib dibereskan **sebelum** lanjut ke Coda/Fase G. Setelah revisi, Hermes lapor ulang → Director audit ulang (audit V2 #2). **Jangan lanjut Fase F (Coda) / G / H sebelum bersih.**

**Lingkungan audit:** Playwright MCP → Browserless Cloud via tunnel `https://types-news-layer-wider.trycloudflare.com` → `localhost:3000` (server dev + tunnel hidup). 7 viewport (375×812, 412×915, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080). Pengukuran overlap & kontras = analisis piksel offline atas screenshot *watch-only* (teks/header/HUD/rail disembunyikan) di `opencode/audit/v3/ov/`. Kontras = rasio WCAG vs latar aktual di bounding-box teks. Ambang lulus: overlap 0% (≥0.5% gagal) & minC ≥ 4.5:1.

## Yang sudah LULUS (pertahankan — jangan diregresikan)

- **0 console error** & **0 request eksternal** di semua viewport; **3 font self-host unik** (Archivo, Archivo-Italic, IBMPlexMono-400/500) — sesuai V2 (Bodoni sudah benar dibuang).
- **Zero horizontal overflow** (`scrollWidth == innerWidth`) di 7 viewport; SPA shell benar (showcase/studio/atelier/lost).
- Aktifasi bab **tepat 1 per waktu** di 26 titik `p`; HUD num/nama/readout benar per model & bab (mis. `ro=DEPTH 149.9 M`, `ro=BEZEL 060°`); rail aktif mengikuti model; rail & HUD tersembunyi saat intro/finale.
- Intertitle **is-on dengan nama benar** di 4 transisi (DEPTH/ORBIT/SPLIT/VEIL); tema field benar per bab.
- Boot GL lazy: `has-gl` muncul ≤3 s di 375 (SwiftShader), poster tidak pernah aktif di 7 viewport.
- Tidak ada teks terpotong oleh `overflow` (setelah pengecualian glyph overhang italic), tidak ada teks keluar layar (kecuali split-2, lihat P2-B).

## P1-A — FINALE: line-up jam menutupi blok teks 72–79% di SEMUA desktop lanskap (+ kubah Orbit/bintang tersisa)

- **Bukti (overlap piksel watch×`.ch-text` finale):** 1024×768 → **71.3%** minC 3.94 · 1280×800 → **79.3%** minC 3.88 · 1440×900 → **77.8%** minC 3.92 · 1920×1080 → **78.0%** minC **1.36**. Potret (375/412/768) ov=0% — masalah khusus lanskap.
- **Kubah/sky dome Orbit + bintang + bulan masih tampil** di belakang headline & line-up di semua viewport (screenshot `d1440-p0_975.jpg`, `p412-p0_975.jpg`): world Finale tidak membersihkan scene Orbit (dome/moon/star dome ikut render), padahal spec Finale = "lighting netral terang; tema field #F1EFE9; line-up 5 jam" (V2.4/§V2.6).
- **Fix:**
  1. World Finale: buang semua mesh dome/moon/bokeh dari scene saat masuk finale (atau world baru bersih; jangan mewarisi scene Orbit).
  2. Reposisi line-up: bbox jam harus **di bawah** `.ch-text` Finale dengan gap ≥ 32 px di 4 viewport lanskap; sesuaikan `spacing/scale/y` per lanskap (jangan satu nilai untuk potret+lanskap).
  3. Verifikasi: ov=0% & minC ≥ 4.5:1 di 1024/1280/1440/1920 (ulangi metode watch-only).

## P1-B — veil-1 (bab 1 VEIL): strap/lugs menimpa heading; teks tak terbaca (desktop)

- **Bukti:** ov 5.7% (1280) · 10.6% (1440) · 13.2% (1920); **minC = 1.00** (heading hitam di atas strap gelap). Potret ov=0% (kamera potret sudah aman) — masalah lanskap.
- **Fix:** pull-back kamera / turunkan `fill` / geser pose veil-1 agar strap & lugs berhenti di atas blok teks (pola sama dengan fix veil-3 dulu: fill 0.40→0.25). Verifikasi ov=0% & minC≥4.5 di 4 lanskap.

## P1-C — orbit-2 (bab 2 ORBIT): mahkota (crown) menimpa kicker+heading (desktop)

- **Bukti:** ov 2.5% (1024) · 3.0% (1280) · 3.4% (1440) · 5.1% (1920); **minC 1.00–1.04**. Crop `crop-orbit2.jpg`: crown persis di atas huruf "A" di "A dark dial…".
- **Fix:** geser pose orbit-2 (crown menjauh dari kolom teks) / naikkan kamera / ganti layout bab 2 bila perlu. Verifikasi ov=0% & minC≥4.5 di 4 lanskap.

## P1-D — Orbit: bulan/kubah bintang terang di belakang teks → kontras gagal (orbit-1 & orbit-4, semua viewport)

- **Bukti minC (watch-only):** orbit-1 → 3.57 (375) / 2.32 (412) / 2.40 (768) / 3.40 (1024) / 1.84 (1280) / 1.80 (1440) / 1.51 (1920); orbit-4 → 1.53–1.85; veil-3 di 1920 → 1.00 (spot terang). Overlap kecil (0.8–2%) tapi spot bulan/bokeh yang terang mematikan kontras teks.
- **Fix:** posisikan bola bulan & bokeh terang di luar bbox `.ch-text` bab yang bersangkutan (atau turunkan alpha/offset saat bab tsb aktif); cek juga veil-3 (1920). Verifikasi minC ≥ 4.5 di 7 viewport.

## P1-E — Tema crossfade runtuh saat transisi terang↔gelap (intertitle/HUD/header/rail tak terbaca di tengah The Turn)

- **Bukti:** p≈0.215 (ORIGIN→DEPTH): `--field` rgb(123 132 142) vs `--fg` rgb(124 127 130) → **1.02:1**; p≈0.587 (ORBIT→SPLIT): (125 124 128) vs (125 124 119) → **1.04:1** (`lerpTheme` menginterpolasi field & fg linier → keduanya bertemu di abu-abu). Window kontras <4.5 ≈ k 0.42–0.58 tiap turn (~76 px scroll di 1440; terlihat jelas saat drag rail).
- **Fix:** pada turn terang↔gelap, **step tema di k=0.5** (field+fg+line+fg-dim beralih utuh; bukan lerp linier) — partikel dissolution tetap memberi kesan crossfade. Opsional: crossfade dua lapis (tema lama fade-out 0–0.5, tema baru fade-in 0.5–1) agar field tetap halus. **Larangan:** kembalikan lerp linier yang membuat fg≈field.
- **Verifikasi:** di tiap 4 turn, ukur kontras intertitle vs field pada k ∈ {0.15, 0.3, 0.5, 0.7, 0.85} → semua ≥ 4.5:1.

## P1-F — Mobile: rail bawah menutupi body copy (375 & 412)

- **Bukti (DOM rect):** 375×812 → origin-2, orbit-1, veil-1 tertutup rail **28 px**; semua bab lain gap hanya **5 px**. 412×915 → origin-2, orbit-1, veil-1 tertutup **23 px**. Screenshot `p412-p0_806.jpg`: baris terakhir "…left to hide behind a dial." berada di belakang pill rail.
- **Fix:** sisakan ruang bawah untuk rail di mobile (mis. blok teks bab diberi `padding-bottom` setara tinggi rail + gap; atau naikkan blok teks). Target: `maxB(.ch-text) ≤ rail.top − 16 px` untuk 20 bab di 375 & 412.

## P2-A — split-2 desktop: heading "everything." menabrak tepi kanan (8 px) + label rail "05" menimpa "push"

- **Bukti:** d1440: `maxR(.ch-text)` = 1432 / 1440 (margin 8 px); crop `crop-split2.jpg` memperlihatkan "05" rail di atas huruf "h" heading.
- **Fix:** batasi lebar kolom teks layout `right` (atau turunkan `font-size` h2 / tambah `max-width`) + geser rail menjauhi kolom teks kanan (cek juga l1024: origin-3, depth-2/4, orbit-2, split-2/3, veil-3 yang bbox-nya kena rail). Verifikasi: maxR ≤ iw − 40 px dan 0 tabrakan rail×glyph di lanskap.

## P2-B (opsional, bila murah) — depth-1: rag baris jelek ("is / a / promise,")

- `text-wrap: balance` menghasilkan baris satu-kata "a". Bila murah: perbaiki copy/lebar kolom. Bukan blocker.

## Urutan kerja Hermes (SEKARANG)

1. Kerjakan **P1-A → P1-F** (urutan di atas), lalu P2-A.
2. Perbarui `PROGRESS.md` (log revisi + angka sebelum/sesudah).
3. Pastikan server `:3000` hidup; verifikasi sendiri cepat dengan MCP Playwright di URL tunnel (browser_navigate → scroll ke p finale/orbit-2/veil-1 → browser_close).
4. Lapor "Showcase revisi P1 selesai" → Director audit V2 #2 (ulang metode watch-only + railchk + probe kontras turn).

**Ambang LULUS audit V2 #2 (Showcase):** ov=0% & minC≥4.5:1 di 7 viewport untuk 20 bab + finale; railchk gap ≥16 px di 375/412; kontras intertitle ≥4.5:1 di 5 k × 4 turn; 0 console error; 0 URL eksternal.

---

# §17 AUDIT V2 #2 — SHOWCASE (Fase A–B) — **LULUS** (2026-12-25) → gerbang lanjut terbuka

**Verdict:** seluruh P1-A..P1-F + P2-A §16 terverifikasi **LULUS** oleh Director (pengukuran independen, bukan angka Hermes). Showcase 5 model siap; **Hermes boleh lanjut: Fase F (Coda On the Wrist V2.19) → G → H → I.** Audit berikutnya di gerbang berikutnya (Coda/Studio/Atelier) memakai protokol sama.

## Bukti LULUS (diukur Director, 2026-12-25)

- **Overlap jam×teks = 0.0% di 147 titik** (21 bab+finale × 7 viewport; analisis piksel watch-only, ambang ≥0.5% = gagal). Finale: **0%** di 7 viewport (sebelumnya 71–79% lanskap); veil-1 0% (5.7–13.2%); orbit-2 0% (2.5–5.1%); orbit-1/4 & veil-3 0% (sebelumnya minC 1.0–3.6).
- **Kontras min global 13.64:1** (depth-3 @1920); seluruh 147 titik ≥ 4.5:1. Finale minC **16.51** di 7 viewport (1.36–3.94); veil-1 16.82; orbit-2 15.41–15.63.
- **Finale bersih:** kubah/bulan/bokeh Orbit sudah tidak tampil; line-up di bawah blok teks (gap ≥32 px lanskap). Lineup watch bbox d1440: [200,680,1248,858] — di bawah `.ch-text`.
- **Tema turn (P1-E):** `lerpTheme` linier diganti **step di tengah turn** — tidak ada frame `--fg≈--field`; sampel k di 4 turn semuanya tema utuh (kontras ≥12:1). Intertitle is-on + nama benar (DEPTH/ORBIT/SPLIT/VEIL) di 4 turn.
- **Rail mobile (P1-F):** gap `.ch-text`→rail = **22 px** di semua 20 bab, 375 & 412 (target ≥16); 0 tabrakan rail×teks di 7 viewport; split-2 d1440 margin kanan **122 px** (sebelumnya 8 px) + label rail tak lagi menimpa heading.
- **DOM 26 titik × 7 viewport:** aktivasi bab tepat 1; HUD num/nama/readout benar; rail aktif mengikuti model; intro/finale sembunyikan HUD+rail; **0 console error** · **0 URL eksternal** · 3 font (Archivo/Italic, IBMPlexMono 400/500) · `scrollWidth==innerWidth` (zero horizontal overflow) · 404/lost utuh.
- **Catatan kecil (P3, bukan blocker):** depth-1 rag baris satu-kata ("is / a / promise,") masih ada — boleh dibiarkan sampai fase polish.

**Bukti audit V2 #2:** `opencode/audit/v3/` (26 jpg × 7 viewport), `ov/` (147 watch-only jpg + `ov-*.json` + `ov-summary.json` + `ovoff.py`), `railchk2.mjs`, `probe.mjs`, `chk1920.mjs`, `aud-p375..d1920-*.log`./1440/1920 + potret, font preload benar, tanpa aset eksternal/backend/audio). Lapor bertahap per fase (V2.12: A–C, D–F, G, H–I).

---

## §18 Audit V2 #3 (parsial) — 2026-12-26 — Browser lokal Termux (pengganti Browserless) + BUG P0 Atelier

**Konteks lingkungan:** kuota Browserless free habis (401) & relay FlipsiBridge mati. Director menyalakan **Chromium 159 lokal Termux** (`--headless=new --disable-gpu --enable-unsafe-swiftshader`, CDP `127.0.0.1:9222`, Playwright-core `connectOverCDP`) + Vite `127.0.0.1:3000`. WebGL SwiftShader **berfungsi untuk satu halaman pertama** (intro tampil benar, `has-gl`, canvas 1440×900, 0 error), tetapi **GPU process crash `exit_code=11`** saat sesi panjang/berat (scroll Showcase 28.000 px → Coda, atau `/studio`): `html.gl-lost` aktif → poster/blueprint fallback. Jadi §18 ini = audit DOM + bug runtime; **bukan** verdict visual Coda/Studio/Atelier.

### P0-A — BLOCKER: dunia Atelier crash saat inisialisasi (`TypeError`)
- **Bukti (d1440, Chromium lokal, route `/atelier`):** `pageerror: watch.root.update is not a function`; `html.has-gl` tetap true (dari Showcase) tapi dunia Atelier tidak pernah jalan → di bab 02 halaman hanya menampilkan **blueprint sketsa bab 01** (bukan billet/case), dan blok teks bab 02 (rect 835–1238 × 222–697) menimpa gambar blueprint.
- **Penyebab:** `src/gl/worlds/atelier.js:158` — `watch.root.update({ watchSeconds: 36540, ... })`. `createOrigin()` (lihat `src/gl/models/origin.js:10-17`) mengembalikan `{ id, root, update(state), dispose() }`; `root` adalah `THREE.Group` yang tidak punya `.update`. Baris lain di file yang sama sudah benar (`watch.update({...})` di :366).
- **Perbaikan wajib:** ganti menjadi `watch.update({ watchSeconds: 36540, explode: 0, reserve: 42, strapT: 1, showStrap: true, time: 0, reduced: true });` — cek juga apakah `createOrigin` butuh field lain (`appear`, `bend`, `snap`, `sep` di `src/gl/models/wrist.js`/`watch.js`) agar tidak error/NaN.
- **Cek menyeluruh:** grep semua `\.root\.update(` di `src/` — pastikan tidak ada pemanggilan lain ke API yang salah (di `/studio` tidak ada error; `/` tidak ada error).

### P0-B — Wajib self-check render setelah P0-A (belum bisa diverifikasi Director)
Karena GPU lokal crash pada sesi berat, Director **belum bisa** memverifikasi: render 3D Coda di 4 beat, render 3D `/studio`, render 3D `/atelier` 6 bab + epilogue. Sebelum melapor, Hermes wajib self-check (Chromium lokal yang sama bisa dipakai — catat `html.classList` dan `pageerror`):
1. `/atelier`: buka, tunggu `has-gl`; pastikan **tidak ada `pageerror`**, tidak ada `gl-lost`; scroll p = 0.12 / 0.26 / 0.41 / 0.55 / 0.70 / 0.82 (bab 01–06) + 0.893 / 0.908 / 0.939 / 0.969 / 0.985 (e0/e1/e3/e5/e6): dunia berganti (sketsa → billet → dial → calibre → timing → strap → penuaan), tidak ada teks yang menimpa objek 3D, kontras teks ≥ 4.5:1.
2. `/studio`: tunggu `has-gl`, pastikan `gl-lost` tidak muncul dan 3D watch+hotspot tampil (bukan `.studio-fallback`), 360° drag/arrow berfungsi, ganti 5 model + opsi case/dial/strap mengubah material.
3. `/` → Coda (c ≈ 0.14/0.44/0.72/0.93): watch exploded → utuh → wrist+clasp → wrist flick; tidak ada teks menimpa jam; `coda-cta` dapat diklik.
4. Laporkan angka + screenshot path di PROGRESS.md.

### Yang sudah terverifikasi di audit ini (d1440, Chromium lokal)
- `/` (Coda): 0 console error; beat aktif & copy 4 beat benar; CTA `is-on` (rect 58–654 × 811–855); `docW == cliW` (0 overflow horizontal di 1440).
- `/studio`: DOM benar — 5 tombol model, `smallTap: 0` (semua tap target ≥44 px), `sw==cw==1440`, viewer rect 0–1022 × 64–900, `.studio-side` 1042–1382 (tidak tumpang tindih viewer/hero), `sh==ih==900` (tanpa scroll).
- `/atelier`: 14 blok chapter aktif tepat satu (`hero, 01–06, e0, e1, e3, e5, e6`), HUD/ghost year switch benar, `docH 8558`, `sw==cw` 1425 vs 1440 (scrollbar 15 px, 0 overflow).
- Fallback `gl-lost`/`no-gl` bekerja (poster/blueprint/coda-poster/studio-fallback tampil).

### Status gerbang
**GAGAL (belum lulus) — menunggu P0-A diperbaiki + P0-B self-check + Audit V2 #4 penuh** (overlap/kontras 7 viewport untuk Coda/Studio/Atelier via browser stabil: Browserless reset, FlipsiBridge, atau jalur lain).

---

## §19 Lab Audit GitHub Actions (V2 #4 penuh, 7 viewport) — keputusan 2026-12-26

**Keputusan user:** pakai **GitHub Actions runner** sebagai lab audit utama (gratis, stabil, 16 GB RAM, tanpa tunnel). Hermes = pemilik repo/kode; Director menilai hasil artifact. Kerjakan **setelah** fix P0-A §18 (`src/gl/worlds/atelier.js:158` → `watch.update(...)`).

### Langkah 1 — Repo GitHub
- `git init` di `~/meridian` (belum ada `.git`), buat repo **publik** `meridian-v2` via `gh repo create meridian-v2 --public --source=. --remote=origin` (akun `dhanielram64-jpg`, scope `repo` + `workflow` sudah ada).
- `.gitignore`: `node_modules/`, `audit-out/`, `.env*`, `*.log` (jangan commit `audit-out/`; artifact di-upload workflow). Commit awal + push `main`.

### Langkah 2 — Dependency & workflow
- Tambah devDependency `"playwright": "1.66.1"` (samakan dengan playwright-core global) di `package.json`; `npm install` → update `package-lock.json`.
- Buat `.github/workflows/audit.yml`:
  - Trigger: `workflow_dispatch` + `push` ke `main` (paths: `src/**`, `index.html`, `public/**`, `tools/audit/**`, `package*.json`, `.github/workflows/audit.yml`).
  - `runs-on: ubuntu-latest`, `timeout-minutes: 45`, Node 22 (`actions/setup-node@v4`, `cache: npm`).
  - Steps: `npm ci` → `npx playwright install --with-deps chromium` → `npm run build` → jalankan `npx vite preview --host 127.0.0.1 --port 4173 --strictPort &` lalu tunggu `curl -sf http://127.0.0.1:4173/` (loop max 30 dtk) → `node tools/audit/run.mjs` → `python3 -m pip install --quiet pillow` → `python3 tools/audit/analyze.py` → `actions/upload-artifact@v4` (`name: audit-v4`, `path: audit-out/`, `if: always()`).
  - `analyze.py` wajib **exit 1** bila ada pelanggaran (lihat ambang), supaya run merah kalau gagal.

### Langkah 3 — `tools/audit/run.mjs` (adaptasi dari `opencode/pw/ov3.mjs` + `ovl.mjs`)
- Referensi skrip Director (boleh dibaca/diadaptasi): `/data/data/com.termux/files/usr/tmp/opencode/pw/ov3.mjs`, `ovl.mjs`, `audv3.mjs`, `railchk2.mjs`, `ovoff.py`. Bedanya di Actions: **launch lokal** `chromium.launch({ headless: true, args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'] })`, URL `http://127.0.0.1:4173`, viewport via `browser.newContext({ viewport:{width,height}, isMobile: w<768, hasTouch: w<768, deviceScaleFactor: 1 })`.
- 7 viewport: 375×812, 412×915, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080.
- Titik ukur (semua disimpan ke `audit-out/shots.jsonl` + JPEG `audit-out/<vp>-<id>-watch.jpg` watch-only, UI di-hide dengan CSS yang sama seperti `ovl.mjs`; plus screenshot full-UI untuk `intro`, `finale`, `coda-3`, `studio`, `at-02`, `at-e5`):
  - **Showcase `/`**: daftar 26 titik persis `audv3.mjs` (`FULL`): intro 0.02, origin-1..4, intertitle DEPTH, depth-1..4, intertitle ORBIT, orbit-1..4, intertitle SPLIT, split-1..4, intertitle VEIL, veil-1..4, finale 0.975. Intertitle: rect = elemen `.intertitle.is-on` (bukan `.ch-text`).
  - **Coda** (setelah finale, section `.coda`): c = 0.14, 0.44, 0.72, 0.93 → `coda-0..3`, rect = `.coda-beat.is-active .ch-text`; plus `coda-cta` (scroll ke akhir coda: cek `.coda-cta.is-on` + rect).
  - **Atelier `/atelier`**: `at-hero` p=0.02; `at-01..06` p=0.12/0.26/0.41/0.55/0.70/0.82; `at-e0..e6` p=0.8925/0.9079/0.9238/0.9396/0.9554/0.9692/0.985. Rect = `.view--atelier .chapter.is-active .ch-text`.
  - **Studio `/studio`**: 1 state awal (`studio`): rect = null; kumpulkan rect `.hero--studio`, `.studio-side`, `.studio-viewer`, `.studio-panel`, jumlah tombol model, `smallTap` (<44 px), `docW==cliW`, `sh==ih`, `has-gl` dan **tidak** `gl-lost`/`no-gl` (fallback tidak tampil), 0 console error.
- Tiap baris `shots.jsonl`: `{vp, id, section, rect, color (computed color .ch-h), bg (computed body bg), theme, beat, ctaOn?, file, docW, cliW}`; tiap halaman kumpulkan `console.error`/`pageerror` + daftar request URL (flag kalau ada host selain `127.0.0.1:4173`).
- **Tunggu render**: setelah `goto`, tunggu `html.has-gl` (max 25 dtk), lalu 1500 ms; tiap scroll 900 ms; setelah screenshot cek `document.documentElement.classList.contains('gl-lost')` — kalau true di tengah jalan, **retry 1× dengan reload halaman** dan catat `glLost` di baris.

### Langkah 4 — `tools/audit/analyze.py` (adaptasi `ovoff.py`)
- Baca `shots.jsonl` + JPEG; hitung per titik: `overlapPct` (piksel dalam rect yang berbeda dari `bg` >36, langkah 2 px) dan `minContrast` (rasio kontras `color` vs tiap piksel dalam rect, langkah 2 px). Output `audit-out/report.json` + tabel ringkas per vp.
- **Ambang LULUS (sama dengan protokol):** overlap ≤ 0.5% di semua titik × 7 vp; minContrast ≥ 4.5:1 di semua titik; 0 console error; 0 URL eksternal; 0 horizontal overflow (`docW <= cliW+1`); rail×teks tidak bertabrakan & gap rail ≥ 16 px di 375/412 (port `railchk2.mjs`); studio `smallTap == 0`, `has-gl` & tanpa `gl-lost`; semua font termuat (3 family: Archivo, Archivo Italic, IBM Plex Mono).
- Exit code 1 kalau ada pelanggaran, dengan daftar pelanggaran tercetak.

### Langkah 5 — Jalankan & lapor
- Commit + push semua (`tools/audit/*`, `.github/workflows/audit.yml`, fix P0-A). Jalankan `gh workflow run audit.yml`, pantau `gh run watch`, unduh artifact (`gh run download -n audit-v4 -D audit-out`).
- Laporkan di PROGRESS.md: URL run, nama artifact, ringkasan angka (overlap maks, minC min, jumlah error, pelanggaran), path screenshot full-UI. **Jangan** klaim lulus sendiri — Director yang memberi verdict dari artifact.

### Langkah Terakhir (Wajib) — preview lokal
- Nyalakan Vite lokal (`npm run dev -- --host 127.0.0.1 --port 3000`, cek `curl -sI http://127.0.0.1:3000/` = 200) + tunnel `cloudflared tunnel --url http://127.0.0.1:3000 > /tmp/cf-tunnel.log 2>&1 &` (atau path tmp Termux), tunggu URL `https://*.trycloudflare.com`, laporkan ke user. Self-check MCP Playwright **tidak wajib** selama Browserless kuota habis — gerbang utama ada di artifact Actions.

---

## §20 Audit V2 #4 — VERDICT: **GAGAL** (2026-12-26) — angka lulus, tapi 3 P1 visual ditemukan Director dari artifact

**Artefak diverifikasi:** run `51902137421` (HEAD `20ce981`, success), artifact `audit-v4` = `~/meridian/audit-out/` (report.json, shots.jsonl 329 baris, 366 file). Recompute independen Director (field = `bg` terhitung, bukan median): 308 titik terukur → overlap 0.0%, minC min 13.67, 0 error, 0 eksternal, 0 overflow, rail 22 px, studio tap 0. **Angka teks memang lulus** — tapi harness belum mengukur bidang berikut, dan pengecekan visual full-UI (7 vp × 7 shot) menemukan:

### P1-A — Studio: jam 3D menutupi panel kontrol (l1024, l1280, d1440)
- Bukti `audit-out/<vp>-studio-full.jpg` + bbox `<vp>-studio-watch.jpg` vs rect `.studio-side`:
  - **l1024**: watch bbox (474,90)–(968,610); `.studio-side` x 655–983 → **63% area jam** di atas panel (tab model 04/05, label CASE/DIAL/STRAP, swatch STEEL/BONE/HONEY, harga tertimpa).
  - **l1280**: bbox (604,124)–(1074,632); side x 889–1229 → **39%** (tab, STEEL/BONE/HONEY, harga `$2,850` tertimpa).
  - **d1440**: bbox (654,124)–(1204,718); side x 1042–1382 → **29%** (tab 01–05, CASE/DIAL/STRAP, MIDNIGHT/HONEY tertimpa strap).
  - d1920 bersih (bbox 836–1490 di kiri panel 1517+).
- **Target:** bbox jam di `<vp>-studio-watch.jpg` tidak boleh menyentuh rect `.studio-side`/`.studio-panel` (overlap = 0 px, margin ≥ 16 px) di **l1024, l1280, d1440** (dan tetap bersih di d1920).

### P1-B — Studio: jam terpotong panel di mobile/tablet (p375, p412, t768)
- Bukti: watch bbox di watch-only melewati tepi atas panel: **p375** panel top 471 vs bbox y 382–576 → **54% jam di belakang panel**; **p412** panel top 531 vs 436–670 → **59%**; **t768** panel top 615 vs 490–772 → **56%**. Di full shot hanya separuh atas jam yang terlihat (produk utama tidak utuh).
- **Target:** bbox jam **utuh di dalam rect `.studio-viewer`** (di atas panel) dengan margin ≥ 12 px di p375, p412, t768.

### P1-C — Coda akhir: lineup Showcase muncul lagi di belakang CTA
- Bukti `audit-out/<vp>-coda-cta-full.jpg` (scroll paling akhir `.coda`): 5 jam lineup Finale Showcase tampil kembali; di **d1440 & d1920** jam menimpa link `VISIT THE BENCH →` dan `REPLAY FROM THE TOP ↑` (teks CTA di atas jam); di **t768/p375/p412** lineup hantu tampak di antara body dan CTA. Beat 3 (coda-3) sendiri bersih.
- **Target:** pada posisi CTA (akhir `.coda`), tidak ada jam/lineup Showcase yang tampak di belakang teks/CTA; field solid; CTA dapat dibaca penuh.

### P2-A — Atelier: objek 3D menimpa HUD kiri-atas di p375/p412
- Bukti `audit-out/p375-at-02-full.jpg` & `p412-at-02-full.jpg`: billet menutupi teks HUD `ATELIER — 02 / 06` / `THE CASE`; bbox objek di watch-only masuk zona HUD kiri-atas: p375 at-02 bbox (56,72)–(238,139), p412 at-02 (56,80)–(251,139), at-03 juga (p375 62,78–259,139). (at-05 = bidang meja, bukan objek — abaikan.)
- **Target:** objek 3D tidak masuk rect `.hud--atelier` di p375/p412 untuk semua bab 01–06 + epilogue (atau beri HUD bidang solid yang menutupi objek). Overlap = 0 px di area teks HUD.

### P2-B — Studio mobile: tab model terpotong tanpa petunjuk gulir
- p375: tab ke-4 (`04 SPLIT`) terpotong, `05 VEIL` tidak terlihat; p412 serupa. Kontainer memang scrollable (`overflow-x`), tapi tanpa affordance. **Target:** wrap 3+2 atau tampilkan fade/chevron di tepi kanan; semua 5 tab dapat diakses tanpa menebak.

### P3 (boleh polish nanti)
- Atelier: "plate" field solid di belakang copy (commit `fb1e4b3`) menyisakan seam tipis terlihat di d1440 at-02/at-e5 (area teks sedikit lebih terang dari sekitarnya). Haluskan gradasi/tepi.

### Wajib: tambah 3 pengecekan ke harness `tools/audit` sebelum re-run
1. **Studio:** `analyze.py` hitung bbox non-field dari `<vp>-studio-watch.jpg`; bandingkan dengan rect `side`/`panel`/`viewer` yang sudah tersimpan di baris `studio` `shots.jsonl`. Gagal bila bbox ∩ `panel` > 0, atau (p375/p412/t768) bbox keluar dari rect `viewer`.
2. **Coda CTA:** `run.mjs` ambil `<vp>-coda-cta-watch.jpg` (UI di-hide) + simpan `ctaRect`; `analyze.py` hitung overlap non-field di dalam `ctaRect` (ambang 0.5%) dan gagal bila > 0.
3. **Atelier HUD:** simpan rect `.hud--atelier` per titik; `analyze.py` cek non-field di dalam rect HUD pada watch-only shot (khusus p375/p412) → gagal bila > 0.5%.

### Urutan kerja Hermes
1. Tambah 3 cek harness di atas → push → jalankan workflow → pastikan run **merah** dan mereproduksi P1-A/B/C + P2-A (bukti cek valid).
2. Perbaiki P1-A, P1-B, P1-C, P2-A, P2-B → push → workflow harus **hijau**.
3. Perbarui PROGRESS.md (angka + path screenshot full-UI yang relevan). Director akan verifikasi ulang artifact (termasuk recompute independen + inspeksi visual full shot) untuk verdict V2 #5.

---

## §21 Audit V2 #5 — perbaikan §20 TERVERIFIKASI, tapi run MERAH karena 3 false-positive harness (2026-12-26)

**Run:** `51913683427` (HEAD `24b2baf`) → **failure**, 5 violations: `l1280 orbit-4` (ov 16.31%, minC 2.13), `d1920 split-3` (ov 9.69%, minC 2.59), `d1920 at-e3` (ov 6.83%). Artifact `audit-out-v5/` sudah diinspeksi Director.

**Kesimpulan: ketiga violation itu artefak pengukuran, bukan cacat situs.** Bukti:
- `l1280-orbit-4-watch.jpg` & `d1920-split-3-watch.jpg`: **teks UI masih terlihat di watch-only shot** (CSS hide tidak ter-render sebelum capture) → piksel teks dihitung sebagai "overlap" terhadap field. Watch sendiri tidak menyentuh rect teks (orbit-4: watch x≥690, rect x≤447; split-3: watch x≤1035, rect x≥1089).
- `d1920-at-e3-watch.jpg`: **plate `.ch-text` (background + box-shadow) masih tampak** di shot watch-only; area bawah rect = bidang meja → 6.83% "overlap". Watch di kanan (x≥940), rect kiri (285–723) → tidak ada tabrakan nyata.

**Perbaikan §20 sudah benar (diverifikasi visual dari `audit-out-v5`):**
- P1-A/B Studio: jam utuh di dalam band viewer semua vp — bbox watch-only: p375 (104,282–268,438), p412 (96,290–314,488), t768 (250,300–516,542), l1024 (170,390–474,708), l1280 (302,464–574,746), d1440 (352,502–674,836), d1920 (528,552–964,998); 0 px menyentuh `.studio-side`; tab 3+2 wrap di mobile.
- P1-C Coda CTA: `ctaOverlapPct = 0.0` di 7 vp; full shot d1920/p375 bersih (wrist world, tanpa lineup).
- P2-A HUD Atelier: `hudOverlapPct` 0 di semua titik p375/p412; full shot p375 at-02 HUD terbaca.

### Wajib diperbaiki di harness `tools/audit` (hanya ini yang menahan verdict)
1. **`run.mjs` — hide deterministik:** setelah set `#__aud` CSS, jangan andalkan `waitForTimeout(220)` saja. Tunggu sampai style benar-benar berlaku & ter-render:
   - verifikasi `getComputedStyle` target hide = `hidden` (mis. `.story .chapter` di showcase, `.view--atelier .chapter` di atelier, `.site-head`), kalau belum → tunggu `requestAnimationFrame` ×2 lalu cek lagi, retry maks 5×; catat `hideOk` di baris `shots.jsonl`.
   - baru capture; kalau `hideOk` false → reload halaman lalu ulang titik itu (maks 1×).
2. **`HIDE_AT`:** sembunyikan **seluruh `.view--atelier .chapter`** (atau tambahkan `.view--atelier .chapter .ch-text { background: transparent !important; box-shadow: none !important; }`) sehingga plate + halo tidak ikut terfoto. Pastikan `.at-readout`, `.at-labels`, `.hud--atelier`, `.at-ghost` juga hidden.
3. **Verifikasi capture:** di `analyze.py`, tolak baris dengan `hideOk === false` (atau tandai violation "hide failed" agar tidak lolos diam-diam).
4. **Opsional tapi disarankan (anti-flake):** untuk titik showcase/atelier yang gagal overlap, ulangi capture 1× setelah settle 400 ms sebelum menyatakan violation; laporkan `retry` di baris.

**Urutan:** perbaiki harness → push → workflow harus **hijau** dengan 0 violation → lapor di PROGRESS.md. Director lalu verdict V2 #5 final dari artifact baru (recompute independen + cek visual).

---

## §22 Audit V2 #6 — run `51917987813` (HEAD `226d143`) MERAH karena 2 hal di harness (2026-12-26)

**Verdict sementara: situs TETAP BENAR; harness masih salah ukur Atelier + 1 flake scroll.** Bukti dari artifact `audit-out-v6/` + inspeksi lokal Director:

1. **Atelier 37 violation = false positive akibat `HIDE_AT` menyembunyikan seluruh `.view--atelier .chapter`.**
   - Plate `.ch-text` (background `var(--field)` solid + box-shadow halo) adalah **latar nyata di belakang teks** pada UI asli — opaque. Director cek lokal (Chromium + WebGL, d1920 e3): seluruh piksel di dalam rect = (240,236,224) seragam → overlap nyata 0.
   - Saat plate ikut disembunyikan (v6), yang terukur justru **scenery di belakang plate** (bayangan bench/meja, grid) → p375 at-01 74.8%, at-02 70.0%, dst. Bukan yang dilihat user.
   - **Fix:** kembalikan `HIDE_AT` ke perilaku v5 (commit `24b2baf`): hide `.ch-text > *`, `.ch-num`, `.ch-text::before`, `.kicker::after`, `.hud--atelier`, `.at-readout`, `.at-labels`, `.at-ghost`, `.ghost`, header/footer — **JANGAN** sembunyikan `.ch-text` itu sendiri (biarkan plate + halo terfoto).
2. **`d1920 orbit-4: active chapters = 0 / beat None`** = flake sampling scroll: setelah scroll+wait, titik jatuh di celah antar-bab (tidak ada `.chapter.is-active`). **Fix:** sebelum mengukur, cek state (`act==1` untuk non-intertitle; `beat==expChap`; intertitle `itOn`); kalau tidak sesuai → scroll ulang ke titik + wait 600 ms, coba maks 3×; kalau masih meleset, geser pt ±0.003 (masih di dalam rentang bab) dan ulang; catat `attempts` di baris. Jangan emit baris dengan state salah.
3. **Pertahankan perbaikan v6 yang benar:** verifikasi `hideOk` (`getComputedStyle` hidden + rAF×2 + retry/reload) — ini yang memperbaiki `l1280 orbit-4`/`d1920 split-3` v5. Pastikan `analyze.py` tetap menolak `hideOk:false`.
4. **Anti-glitch capture (transient compositor frame):** untuk titik yang setelah capture menghasilkan overlap >0.5% atau minC <4.5, ulangi capture 1× di titik yang sama (apply hide → rAF×2 → wait 400 ms → capture), pakai hasil kedua bila lebih baik; catat `retried:true`. Ini menangani kasus seperti v5 `d1920 at-e3` (band bayangan transien menimpa plate).

**Target run berikutnya:** semua 46 titik/vp terukur dengan state benar, `hideOk:true` semua, 0 violation → workflow **hijau**. Lalu Director verdict V2 #6 final (recompute independen + cek visual).

---

## §23 VERDICT FINAL — Audit V2 #6 LULUS (run `51923266070`, HEAD `139afbb`, artifact `audit-out-v7`, 2026-12-26)

**Status: LULUS — tidak ada revisi lanjutan. Situs layak jual; audit lab (GitHub Actions) hijau penuh.**

| Gate | Hasil | Ambang |
|---|---|---|
| Workflow `audit` | **success** (`139afbb`) | green |
| Overlap teks vs objek | **0.0%** di 308 titik terukur (recompute independen Director: 0 violation) | ≤0.5% |
| Kontras minimum | **13.72:1** (`l1280 at-06`) | ≥4.5:1 |
| Console error / URL eksternal | **0 / 0** di 7 vp | 0 |
| Overflow horizontal | 0 (docW==cliW) | 0 |
| Font WOFF | 3 loaded (Archivo, Plex Mono 400/500) | 3 |
| Rail gap p375/p412 | 22 px, railHit false | ≥16 px |
| Studio (7 vp) | hasGl true, glLost false, smallTap 0, watch di dalam viewer band, panel di luar viewer, tabs wrap 3+2 mobile — cek visual sheet bersih | ≥44px tap, no gl-lost |
| Coda CTA (7 vp) | ctaRect bebas lineup di watch-only overlap, full-UI tidak bertabrakan pada 7 vp | 0 overlap |
| Atelier HUD (p375/p412) | overlap 0 di semua bab | ≤0.5% |
| `hideOk` / retry | 322 baris hideOk true; 5 baris d1920 `attempts:2` (retry state) sukses; 0 `glLost`; 0 reload | semua true |

**Verifikasi visual Director (artifact v7):** contact sheet studio 7 vp (p375/p412/t768 portrait: jam pas di antara judul & panel, tabs 3+2; l1024–d1920: jam besar di viewer, panel kanan bersih), coda CTA 7 vp (full-UI bersih, tanpa lineup di belakang tombol), atelier `at-02` & `at-e5` 7 vp (billet/jam di atas atau samping copy, plate opaque menutup ghost `02`, HUD terbaca).

**Catatan harness (untuk run mendatang):** pertahankan `hideOk`, retry state scroll, retry capture, dan `HIDE_AT` v5 (plate tetap terfoto). Jangan kembalikan `HIDE_AT` yang menyembunyikan `.ch-text`.

**Riwayat singkat:** §16–§17 (V2 #1–#2 LULUS), §20 (temuan visual studio/coda/HUD), §21–§22 (determinisme harness + plate Atelier), §23 (V2 #6 LULUS final).

---

## §24 Audit Keseluruhan Proyek (2026-12-26) — LULUS, tanpa revisi wajib

**Verdict: LULUS.** Situs, build, keamanan, dan artefak jual tetap utuh.

- Build & smoke: `npm run build` sukses 570 ms, `dist/` 1.2 MB / 19 file, `test/smoke.mjs` ok (111 mesh, 31.816 tris).
- Routing: `/`, `/studio`, `/atelier`, path asing → `Lost time` (`.view.is-current` benar, title + meta description per-route); `dist/404.html` identik shell `index.html`.
- Runtime (4 rute × p375/d1440, Chromium lokal): 0 overflow horizontal, 0 request eksternal, 0 tap target <44 px, 0 anchor tanpa href, 0 console error aplikasi. Catatan: Chromium Termux saat ini `no-gl` (environment), fallback poster aktif; verifikasi WebGL penuh tetap pada artifact `audit-out-v7` (has-gl, glLost false, 7 vp).
- Privasi/scope: 0 `fetch`/XHR/WebSocket/audio/analytics; hanya `localStorage` (`meridian.tray.v1`, `meridian.studio.v1`) + `mailto:` reservasi; 0 cookies/backend.
- Aset & lisensi: font self-hosted + `OFL-*.txt`, `THIRD_PARTY_LICENSES.md`, `LICENSE-TEMPLATE.md` ada; disclaimer brand fiktif di README, footer, drawer.
- A11y: `lang="en"`, skip link, `:focus-visible`, `aria-label` pada kontrol ikon, `prefers-reduced-motion`, tanpa-JS: 80 blok teks cerita tampil vertikal, 0 overflow.

### P3 — hanya kerapian dokumentasi produk (tidak memblokir jual)
1. `package.json` (`name: meridian-01`, description V1), judul README (`MERIDIAN 01`), dan judul `LICENSE-TEMPLATE.md` (`MERIDIAN 01`) masih nama/versi V1; selaraskan ke **MERIDIAN — Five Ways to Keep Time** (V2) agar konsisten dengan produk yang dijual.
2. README bagian *Checks* belum menyebut `npm run audit` + GitHub Actions (`.github/workflows/audit.yml`, artifact `audit-v4`).
3. README menyebut "JS disabled → poster + story document", nyatanya JS-off hanya dokumen teks vertikal (poster hanya untuk `no-gl`/`gl-lost`); perbaiki kalimat atau tambahkan aturan CSS poster untuk `html:not(.js)`.
4. `src/config.js` (V1) hanya dipakai `test/preview.mjs` — boleh dipertahankan; beri komentar status bila perlu.

---

## §25 Testing fungsional (2026-12-26) — 3 bug nyata P1 + 1 P2 di Showcase/Index; Studio/Atelier/404 LULUS (lihat juga addendum §25b di bawah)

Hasil uji interaksi lokal (Chromium + preview `:4173`, 1440×900 & 375×812; tanpa GL karena Termux `no-gl` — fisika WebGL tidak diuji di sini):
- **LULUS:** Studio (tab model → aria-pressed + harga + reserve price; opsi varian → harga + localStorage; Reserve → tray + drawer; qty +/−; Copy summary → "Copied."; Esc & tombol Close; reload varian tersimpan saat model dipilih ulang; Clear tray; Reset), Atelier mobile & desktop (bab + epilog maju), 404 Lost time + link balik, skip link, reduced-motion scroll, drawer mobile 375, overlay Index buka/tutup Esc.

### P1-A — `html.is-coda` nyangkut saat load Showcase → HUD, rail, intertitle, poster hilang
**Bukti:** load `/` (direct atau SPA nav) → `document.documentElement.className` = `js lenis is-coda no-gl` di `scrollY=0`; rail `opacity:0; pointer-events:none`, HUD `opacity:0`, poster `display:none`. Setelah `classList.remove('is-coda')` paksa: rail/HUD opacity 1, poster grid (screenshot `bug-before.jpg` vs `bug-after.jpg` di tmp). Rail tidak bisa diklik karena `pointer-events:none`.
**Penyebab:** `src/story/coda.js` `setActive(on)` menerima `undefined` dari `setActive(trigger.isActive)` (ScrollTrigger `isActive` = `undefined` saat belum aktif). `act === on` tidak match (`false !== undefined`), lalu `html.classList.toggle('is-coda', undefined)` → karena argumen force `undefined`, toggle berperilaku sebagai toggle biasa dan **menambah** class. `act` jadi `undefined`.
**Fix:**
1. Di `setActive` normalisasi boolean di awal:
   `const next = !!on; if (act === next) return; act = next;`
   lalu pakai `next` untuk `html.classList.toggle('is-coda', next)` dan `hud.classList.toggle('is-hidden', !next)`.
2. Samakan semua pemanggilan: `setActive(!!trigger.isActive)` (dua tempat: mode reduced line ~64 dan normal line ~79) dan `onToggle: (s) => setActive(!!s.isActive || s.progress >= 1)` (reduced: `setActive(!!s.isActive)`).
3. Verifikasi: load `/` → class tanpa `is-coda`; HUD & rail `opacity:1` saat di bab model; poster `display:grid` pada `no-gl`; scroll ke dasar (coda) → `is-coda` ada dan CTA/wrist tetap; balik ke atas → `is-coda` hilang.

### P1-B — Tombol model di overlay Index mobile mati
**Bukti:** buka Index di p375, tap `05 Veil` (`[data-model-jump="4"]`) → overlay tertutup tapi `scrollY` tetap 0 (tidak pindah ke Veil). 5 tombol `[data-model-jump]` tidak melakukan apa pun.
**Penyebab:** `src/main.js:22` `const overlay = initIndexOverlay();` tanpa `onJumpModel`, padahal `initIndexOverlay` memanggil `onJumpModel?.(i)` (`src/ui/indexOverlay.js:53`).
**Fix:** `const overlay = initIndexOverlay({ onJumpModel: (i) => story.scrollToModel(i) });` (closure aman karena dipanggil saat klik, setelah `story` dibuat), atau inisialisasi overlay setelah `story`.

### P2-A — `scrollToModel` mendarat di celah sebelum bab 1 (teks kosong sesaat)
**Bukti:** klik rail (desktop/mobile) setelah paksa lepas `is-coda` → scroll berhenti di target, rail aktif, tapi `active chapters = 0` (tidak ada `.chapter.is-active`) di titik pendaratan: `MODELS[i].start + 0.002` sedangkan bab 1 mulai `start + 0.004` (`CHAPTER_OFFSETS[0][0]`). Di 1440×900 = ±52 px teks kosong sampai scroll sedikit.
**Fix:** di `src/story/showcase.js` `scrollToModel` ubah target ke tengah bab 1, mis. `MODELS[i].start + 0.02` (masih dalam `[0.004, 0.040]`), sehingga setelah klik rail / Index langsung ada bab aktif (`<model>-1`).

### Verifikasi wajib setelah fix
- `npm run build` + `node test/smoke.mjs`.
- Uji lokal (preview/Playwright): (a) `/` load → tanpa `is-coda`, rail & HUD opacity 1, rail terlihat & bisa diklik di bab model; (b) klik rail desktop + mobile → mendarat dengan `.chapter.is-active` = `<model>-1`; (c) 375 Index → tap `05 Veil` → overlay tutup, `scrollY` pindah ke Veil, bab `veil-1` aktif; (d) dasar halaman → `is-coda` tetap ada (CTA utuh); (e) Studio tab/opsi/Reserve/tray masih lulus.
- Push → workflow `audit` harus tetap **hijau** (regression gate penuh 7 vp) dan catat di `PROGRESS.md`.

### §25b Addendum — full sweep (2026-12-26): 1 bug P1 baru (rail) + bukti tambahan P1-A/P2-A; semua area lain LULUS

**P1-C — Tombol rail (klik/tap nyata) mati karena `setPointerCapture` di rail**
**Bukti (1440×900 & 375×812, `is-coda` dilepas manual):** klik mouse/tap pada `.rail [data-model-go="1"]` (02 Depth) tidak mengubah `scrollY` sama sekali. Event yang terekam: `pointerdown` target `button[data-model-go]` → rail memanggil `rail.setPointerCapture(e.pointerId)` (`src/story/showcase.js:187`) → `pointerup` target `rail` → `click` target `rail` (bukan button), jadi listener `click` per-button tidak pernah jalan. Swipe/drag rail (gerakan >10px) tetap jalan lewat handler `pointerup` rail; `button.click()` via JS dan keyboard tetap jalan (bukan masalah keyboard).
**Dampak:** setelah P1-A diperbaiki sekalipun, rail 01–05 tidak bisa dipakai dengan mouse/touch di desktop maupun mobile (rail satu-satunya navigasi model di desktop; mobile punya Index terpisah).
**Fix yang disarankan (pilih salah satu, pastikan tidak double-fire):**
- Opsi A (minimal): di `pointerdown` simpan `const tapBtn = e.target.closest('[data-model-go]')`; di `end(e)` bila `!moved && tapBtn` panggil `scrollToModel(Number(tapBtn.dataset.modelGo))`, lalu di listener `click` per-button abaikan klik pointer (`if (e.detail !== 0) return;`) sehingga hanya keyboard (Enter/Space, `detail === 0`) yang memakai listener click. Swipe tetap memakai cabang `moved`.
- Opsi B: tunda `rail.setPointerCapture` sampai `Math.abs(dx) > 10` di `pointermove`; tap tanpa gerakan tidak pernah di-capture sehingga `click` jatuh ke button asli. Pastikan `pointercancel`/pointerup di luar rail membersihkan `dragging`.
- Verifikasi: mouse click rail 02 di 1440 dan tap rail di 375 → pindah ke Depth, rail aktif `02`, `.chapter.is-active` = `depth-1`; drag/swipe rail tetap snap; keyboard Tab ke rail + Enter juga pindah (tanpa dobel pindah).

**Bukti tambahan P1-A:** bug `is-coda` juga terjadi di mode `prefers-reduced-motion` (load `/` → `js is-coda no-gl`; rail `opacity:0; pointer-events:none`, HUD 0; setelah scroll ke bawah lalu balik ke atas `is-coda` tetap `true`). Efek samping di `no-gl`: poster fallback ikut `display:none` karena `html.is-coda .poster`. Jadi perbaikan `setActive` wajib mencakup: normalisasi boolean, `setActive(!!trigger.isActive)` di kedua cabang (reduced & normal), `onToggle` pakai `!!`, dan di `onRefresh` mode normal panggil juga `setActive(!!s.isActive || s.progress >= 1)` (setelah `apply`) agar refresh/resize tidak meninggalkan class. Verifikasi tambahan reduced-motion: load `/` tanpa `is-coda`, rail/HUD opacity 1 di bab model, scroll ke dasar CTA + beats muncul, balik ke atas `is-coda` hilang dan rail/HUD kembali.

**Bukti tambahan P2-A:** setelah klik JS rail 02 (satu-satunya cara jalan sebelum P1-C): `scrollY` = 6361 (1440) / 1762 (375), `railActive = 02`, tapi `.chapter.is-active` kosong di titik pendaratan. Target `start + 0.002` jatuh di celah sebelum bab 1 (`start + 0.004`). Ubah ke `start + 0.02` (tengah bab 1: range `[0.004, 0.040]`) → pendaratan langsung `<model>-1` aktif. Catatan: celah kecil 0.004 antar bab saat scroll normal tampak disengaja (jeda antar bab), tidak perlu diubah.

**Regression gate CI yang wajib ditambahkan** (di `tools/audit/run.mjs` / `analyze.py`; jalankan 7 viewport):
1. Gate `is-coda`: di `/` saat load `scrollY=0` → `html` tidak boleh punya `is-coda`; di bab model, `.rail` dan `.hud` `opacity > 0` dan rail `pointer-events != none`; di dasar halaman `.coda-cta.is-on` dan `is-coda` ada; balik ke atas `is-coda` hilang. (Ulangi untuk `reducedMotion: 'reduce'`.)
2. Gate rail tap: di 1440 dan 375, setelah load `/` scroll ke bab model (atau langsung klik rail yang terlihat), klik nyata `[data-model-go="1"]` → tunggu settle → `scrollY` naik > 1000 dan `.chapter.is-active[data-chapter^="depth-"]` ada; drag/swipe rail tetap berfungsi.
3. Gate Index mobile: di 375, buka `[data-open-index]`, tap `[data-model-jump="4"]` → overlay tertutup, `scrollY` > 5000, `.chapter.is-active[data-chapter^="veil-"]` ada.
4. Gate Studio GL (hanya bila `has-gl` dan bukan `gl-lost`): drag `[data-studio-drag]` mengubah screenshot clip viewer (atau posisi `.studio-spot`), klik `.studio-spot` membuka `[data-studio-card]` dengan teks, klik yang sama menutup, Escape menutup, keyboard Enter membuka. (Ini menutup keterbatasan uji lokal Termux yang sering `gl-lost`.)
5. Pertahankan gate lama (`hideOk`, kontras, overflow, 0 error/external, 44px, fonts, GL `has-gl` tanpa `gl-lost`). Workflow `audit` harus tetap **hijau**; catat hasil + nomor run di `PROGRESS.md`.

**Ringkasan full sweep lokal (di luar GL yang tidak stabil di Termux):**
- **LULUS** routing `/`, `/studio`, `/atelier`, deep-link asing → `lost`, title+meta+`aria-current`+fokus `h1`, history back/forward, wordmark, footer links + Back to top, skip link (Tab pertama, outline), `role=dialog`/`aria-modal`, fokus trap overlay + drawer.
- **LULUS** Showcase desktop 1440 & mobile 375: 22 bab aktif berurutan (`intro`, 5 model × 4 bab, `finale`), 4 intertitle, HUD 5 nama model + readout, rail track 01–05, tema berubah (7 nilai `--field`), tanpa overflow; coda 4 beat + readout + CTA (`/studio`, `/atelier`, `#top`) + link CTA berfungsi; 0 error aplikasi.
- **LULUS** Atelier 1440 & 375: 14 beat (`hero`, `01`–`06`, `e0`–`e6`), HUD 6 tahap berurutan, readout regulasi (RATE/AMPLITUDE/BEAT ERROR), ghost year 2026/2031/2040/2055/2076, `is-fifty` + tema epilog, 1 bab aktif tiap saat, tanpa overflow. Reduced-motion: dokumen statis 14 bab terlihat, stage `static`, tanpa overflow.
- **LULUS** Studio (1440 & 375): 5 tab model + harga beda ($2,850–$5,800), opsi varian mengubah `aria-pressed` + harga + `data-reserve-price` + localStorage, varian independen per model & bertahan saat pindah tab/reload, Reset hanya merusak varian model aktif, Reserve → tray + drawer, reservasi varian sama menambah qty (tanpa duplikat), qty clamp 1..3, Copy summary → teks `1 × Depth — COBALT · ABYSS · STEEL BRACELET — $3,650` + `Subtotal: $3,650` + status "Copied.", Request reservation → `mailto:reserve@meridian.example` draft berisi item + subtotal (tidak meninggalkan situs), Clear tray → kosong + `localStorage` `[]` + empty state, link "Open the studio →" dari drawer kosong rute ke `/studio` + drawer tertutup, Esc/scrim/Continue/tombol Close menutup, fokus trap + fokus kembali ke Reserve, swipe handle mobile menutup drawer, localStorage korup → fallback default tanpa error, fallback `no-gl` (pesan + blueprint + tab/opsi/Reserve tetap jalan), hotspot (GL): 44×44, buka/tutup card via klik yang sama, pindah hotspot ganti isi, Escape & keyboard Enter, pindah tab reset card.
- **LULUS** JS-off: dokumen teks terbaca (9000 char), `h1` ada, tanpa request eksternal.
- **Catatan:** rotasi drag/kanvas GL dan screenshot WebGL tidak bisa diverifikasi reliabel di Termux lokal (context `gl-lost` sering muncul saat pointer bergerak/screenshot); verifikasi drag dilakukan lewat gate CI butir 4 di atas. Hotspot DOM sudah terbukti berfungsi lokal.

---

## §25c Audit ultra-teliti (2026-12-26) — 1 bug P1 baru (Studio varian basi) + 1 gap P1 (fly-through) + 2 P2 (accent & model terpilih) + P3

**Status kode diaudit:** `main == origin/main == 139afbb` (belum ada fix §25/§25b). Semua temuan §25, §25b, §25c dikerjakan sekaligus dalam satu batch.

**Yang sudah diverifikasi LULUS di audit ini (jangan diubah):**
- **Copy 100% cocok spec:** seluruh string backtick V2.4/V2.7–V2.9/V2.17/V2.18/V2.19 ada persis di `index.html`/`src/config/*` (kecuali string dinamis yang memang dihitung: `LUNAR CYCLE …` dan formula prose Coda). Hotspot 5 model, intertitle, cue `FIFTY YEARS LATER ↓`, `50 YEARS · 3 SERVICES · 0 BATTERIES · STILL TICKING`, `Back to the collection →`, meta title/desc semua cocok.
- **Layout Showcase:** blok `data-layout` di `index.html` cocok dengan tabel V2.4 dan array `LAYOUTS` (intro/finale `center`, pola 5 model identik).
- **Readout Atelier:** logika `atelier.js` cocok spec — di p≈0.635 → `RATE +09` / `AMPLITUDE 240°` / `BEAT ERROR 0.6`; p≈0.765 → `+00` / `284°` / `0.0 ms`; cabang reduced & ghost year/epilogue benar.
- **P2-B dibatalkan (bukan bug):** `gl/worlds/wrist.js` memakai `const v = reduced ? 1 : c` + `applyCamera(reduced ? POSES[3] : cameraFor(v))`, jadi reduced-motion memang selalu menampilkan pose settle.
- **A11y Studio (DOM):** tidak ada id duplikat, semua button punya nama, tidak ada link tanpa teks/href, 1 `h1`; CTA Coda tidak bisa difokus saat tersembunyi di atas; skip link → fokus `#page-title`; reduced-motion `/` & `/atelier` konsisten (14 bab tampil statis).
- **Catatan lingkungan:** Chromium Termux `no-gl`, jadi verifikasi material/fly-through WAJIB lewat gate CI (GL) di bawah.

### P1-D — Tab Studio ganti model tanpa `applyVariant` → jam 3D memakai material varian model sebelumnya

**Bukti/kode:** `src/ui/studio.js` handler klik tab (~baris 91–99) hanya `current = b.dataset.model; getWorld()?.select?.(current); renderPanel();` — tidak memanggil `applyVariant`. `enter()` juga hanya `select`. `applyVariant` hanya dipanggil saat `tick()` pertama kali bind world (baris ~178) dan saat `subscribe('variant')` (baris ~210). Di `src/gl/worlds/studio.js`, `mats.steelBrushed`, `mats.enamel`, `mats.rehautMat`, `mats.dialPrint`, `mats.bridge`, `ud.bezelMat`, dan material strap adalah **pool bersama**; `select(id)` hanya mengatur visibility + dissolve. Akibatnya: atur Origin → Case Warm Gold + Dial Midnight, lalu klik tab Depth → Depth tampil dengan case emas/dial midnight padahal panel menunjukkan default Depth. `mats.enamel`/`mats.bridge` juga tidak di-reset untuk model yang tidak punya grup `dial` (Veil tidak punya grup dial) / `bridges`.

**Fix:**
1. Di `src/ui/studio.js` buat helper `syncWorld()`: `const w = getWorld(); w?.select?.(current); w?.applyVariant?.(current, variantOf(current));` Panggil di: handler klik tab (setelah `renderPanel()`), `enter()`, `select(id)`, dan `tick()` saat world baru bind.
2. Di `gl/worlds/studio.js` `applyVariant(id, v)`: reset eksplisit nilai default pool untuk grup yang tidak dimiliki model (enamel/rehaut/dialPrint → default seperti `materials.js`/`watch.js`; bridge → default; strap → `mats.leather` + `ud.strapHex` default), supaya `A(modified) → B(default) → A` tidak membawa sisa warna.
3. Verifikasi: (a) non-GL DOM: `aria-pressed`, harga, panel, localStorage tetap benar; (b) GL lewat gate CI butir 6 (reduced-motion agar deterministik).

### P1-E — Fly-through `/`↔`/studio` belum ada (gap V2.16 matriks + DoD V2.13)

**Bukti/kode:** `gl/router.js` `modeFor('showcase','studio') === 'fly'`, `play('fly')` memanggil `active.fly(state.p)`, swap pada `p ≥ 0.32`, durasi 0.7s. Tapi `src/gl/worlds/showcase.js` `fly() {}` kosong; `src/gl/worlds/studio.js` `fly(t) { settle = t; }` hanya mengubah jarak kamera 5%; `atelier.js`/`wrist.js` kosong. Tidak ada gerakan kamera menuju jam terpilih, tidak ada jaminan jam yang sama/varian sama saat swap → transisi praktis hanya fade DOM.

**Fix minimal yang kredibel (tanpa library baru, tanpa rewrite arsitektur):**
1. **Shared selection** (lihat P2-C): modul kecil `src/core/session.js` (atau di `ui/store.js`, in-memory): `getSelected()` / `setSelected(id)` default `'origin'`. Showcase menulis selected saat model aktif berubah (`modelAt` di `onUpdate`); tab Studio & `enter()` menulis/membaca selected.
2. **Envelope bersama** di `gl/router.js` atau util: untuk `p` mentah 0→1 dengan swap di 0.32, `k = smoothstep(0,1, p < 0.32 ? p/0.32 : (1 - (p-0.32)/0.68))` → `k`: 0→1 (fly-in, world lama) lalu 1→0 (settle, world baru). `onComplete` sudah memanggil `fly(0)`.
3. **`gl/worlds/showcase.js` `fly(t)`:** saat `k>0`, override pose kamera scroll-driven dengan pose "terbang menuju jam model terpilih": ambil framing model terpilih saat ini (posisi/layout chapter/model yang sedang aktif), dekatkan kamera/subjek dengan faktor jarak `1 − 0.34·k` (tetap ≥ 1.2 dari bounding), rotasi yaw ringan menuju pose 3/4 studio; `fly(0)` langsung memulihkan state normal. Pastikan `update()` memakai override saat `flyK>0`.
4. **`gl/worlds/studio.js` `fly(t)`:** ganti `settle=t` dengan faktor jarak yang sama `1 − 0.34·k` (clamp jarak ≥ 3.6 atau ≥ 1.2 bounding) + yaw mulai dari pose 3/4 (`~0.5 rad`) lalu settle ke idle saat `k→0`. Karena swap terjadi di puncak `k=1` dan studio sudah menerapkan model + varian terpilih (P1-D/P2-C), jam yang tampak saat swap adalah model & varian yang sama dengan framing dekat yang serupa → terasa sebagai satu fly-through kamera + jam yang sama.
5. Prefetch world `studio` saat idle di `/` (opsional, agar swap tidak tertunda dynamic import) — atau andalkan `gl.prefetch('studio')` setelah GL boot di showcase.
6. Reduced-motion: tetap cut/fade (tanpa fly) — jangan ubah cabang `if (scroll.reduced)`.

**Acceptance:** klik header `Studio` dari `/` (di model apa pun) → selama ~700ms kamera zoom/fly ke jam model tsb lalu masuk Studio dengan model & varian sama; arah balik juga; tidak ada error konsol; reduced-motion selesai cepat tanpa fly.

### P2-C — Alur "model terpilih" `/`↔`/studio` + reset scroll belum diimplementasikan (V2.16)

**Bukti/kode:** `src/router.js` `swapTo` selalu `scroll.scrollTo(0, { immediate: true })`; tidak ada state model terpilih; `src/story/showcase.js` tidak menyimpan model aktif; `src/ui/studio.js` `current` lokal `'origin'` tidak tersinkron; `initIndexOverlay` tidak punya `onJumpModel` (P1-B). Spec V2.16: `/`→`/studio` membawa model terpilih (default 01 Origin bila belum ada); `/studio`→`/` scroll di-reset ke model terpilih di showcase (`S+0.002`, tapi pakai target P2-A `start + 0.02` agar langsung masuk bab 1); `/` menyimpan model terakhir; Back/Forward memakai alur yang sama.

**Fix:**
1. Implement `session.js` (`getSelected/setSelected`) sesuai P1-E butir 1; validasi id dengan `STUDIO` (`byId`).
2. Showcase: di `onUpdate`/`onProgress`, saat `modelAt(p)` berubah → `setSelected(MODELS[i].id)` (hanya saat route showcase aktif; jangan menimpa saat coda/finale; `modelAt` sudah mengembalikan model terdekat — pakai index). Bila belum pernah ada model terpilih → default `origin`.
3. Studio: `enter()` set `current = getSelected()` (bukan `current = current || 'origin'` yang mengabaikan pilihan baru dari Showcase), lalu `renderPanel()` + `syncWorld()`; klik tab → `setSelected(id)`; `select(id)` juga `setSelected(id)`.
4. `/studio`→`/`: di handler `meridian:route` untuk showcase, setelah `story.enable()` (timer 60ms yang sama) langsung lompat ke model terpilih: `story.scrollToModel(indexOf(getSelected()))` atau `scroll.scrollTo(MODELS[i].start + 0.02, { immediate: true })` lalu `story.setProgress(story.progress)` dan sync world/coda; pastikan tidak ada animasi Lenis yang mendarat di posisi lama dan `html` tidak punya `is-coda`. Untuk `popstate` ke `/` juga berlaku (karena lewat `navigate` → event route).
5. Jangan hapus perilaku ScrollTrigger refresh; pastikan setelah lompatan `.chapter.is-active[data-chapter^="<model>-"]` ada dan rail/HUD aktif. Untuk kembali ke `/` dari rute lain (atelier/studio) tanpa model pernah dipilih → `origin`.

### P2-D — `--accent` Studio tidak mengikuti model terpilih (V2.2 tabel tema + V2.17)

**Bukti:** `core/theme.js` `ROUTE_THEME.studio = 'studio'` → accent tetap `#A87C3B`; `applyTheme` hanya dipanggil di `swapTo`/`start`. Probe lokal 1440×900: klik 5 tab → `getComputedStyle(html).getPropertyValue('--accent')` selalu `rgb(168 124 59)` dan warna `.hero--studio .kicker` selalu sama.

**Fix + batasan kontras (WAJIB):**
1. Petakan accent Studio per model sesuai tabel tema V2.2: origin `#A87C3B`, depth `#58A6FF`, orbit `#D9B36C`, split `#FF4A1C`, veil `#2F6B66`. Saat `studio.enter()` / ganti tab / `select`, set `--accent` ke accent model tsb (field `#F1EFE9`, fg `#0D0E0C`, line/dim tetap tema studio). Saat meninggalkan Studio, `router.swapTo` sudah memanggil `applyTheme(ROUTE_THEME[to])`; jangan biarkan `leave()` menimpa tema rute tujuan.
2. **Kontras teks:** `--accent-text` bawaan `color-mix(in srgb, var(--accent) 70%, var(--fg))` di atas paper GAGAL 4.5:1 untuk depth (3.98:1) dan orbit (3.19:1). Di rute Studio set `--accent-text: color-mix(in srgb, var(--accent) 50%, #0D0E0C)` → hasil hitung: origin 7.90, depth 6.21, orbit 5.27, split 7.66, veil 10.37 (semua ≥4.5). Terapkan lewat CSS `html[data-route='studio']` atau variabel per model.
3. **Hover `.btn-primary`:** background `var(--accent)` + teks `var(--ink)`; untuk veil `#2F6B66` vs ink hanya 3.15:1. Tambah variabel `--accent-on` per model (`#F1EFE9` untuk veil, `#0D0E0C` untuk lainnya) dan pakai sebagai `color` saat hover/focus primary button di Studio; pastikan semua state teks yang terlihat ≥4.5:1. Accent non-teks (border, dot indikator) boleh tetap accent model; pertahankan ring `fg` agar dot tetap terbaca.

### P3 — Robustness (kerjakan bila memungkinkan, tidak blocking)
1. `src/ui/store.js`: sanitasi `tray` dari localStorage saat read — hanya simpan item array yang `modelId` valid di `STUDIO`, `variant` object dengan opsi valid, `qty` 1–3, `price` finite; buang yang rusak (sekarang item sampah di `meridian.tray.v1` bisa crash `drawer.render` di `byId(...).name`/`it.variant`).
2. `ui/indexOverlay.js` + `main.js`: klik `.index-tray` membuka drawer tetapi overlay indeks tetap terbuka (`html.index-open` tersisa; Esc menutup drawer lalu fokus kembali ke tombol di dalam overlay). Tutup overlay dulu saat Tray dibuka dari overlay; pastikan Esc hanya menutup modal teratas.
3. `gl/router.js` `setWorld`: tambah token request (`const my = ++worldTok; … if (my !== worldTok) return;`) agar dynamic import lambat dari navigasi lama tidak menimpa world lebih baru. `drawer.js` `fallbackCopy`: jangan append `<pre>`/tombol `Select` berulang saat copy gagal berkali-kali.
4. `src/story/atelier.js` + pembersihan rute: `html.is-fifty` tertinggal setelah keluar `/atelier` dari dasar halaman (probe: `/studio` → `js no-gl is-fifty lenis`). Hapus class scope-rute (`is-fifty`, `is-coda`, dan reset `is-ended` bila perlu) saat disable/route change; `is-coda` sudah tercakup P1-A.
5. Gate Studio GL: pastikan `.studio-card` saat terbuka tidak terpotong tepi kanan/bawah viewport (margin ≥8px) di 375 & 1440.

### Regression gate CI tambahan — §25c (wajib ditambahkan ke `tools/audit/run.mjs` / `analyze.py`)
6. **Studio varian (deterministik, konteks `prefers-reduced-motion: reduce` agar tanpa auto-rotate/dissolve):** load `/studio`, klik tab Depth, tunggu 400ms, screenshot clip `[data-studio-drag]` → baseline. Klik Origin, pilih opsi `case=gold` + `dial=midnight`, klik Depth, tunggu 400ms, screenshot clip → **harus sama** dengan baseline (mean abs diff ≤ 2/255; membuktikan tidak ada material basi). Klik Origin lagi → screenshot harus sama dengan screenshot Origin Warm Gold/Midnight yang diambil sebelumnya (varian bertahan). Ulangi juga non-reduced minimal: ganti tab → canvas clip berubah setelah dissolve 520ms dan `.studio-tab[aria-current="true"]` + panel + harga benar.
7. **Model terpilih round-trip:** di `/` scroll ke bab 1 model 03 Orbit (rail/Index), klik nav header Studio → `.studio-tab[aria-pressed="true"][data-model="orbit"]`, panel memuat `03 — ORBIT`, harga $3,600; klik nav Showcase → `.chapter.is-active[data-chapter^="orbit-"]` ada, `scrollY` dekat target, `html` tanpa `is-coda`, rail/HUD `opacity>0`. Lalu di Studio pilih tab 04 Split → Showcase → `.chapter.is-active[data-chapter^="split-"]`. Tanpa pilihan sebelumnya (fresh load) → Studio default Origin dan kembali ke `/` → `origin-1`.
8. **Accent Studio:** untuk tiap tab, `getComputedStyle(html).getPropertyValue('--accent')` = accent model; kontras warna `.hero--studio .kicker` terhadap `--field` ≥ 4.5:1; cek juga state hover `.btn-primary` (bisa via `page.hover` + computed color/background) ≥ 4.5:1; kembali ke `/` → `--accent` mengikuti tema model showcase.
9. **Fly-through:** dari `/` di bab model terpilih, klik nav Studio; screenshot clip kanvas di tengah area jam pada t≈0 dan t≈120–150ms setelah klik → gambar harus berbeda signifikan (kamera bergerak, bukan fade diam), selesai di `/studio` tanpa console error; arah balik `/studio`→`/` juga berbeda. Reduced-motion: tanpa fly, transisi selesai <400ms, fokus di `h1` rute tujuan.
10. Pertahankan gate §25b butir 1–5 dan semua gate audit lama; seluruh 7 viewport harus tetap hijau. Tambahkan cek `.studio-card` dalam viewport pada gate Studio GL.

**Langkah terakhir (wajib):** setelah semua fix §25 + §25b + §25c, `npm run build` + `node test/smoke.mjs`, push, tunggu workflow `audit` hijau, catat nomor run + ringkasan bukti di `PROGRESS.md`, lalu laporkan ke user. Untuk preview manual: `npx vite preview --port 4173 --host 127.0.0.1` (background) dan `cloudflared tunnel --url http://localhost:4173` bila perlu URL publik.

---

## §26 Audit ulang setelah fix §25/§25b/§25c (HEAD `5dd1578`, CI run `51956724709`) — **BELUM LULUS**: 1 regresi visual P1 (`.coda-hud` tampil di luar Coda)

**Hasil yang LULUS (pertahankan):**
- CI `audit` run `51956724709` hijau 7 viewport; artifact `audit-v4` diunduh & diperiksa ulang Director: `report.json` 339 titik, `violations []`, `overlapMax 0.0`, `minContrast 13.72`, 0 console error, 0 external, 0 overflow, 3 WOFF; 17 gate (§25b 1–5 + §25c 6–9 + P3 overlay/tray) semua lolos di p375 & d1440.
- Verifikasi independen lokal (preview build baru, Chromium): rail klik mouse + keyboard → `depth-1` / `orbit-1`; Index jump 375 → `veil-1`, overlay tertutup; `/`→`/studio` membawa model `orbit` + accent `rgb(217 179 108)`; 5 accent per tab benar (veil `--accent-on` = `#F1EFE9`); `/studio`→`/` mendarat `split-1`, rail/HUD opacity 1, tanpa `is-coda`; `is-fifty` bersih setelah keluar `/atelier`; coda bottom→top membersihkan `is-coda`/CTA; `html.is-coda` tidak nyangkut di reduced-motion; overlay→tray menutup overlay, Esc menutup tray & fokus kembali ke `index-btn`; 0 overflow horizontal; build 779 ms + smoke ok.
- Kode §25/§25b/§25c (P1-A/B/C/D/E, P2-A/C/D, P3, gate CI) sudah sesuai arah; tidak perlu dibongkar ulang.

### P1-F — `.coda-hud` (label `ON THE WRIST — 01 ORIGIN` / readout) tampil di Showcase non-Coda; menimpa H1 intro di mobile

**Bukti:**
- Artifact CI baru `p375-intro-full.jpg`: label `ON THE WRIST — 01 ORIGIN` mengambang menimpa judul intro `Time, without the noise.` (terlihat terpotong); `d1440-intro-full.jpg` & `d1440-finale-full.jpg` juga menampilkan label di bawah header padahal belum Coda (v7 tidak begini).
- Probe lokal 375×812, `/` fresh load:
  - normal: `.coda-hud` class `coda-hud` (tanpa `is-hidden`), `opacity:1`, `position:fixed`, rect top 74–127; overlap vertikal dengan H1 intro (106–164) = **20.86 px**; `.coda-label` opacity 1, `.coda-readout` opacity 0.
  - reduced-motion: `.coda-hud is-on`, label **dan** readout `opacity:1` di top, overlap H1 20.86 px.
  - Setelah scroll ke Coda lalu balik ke top, class baru menjadi `coda-hud is-hidden` (opacity 0) — jadi bug hanya terjadi saat initial render sebelum Coda pernah aktif.
- Penyebab: markup `.coda-hud` tidak punya class `is-hidden`; di `src/story/coda.js` `setActive(on)` punya guard `if (act === next) return;` **sebelum** toggle class. Nilai awal `act = false`; saat `enable()` memanggil `setActive(!!trigger.isActive)` = `false`, guard langsung return sehingga `hud.classList.toggle('is-hidden', true)` tidak pernah jalan. Bug lama v7 menutupinya secara kebetulan karena toggle `undefined` menambahkan `is-hidden`. Mode reduced juga menambah `hud.classList.add('is-on')` di `enable()`, sehingga readout ikut terlihat di top.

**Fix (wajib):**
1. Di `src/story/coda.js` `setActive(on)`: normalisasi lalu **selalu** toggle class sebelum guard callback:
```js
function setActive(on) {
  const next = !!on;
  html.classList.toggle('is-coda', next);
  hud.classList.toggle('is-hidden', !next);
  if (act === next) return;
  act = next;
  onActive?.(next);
}
```
2. Sebagai pertahanan ganda, tambahkan class awal `is-hidden` di markup `<div class="coda-hud is-hidden" aria-hidden="true">` (`index.html`). Pastikan saat Coda aktif (`isActive` / c≥0.92) `setActive(true)` menghapus `is-hidden`, dan `disable()` mengembalikannya.
3. Cek mode reduced: di top `/` `.coda-hud` harus `is-hidden` (opacity 0) meskipun `is-on` ada; saat `.coda` masuk viewport trigger `top bottom → bottom top` mengaktifkan dan menampilkan hud/readout; keluar dari Coda/route lain kembali hidden. `.coda-cta` reduced sudah benar (static, di dalam section, rect top ~29232 di 375).
4. Cek juga `html.is-coda` tetap bersih di top/finale/route lain (tidak ada regresi P1-A).

**Regression gate CI wajib (tambahkan ke `tools/audit/run.mjs` + `analyze.py`; jalankan di p375 & d1440, normal + reduced):**
- Gate 10 `coda-hud`:
  - fresh `/` di top: `.coda-hud` computed `opacity < 0.05` (atau `visibility:hidden`) dan tidak overlap dengan `.chapter--intro h1`/`.ch-text`; `.coda-label` tidak terlihat.
  - scroll ke finale (p≈0.93 dari story / bab finale aktif): `.coda-hud` masih hidden.
  - scroll ke Coda c≥0.65: `.coda-hud` opacity > 0.5, `.coda-readout` opacity > 0.5 (normal); di bottom: `.coda-cta.is-on`.
  - balik ke top: `.coda-hud` hidden lagi.
  - reduced top: `.coda-hud` hidden (`opacity < 0.05`) & `.coda-cta` rect di luar viewport; setelah scroll ke Coda: `.coda-hud` terlihat.
  - route `/studio` dan `/atelier`: `.coda-hud` tidak terlihat (view display none / opacity 0).
- Screenshot full-UI `*-intro-full.jpg`, `*-finale-full.jpg` (minimal p375 & d1440) harus bersih tanpa label `ON THE WRIST`; periksa visual sebelum lapor selesai.

**Langkah terakhir:** fix P1-F, `npm run build` + `node test/smoke.mjs`, push, tunggu workflow `audit` hijau (7 vp), update `PROGRESS.md` dengan nomor run + bukti gate 10, lalu lapor.

---

## §27 Verdict Final Audit Ulang §26 (HEAD `faa34eb`, CI run `51964272767`) — **LULUS**

- **Fix terverifikasi:** `src/story/coda.js` `setActive()` men-toggle `is-coda`/`is-hidden` sebelum guard callback; `index.html` `<div class="coda-hud is-hidden">`. Tidak ada perubahan lain di luar §26 (4 file: coda.js, index.html, run.mjs, analyze.py).
- **CI:** run `51964272767` **success**, 7 viewport hijau; artifact `audit-v4` diunduh & diperiksa ulang Director: `report.json` 341 titik, `violations []`, `overlapMax 0.0`, `minContrast 13.64` (≥4.5), 0 console error, 0 external, 0 overflow; 19 gate (g1–g10 + P3 overlay/tray) semua lolos di p375 & d1440.
- **Gate 10 `coda-hud` (p375/d1440):** top hidden opacity 0/labelVisible false/visibleOverlap 0/codaClass false; finale hidden; coda c≈0.68 visible, readout opacity 1, `is-coda` true; bottom visible + CTA on; back top hidden; reduced top hidden (CTA di luar viewport), reduced coda visible; `/studio` & `/atelier` hidden.
- **Verifikasi independen lokal (build + smoke 714 ms / `meshes: 111 triangles: 31816` ok; Chromium 375×812):** top normal `coda-hud is-hidden` opacity 0; coda70 `is-on` opacity 1 readout 1 `is-coda`; bottom CTA on; backtop hidden; reduced top opacity 0 (parent hidden), coda visible, backtop hidden; tidak ada label `ON THE WRIST` menimpa H1.
- **Cek visual artifact baru:** `p375-intro-full.jpg`, `p375-finale-full.jpg`, `d1440-intro-full.jpg`, `d1440-finale-full.jpg` bersih tanpa `.coda-hud`; intro heading utuh; `d1440-studio-full`/`coda-cta`/`at-e5` tetap sesuai.
- **Sisa opsional non-blocking (dari §24, dokumentasi saja):** selaraskan nama "MERIDIAN 01" di `package.json`/README/`LICENSE-TEMPLATE.md`, sebut `npm run audit` di README Checks, koreksi kalimat poster JS-off. Tidak memengaruhi produk/UX.
- **Status akhir:** seluruh temuan §25, §25b, §25c, §26 selesai & terverifikasi. MERIDIAN V2 **LULUS**, layak jual. Working tree hanya `HERMES_TASK.md` (milik Director).

---

## §28 Fase A — "Maison Archive": Art Direction, Identitas, Wrist Shot, Atelier & Motion Overhaul

Load skill: `awwwards-master-director`, `ui-ux-pro-max`, `frontend-design`, `threejs-fundamentals`, `threejs-geometry`, `threejs-materials`, `threejs-lighting`, `threejs-animation`, `threejs-textures`, `threejs-performance`, `gsap-framer-scroll-animation`, `lenis-smooth-scroll`, `web-design-guidelines`.

### 0. Stack & Batasan Keras
- Stack terdeteksi: **Vite + HTML statis + Vanilla JS + Three.js + GSAP ScrollTrigger + Lenis**; font self-hosted; tanpa backend/payment/analytics/audio; tanpa aset eksternal saat runtime (0 request ke domain luar).
- **Tujuan §28:** naikkan MERIDIAN dari "modernist gallery tech-brutalist" menjadi **rumah jam tangan editorial-luxury kelas Awwwards**: tipografi serif display, identitas wordmark/monogram, palet archival brass, hero asimetris, wrist shot sinematik yang meyakinkan, atelier yang terbaca sebagai proses pembuatan jam, dan motion yang terkurasi.
- **Jangan ubah:** rute (`/`, `/studio`, `/atelier`, lost), struktur 5 model × 4 bab + finale, Coda 4 beat + CTA, Atelier 6 bab + Fifty Years On, seluruh copy string (kecuali perubahan brand yang diizinkan di §28.1), logika tray/reserve/harga/varian/hotspot, perilaku zero-input Showcase/Atelier, `prefers-reduced-motion`, a11y, dan **semua gate audit lama g1–g10 + P3**. Gate lama hanya boleh diperluas, tidak boleh dilonggarkan/dihapus.
- **Jangan sentuh** `HERMES_TASK.md`. Jangan menambah runtime dependency baru; font baru harus self-hosted di `public/fonts/` dengan lisensi OFL tersimpan.
- Setelah selesai: `npm run build` + `node test/smoke.mjs` + `npm run audit` lokal bila memungkinkan, commit & push, pastikan workflow `audit` hijau, lapor nomor run + artifact + URL preview publik.

### 1. Arah Seni "Maison Archive"
Konsep: **vitrin galeri terang + arsip maison jam tangan**. Kertas tulang hangat, tinta hampir hitam, kuningan terbakar (brass) sebagai aksen tunggal, serif Didone untuk headline, grotesk untuk UI, mono untuk data teknis. Jam tetap menjadi patung utama; tipografi terasa seperti katalog lelang/maison, bukan landing page SaaS.

#### 1.1 Palet (wajib, verifikasi kontras ≥4.5:1)
Perbarui `src/core/theme.js` (`RAW`), `src/styles/base.css` (`--paper`, `--ink`, `--accent`), `index.html` `theme-color`, dan semua warna 3D hardcoded `#FF4A1C`/`0xff4a1c` (termasuk `TURN_FX` di `src/gl/worlds/showcase.js`) agar ikut palet baru.

| Tema | field | fg | accent | Catatan |
| --- | --- | --- | --- | --- |
| origin / studio / finale / lost | `#EFEAE0` | `#12110E` | `#A67C3B` | brass terbakar; `accentOn` = ink (5.01:1) |
| depth | `#061A33` | `#EAF0F8` | `#58A6FF` | glacier blue; `accentOn` = ink (7.47:1) |
| orbit | `#0A0D1C` | `#ECEAE2` | `#D2AE6B` | moon gold; `accentOn` = ink (9.00:1) |
| split | `#ECE7DC` | `#12110E` | `#B23A22` | oxblood balap, **bukan** oranye neon; `accentOn` = paper (4.97:1) |
| veil | `#F1F0EB` | `#10110F` | `#2F6B66` | teal tua; `accentOn` = paper (5.13:1) |
| atelier / fifty | `#E9E2D2` | `#15130F` | `#7E5A22` | brass tua; `accentOn` = paper (5.19:1) |

- `--accent-text` tetap `color-mix(in srgb, var(--accent) 50%, var(--fg))`; semua kombinasi `fg/field` dan `accent-text/field` di tabel di atas ≥7:1.
- Ganti juga `--paper`/`--ink` root ke `#EFEAE0`/`#12110E`. Hapus sisa oranye neon dari CSS/JS/3D. `--accent-on` harus mengikuti `accentOn()` yang ada (cek ulang jika ada perubahan luminance).

#### 1.2 Tipografi
- Tambah **Bodoni Moda** (OFL, variable weight) self-hosted: ambil file WOFF2 Latin variable (mis. via `npm pack @fontsource-variable/bodoni-moda` di folder temp, ambil `files/*latin*wght-normal.woff2`; opsional italic untuk nomor bab) → simpan sebagai `public/fonts/BodoniModa-Variable.woff2` (+ `BodoniModa-Italic-Variable.woff2` bila ada) dan `public/fonts/OFL-BodoniModa.txt`. Jangan memuat dari Google Fonts/CDN saat runtime.
- `src/styles/fonts.css`: `@font-face` Bodoni Moda (`font-weight: 400 900`, `font-display: swap`, `unicode-range` Latin sama seperti Archivo). `index.html`: preload WOFF2 roman.
- Token:
  - `--font-display: 'Bodoni Moda', 'Times New Roman', Georgia, serif;`
  - `--font-body: 'Archivo', 'Helvetica Neue', Arial, sans-serif;`
  - `--font-mono: 'IBM Plex Mono', ui-monospace, monospace;`
- Peran: **Bodoni Moda** untuk H1/H2/`.ch-h`/`.page-title`/`.foot-mark`/nama model Studio/angka besar dekoratif; **Archivo** untuk body, nav, tombol, kontrol, paragraf; **IBM Plex Mono** hanya untuk readout, label teknis, kicker, nomor/index.
- Gaya display: **sentence case** (hapus `text-transform: uppercase` pada `.display`/`.ch-h`/`.page-title`), `font-weight: 500–600`, `line-height: 0.95`, `letter-spacing: -0.02em`, `font-optical-sizing: auto`, ukuran `--h1-size: clamp(3.4rem, 10.5vw, 10.5rem)`, `--h2-size: clamp(2.2rem, 5.2vw, 5.2rem)` (mobile `.ch-h` `clamp(2rem, 8.6vw, 3.1rem)`). Hapus `font-variation-settings: 'wdth' 125` dari display serif; pertahankan Archivo body di `wdth 100`.
- Kicker/label: mono 0.68–0.74rem, tracking 0.12em, warna `--accent-text`; jangan menambah eyebrow dekoratif baru. Body: Archivo 1rem–1.125rem, line-height 1.55, max 44ch.

#### 1.3 Identitas & Wordmark
- Buat monogram **MERIDIAN**: SVG inline (lingkaran tipis ganda + garis meridian vertikal + huruf M serif) ukuran 28–30px; wordmark = monogram + `MERIDIAN` (Bodoni Moda, tracking 0.10–0.14em, ~1.35rem) + tag kecil `HORLOGERIE` (mono 0.55rem, tracking 0.18em). Ganti markup `.wordmark` di `index.html`; pertahankan `href="/" data-link` dan area klik ≥44px.
- Ganti `public/favicon.svg` dengan monogram yang sama (lingkaran + M, memakai warna ink/brass) dan update `<link rel="icon">` tetap.
- Konsistensi terlihat: hapus label `FIVE` di header dan `MERIDIAN 01` di poster SVG (`index.html` baris ~175) → `MERIDIAN`; pertahankan `MERIDIAN — FIVE PIECES · ONE HOUSE` dsb. di copy bab. Footer `.foot-mark` pakai Bodoni Moda huruf besar/kecil sesuai selera editorial; jangan ubah disclaimer fiksi.
- Header: tinggi 72px desktop / 60px mobile; hairline bawah; saat `is-scrolled` beri backdrop `color-mix(in srgb, var(--field) 86%, transparent)` + `backdrop-filter: blur(12px)`; nav pakai Archivo 0.72rem tracking 0.08em, underline brass saat aktif/hover. Tray & Index button tetap 44px tap target dan label sama.

### 2. Fase 1 — Design System & Shell
File: `public/fonts/*`, `src/styles/fonts.css`, `base.css`, `index.html`, `src/core/theme.js`, `src/ui/header.js` (bila perlu), `public/favicon.svg`, `src/config/site.js` (hanya bila perlu).
- Terapkan token palet + tipografi + wordmark + favicon + header/footer di atas.
- Rapikan komponen global: `.kicker`, `.mono`, `.arrow-link`, `.tray-btn`, `.index-*`, focus ring (`outline: 2px solid var(--accent-text)` di field terang, offset 3px), selection, grain (tetap halus, jangan mengganggu teks), poster SVG (ikuti CSS vars / warna baru, label `MERIDIAN`).
- Pastikan semua teks tetap kontras ≥4.5:1 di 6 tema; tombol dengan `--accent` memakai `--accent-on` untuk teks/ikon.

### 3. Fase 2 — Showcase, Hero Editorial & Studio
File: `src/styles/showcase.css`, `src/styles/base.css`, `src/styles/studio.css`, `index.html` (hanya struktur dekoratif/kelas, bukan copy), `src/gl/worlds/showcase.js`, `src/gl/keyframes.js`, `src/gl/models/*.js`, `src/gl/materials.js`, `src/gl/env.js`, `src/ui/studio.js` (hanya styling/hook bila perlu).

#### 3.1 Hero / Intro (desktop + mobile)
- **Desktop (≥900px):** ganti layout center menjadi **editorial split asimetris**: kolom kiri `x = var(--pad-x)` sampai ~44vw berisi kicker, H1 serif 3 baris ("Time, / without / the noise."), sub, cue, strip model; jam besar di kanan (pusat visual ~62–66% lebar, ~48% tinggi, tinggi subjek ~52–58% viewport) dengan ruang napas, tidak menabrak teks. Kamera `POSES.intro` di `showcase.js` disesuaikan (`nt`/`fill`) agar jam masuk zona kanan; jangan mengubah `LAYOUTS` bab lain kecuali penyesuaian fill kecil.
- **Mobile (<900px):** susun vertikal: copy rata kiri (bukan center) di atas, jam besar di bawah (lebar subjek ~62–68% viewport, center ~62% tinggi layar), tidak terpotong, tidak overlap teks.
- Detail editorial hero: garis vertikal brass tipis di kiri copy desktop; scroll cue dengan garis vertikal + titik brass berdenyut halus (hormati reduced-motion); nomor edisi kecil `N° 01 — 05` di sudut kanan bawah desktop (dekoratif `aria-hidden`, bukan copy bab). Jangan menambah teks marketing baru yang panjang.
- Perbesar skala jam di bab Showcase desktop +8–12% (tune `fill`/`nt` per model) agar terasa hero-scale, tetap lolos overlap gate di 7 viewport. Pertahankan urutan layout kiri/kanan/bawah/corner/center.
- Chapter typography: `.ch-h` Bodoni Moda; `.ch-num` besar dekoratif pakai Bodoni italic/low-opacity; kicker + hairline brass; body max 44ch. Jangan mengubah copy.

#### 3.2 Material & Lighting Pass (5 model)
- Refine `src/gl/env.js` + `materials.js`: env `bright` lebih warm gallery (key hangat, rim dingin halus), `deep` biru dalam, `night` indigo; tambah kontras mikro pada brushed/polished steel, applied indices, crystal AR sheen, enamel depth; pastikan 5 model tetap siluet berbeda dan tidak "plastik".
- Partikel dissolve `TURN_FX`: ganti warna oranye `0xff4a1c` → oxblood/brass sesuai palet; efek lebih ember/liquid, bukan konfeti; jaga performa (jumlah partikel tidak naik signifikan).
- Jangan mengubah logika scroll/keyframe sampai gate overlap/scroll gagal; kalau mengubah `POSES`/`LAYOUTS`, update `test/smoke.mjs` bila perlu.

#### 3.3 Studio Restyle (fungsi tetap)
- `Make it yours.` jadi H1 serif editorial (boleh 2 baris), jam lebih besar di kiri-tengah, panel kontrol kanan dengan hairline & spacing lega; nama model + harga pakai Bodoni Moda untuk nama, mono untuk harga; swatch/option tetap ≥44px; tombol Reserve pakai brass + `--accent-on`; perbaiki ruang kosong tengah yang sekarang berlebihan. Mobile tetap stack; semua gate g3/g4/g6/g7/g8/P3 harus tetap hijau.

### 4. Fase 3 — Coda "On the Wrist" Rebuild (P0 visual)
File: `src/gl/models/wrist.js`, `src/gl/worlds/wrist.js`, `src/styles/showcase.css` (bila perlu).
Masalah sekarang: lengan tampak seperti tabung hitam dengan ujung blob krem blur; keepers/clasp tampak melayang; komposisi belum sinematik. Rebuild menjadi **tailored sleeve + shirt cuff + wrist**:
- **Wrist/forearm:** profil lathe anatomis (taper dari pergelangan ~0.98 ke lengan ~1.25, panjang ~5.2 unit, ellipse ratio ~1.23/0.60), material `MeshPhysicalMaterial` warna warm-neutral `#B9896C`, roughness ~0.58, sheen 0.35 (`sheenColor #E8C3A6`), bump/noise halus procedural; ujung potong fade ke `--field` seperti shader sekarang. Tidak ada jari/tangan; crop di tengah lengan.
- **Shirt cuff:** ring manset katun bone `#EFEAE0` di pergelangan (lebar ~0.75 unit, tebal ~0.10) dengan jahitan tepi (torus/box tipis) + bump tenun halus, sedikit overlap terbuka; posisikan di antara sleeve dan jam.
- **Sleeve:** lengan jas wol charcoal `#1B1C1A` (roughness ~0.95, bump twill/rib halus), diameter sedikit lebih besar dari lengan, memanjang ke kanan/bawah dan fade ke field; bukan tabung hitam glossy.
- **Strap, keeper, clasp:** strap kulit dengan stitching tepi; **keeper menempel pada strap** (posisi di kurva strap, bukan mesh lepas); buckle/tang di sisi bawah pergelangan, duduk rata di strap; tidak ada part yang melayang. Caseback menempel di atas pergelangan (tidak ada gap).
- **Koreografi Coda (pertahankan ambang BND & logika HUD/CTA):**
  - Beat 0 (`Precision, before it becomes one piece.`): jam exploded rapi di atas kertas, parts sejajar sumbu dengan jarak bersih, tanpa wrist.
  - Beat 1 (`Then it becomes a watch.`): wrist + cuff + sleeve naik dari kanan-bawah, jam merakit di pergelangan.
  - Beat 2 (`It closes the way a good door does.`): strap melilit, keeper meluncur, buckle menutup rata.
  - Beat 3 (`Turn it to the light.`): pose final 3/4 macro: pergelangan diagonal keluar kanan, watch face besar (~36–42% tinggi viewport desktop) di kanan-tengah, copy kiri; sapuan cahaya hangat tipis melintasi crystal/indices (directional light sweep + glint halus, tanpa postprocessing berat). Mobile: jam+wrist di atas (~50% tinggi), copy di bawah.
  - `reduced-motion`: langsung pose final statis (tanpa exploded/strap/light sweep), gate g9/g10 tetap hijau.
- Ekspor/nama mesh yang jelas (`forearm`, `cuff`, `sleeve`, `keeper-0`, `keeper-1`, `buckle`, `clasp`) untuk assertion smoke. Jaga budget mesh/triangle.

### 5. Fase 4 — Atelier Visuals & Epilogue
File: `src/gl/worlds/atelier.js`, `src/gl/models/origin.js`, `src/gl/materials.js`, `src/gl/env.js`, `src/styles/atelier.css`.
- **Bench environment:** permukaan meja kerja/drafting paper procedural (grid halus, arcs, grain), bayangan kontak lembut, vignette paper; pencahayaan hangat; jangan mengganggu keterbacaan copy (halo field tetap ada bila perlu).
- **Bab 01 — It begins as a line:** sketsa wireframe case/crystal/dial tergambar progresif di kertas drafting, dengan arc kompas & hatch pensil halus; label proyeksi tetap.
- **Bab 02 — Steel arrives as a billet (P0):** saat ini terlihat seperti piringan/rotor melayang. Ganti visual menjadi **billet baja silinder tebal ber-chamfer (stempel 316L) di bawah press ram, di atas die/case blank**; billet turun & tertekan menjadi case ring 42mm ber-bevel, ada contact shadow. **Sembunyikan movement/rotor/dial/hands/strap sampai bab 04**; yang terlihat hanya billet + press + die + case blank + meja. Screenshot `d1440-at-02-full.jpg` harus terbaca jelas sebagai penempaan case, bukan jam terbongkar.
- **Bab 03 — enamel:** copper dial blank + kolam enamel basah glossy, tiga pulse firing (glow hangat/kiln ring) mengubah wet → bone, indices muncul; tanpa part melayang.
- **Bab 04 — 214 parts:** movement dirakit berurutan (main plate → gear train → barrel → escapement → bridges → jewels/screws → rotor), tiap grup konvergen rapi; tidak ada clipping.
- **Bab 05 — timing machine:** movement di fixture timing, ring kuningan konsentris/paper strip, escapement berdetak; readout DOM tetap.
- **Bab 06 — hands & case close:** hands terpasang, caseback menutup, strap melilit; komposisi hero.
- **Fifty Years On (P0):** perbaiki **keeper/buckle yang melayang** di kiri strap (terlihat di `d1440-at-e5-full.jpg`): keeper membungkus strap, buckle/tang duduk di strap, tidak ada kotak lepas. Tambah patina (leather gelap, steel warm, dial aged, scratch halus) + raking light hangat; pertahankan `is-fifty`, ghost year, readout, dan copy.
- Semua bab tetap scrub-linked; mobile framing & overlap gate harus hijau.

### 6. Fase 5 — Motion Choreography
File: `src/styles/motion.css`, `src/ui/*` (bila perlu), `src/main.js`, `src/gl/worlds/*`, `src/story/*`.
- **Hero load sequence** (sekali per load, non-blocking, total ≤1.6s, tidak menunda interaksi/gate): wordmark + rule header masuk, H1 line-mask reveal (split per baris; textContent & a11y tetap; `prefers-reduced-motion` → langsung tampil), sub/cue stagger 80–120ms, kamera jam settle halus dari sedikit lebih jauh ke pose hero. Tidak boleh ada overlay yang menghalangi klik atau membuat screenshot audit menangkap state setengah jadi.
- **Chapter reveal:** hanya chapter aktif: hairline/kicker draw, H1 line-mask reveal (`translateY(110%)→0`, 520–600ms, stagger 70ms), body fade 100ms kemudian; keluar cepat. Selesai ≤650ms setelah chapter aktif; jangan biarkan heading `opacity:0`/`visibility:hidden` saat chapter aktif (gate overlap & screenshot).
- **Micro-interaction:** underline nav sweep, monogram hover (garis meridian berputar/bergeser halus), link/button hover fill brass dengan teks `--accent-on`, tray drawer slide, fokus keyboard jelas.
- **Route transition:** pertahankan fly-through `/`↔`/studio`; tambahkan editorial wipe halus (dua hairline brass atas-bawah atau fade field 360ms, `pointer-events:none`) untuk rute lain; **reduced-motion tetap instan** (<400ms, gate g9) dan router state tidak boleh menunggu animasi.
- Jangan menambah library scroll/motion baru; gunakan GSAP/Lenis yang sudah ada. Jangan membuat custom cursor.

### 7. Audit, Gate & Smoke
File: `tools/audit/run.mjs`, `tools/audit/analyze.py`, `test/smoke.mjs`.
- **Font gate:** `analyze.py` wajib memeriksa `Bodoni Moda` termuat (selain Archivo & IBM Plex Mono), tidak ada face error, dan `woff` menyertakan `BodoniModa-Variable.woff2`; preload di `index.html`.
- **Gate 11 — Identity & Theme (`g11-identity`)** untuk p375 & d1440:
  - `document.fonts.check('16px "Bodoni Moda"') === true`; computed `font-family` pada `h1`/`.ch-h` mengandung `Bodoni Moda`.
  - Wordmark mengandung SVG monogram + teks `MERIDIAN`; tidak ada teks terlihat `MERIDIAN FIVE` / `MERIDIAN 01` di header/poster; favicon.svg memuat monogram (bukan file kosong).
  - Semua tema di `THEMES`: kontras `fg` vs `field` ≥4.5:1, `accentOn(accent)` vs `accent` ≥4.5:1, `--accent-text` vs `field` ≥4.5:1; tidak ada `#FF4A1C`/`0xff4a1c` tersisa di CSS/JS terkirim (cek grep build atau source).
- **Gate lama:** g1–g10 + P3 tetap lengkap dan hijau di 7 viewport; overlap ≤0.5%, minContrast ≥4.5, 0 error/external/overflow, 3 font family termuat.
- **Smoke (`test/smoke.mjs`):** tambah uji `createWrist` (dengan material stub) — mesh bernama `forearm`, `cuff`, `sleeve`, `keeper`, `buckle`/`clasp` ada; bounding box keeper/buckle berada di dalam envelope strap/wrist (tidak melayang); tidak ada NaN; update budget mesh/triangle total (tetap wajar, mis. <260 mesh / <450k tris). Pastikan `portrait framing ok` tetap lolos setelah pose hero baru.
- **Screenshot artefak:** pastikan CI menyimpan full-UI JPEG minimal untuk `intro`, `coda-3` (final), `coda-cta`, `at-02`, `at-03`, `at-05`, `at-e5`, `studio` pada p375 & d1440 (tambahkan `full` flag bila belum). Director akan mengaudit visual ini + artefak CI.

### 8. Kriteria Selesai (Definition of Done)
1. Build sukses, smoke sukses, workflow `audit` hijau 7 viewport dengan `violations []`; g1–g11 + P3 lolos.
2. Tidak ada request eksternal; 0 console error; 0 horizontal overflow; tidak ada font error; build JS gzip wajar (target ≤180 kB, tidak lebih dari +20% dari 150 kB sekarang).
3. Visual (dinilai Director dari artefak CI + preview): hero editorial split terasa seperti cover maison; headline serif Bodoni Moda konsisten; wordmark/monogram/favicon baru terpasang; Coda terbaca jelas sebagai lengan berjas + manset + jam (bukan tabung), tanpa part melayang; Atelier bab 02 terbaca sebagai billet ditekan menjadi case (bukan rotor/piringan), bab 03–06 bersih, epilogue tanpa keeper/buckle melayang; motion halus, tidak ada heading hilang/terpotong; mobile rapi.
4. Semua fungsi lama tetap: zero-input Showcase/Atelier, Studio varian/harga/hotspot/tray, rail/Index, round-trip, reduced-motion, 404, a11y, copy string.
5. Commit terpisah per fase (identitas, showcase/studio, coda, atelier, motion, audit) dan push; `HERMES_TASK.md` tidak diubah.

### 9. Langkah Terakhir (Wajib)
Setelah kode selesai dan build sukses:
1. **Server lokal:** hentikan preview lama bila perlu, lalu jalankan `npx vite preview --host 127.0.0.1 --port 4173` di latar belakang; verifikasi `curl -sI http://127.0.0.1:4173/ | head -1` → 200.
   ```bash
   cd ~/meridian
   npm run build && node test/smoke.mjs
   (nohup npx vite preview --host 127.0.0.1 --port 4173 > /data/data/com.termux/files/usr/tmp/opencode/preview.log 2>&1 & echo $! > /data/data/com.termux/files/usr/tmp/opencode/preview.pid)
   sleep 2 && curl -sI http://127.0.0.1:4173/ | head -1
   ```
2. **Tunnel publik:** jalankan cloudflared di latar belakang, tunggu URL `https://*.trycloudflare.com` muncul di log, laporkan URL tersebut.
   ```bash
   (nohup cloudflared tunnel --url http://127.0.0.1:4173 > /data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log 2>&1 & echo $! > /data/data/com.termux/files/usr/tmp/opencode/cf.pid)
   sleep 8; grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' /data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log | head -1
   ```
3. **Self-check Playwright MCP (Browserless Cloud):** buka URL `trycloudflare.com` dengan tool MCP `playwright`: `browser_navigate` → tunggu load → `browser_console_messages` (harus 0 error) → `browser_evaluate` (cek `scrollWidth <= innerWidth`, font Bodoni Moda loaded, `.coda-hud` hidden di top, wordmark ada) → ambil screenshot hero desktop/mobile → `browser_close` (wajib, hemat kuota).
4. **Lapor ke Director:** URL preview publik + URL lokal, commit hash, nomor run CI `audit`, nama/id artifact, ringkasan hasil gate & screenshot baru, serta catatan deviasi bila ada. Update `PROGRESS.md`.

---

## §28b Fase A lanjutan — Callout Layer: Leader-Line, Occlusion-Aware, Exploded & Hotspot Focus

> **Urutan eksekusi:** §28b adalah **batch lanjutan**. Kalau Hermes sedang mengerjakan §28, **selesaikan §28 dulu**, build+smoke+CI hijau, lapor, baru kerjakan §28b sebagai commit terpisah. Koordinat anchor 3D mengikuti geometri final §28 (wrist/cuff baru, atelier billet/press, movement, epilogue). Jangan menunda/mengulang §28.
> Load skill: `awwwards-master-director`, `frontend-design`, `ui-ux-pro-max`, `threejs-interaction`, `threejs-labels`, `threejs-performance`, `threejs-animation`, `gsap-framer-scroll-animation`, `lenis-smooth-scroll`, `web-design-guidelines`.

### 0. Tujuan & Batasan
- Bangun **satu sistem callout 3D→2D** yang dipakai ulang di Atelier, Coda, Showcase, dan Studio: anchor menempel di part 3D, label HTML mengikuti proyeksi, **leader line SVG** bergaris elbow, **occlusion-aware** (sembunyi saat part tertutup geometri), **auto-flip + edge clamp**, dan **decluttering** (maks 1–2 label aktif).
- **Tetap DOM overlay** — jangan pakai `CSS2DRenderer`/`CSS3DRenderer`/Troika/billboard 3D. Jangan tambah runtime dependency. Jangan ubah copy bab/rute/harga/fungsi/tray; copy callout baru berbahasa Inggris dan faktual sesuai copy/model yang ada. Jangan sentuh `HERMES_TASK.md`.
- Semua gate lama g1–g11 + P3 tetap hijau; gate 10 (`coda-hud`) jangan sampai regresi; callout tidak boleh bocor di luar view/beat aktif (pelajaran P1-F).

### 1. Modul `src/ui/callouts.js` (generik)
Buat controller ringan dengan API kira-kira `createCallouts({ layer, linesSvg, items, project, occluders, active, maxVisible, safeRects })`:
- **Anchor & proyeksi:** tiap item `{ id, text, anchor: Vector3 | () => Vector3, side: 'left'|'right'|'auto', priority, chapter/beat }`; tiap frame (atau ~30–60fps hanya saat view aktif) proyeksikan anchor world→screen (`Vector3.project(camera)`), update `transform: translate3d(x,y,0)` label + path SVG. Jangan membaca layout tiap frame (cache ukuran label, invalidasi saat resize/font load).
- **Leader line SVG:** satu `<svg class="callout-lines" aria-hidden="true">` per view, `pointer-events:none`, `overflow:visible`; path elbow (anchor → segmen diagonal/horizontal → tepi label) atau kurva kuadrat; `stroke: var(--accent-text)`, 1px, `vector-effect:non-scaling-stroke`; titik anchor `<circle r="2.5">`; draw-on `stroke-dashoffset` 260–360ms saat callout aktif (reduced-motion: langsung penuh).
- **Occlusion-aware:** raycast dari kamera ke anchor terhadap daftar mesh occluder view (bukan seluruh scene; exclude mesh part yang di-anchor). Sembunyikan label + garis bila tertutup, dengan hysteresis ~120–150ms agar tidak berkedip; raycast di-throttle (mis. tiap 2 frame atau 10Hz). Jangan raycast saat view tidak aktif.
- **Auto-flip, clamp, declutter:** pilih sisi label dengan ruang bebas lebih besar (menjauhi kolom copy/HUD/rail/CTA); clamp ke safe area (`--pad-x`, tinggi header, tepi bawah); ukur tabrakan dengan `.ch-text`/HUD/rail/CTA aktif dan antar-label — bila bentrok, sembunyikan prioritas rendah atau geser vertikal; desktop maks 2–3 label, **mobile maks 1–2**.
- **A11y & reduced:** label dekoratif di Atelier/Showcase/Coda memakai `aria-hidden="true"` (teks tetap ada di DOM); Studio hotspot tetap `<button>` interaktif. `prefers-reduced-motion`: tanpa animasi draw/stagger, posisi final statis. Jangan pernah meninggalkan label `opacity:0`/`visibility:hidden` untuk item yang seharusnya aktif, atau callout aktif di luar view/beat-nya.
- **CSS:** `src/styles/callouts.css` (import di `base.css` atau `main.js`): label mono 0.62–0.68rem, letter-spacing 0.08em, warna `--fg-dim`/`--accent-text`, latar field tipis opsional (`color-mix(in srgb, var(--field) 72%, transparent)` + padding 2–4px agar terbaca di atas 3D), hairline kiri/kanan sesuai sisi; mobile 0.55–0.6rem. Pastikan kontras teks ≥4.5:1 di semua tema.

### 2. Atelier — Leader-Line Callouts (prioritas 1)
File: `index.html`, `src/gl/worlds/atelier.js`, `src/styles/atelier.css`, `src/ui/callouts.js`, `src/story/atelier.js` bila perlu.
- Ganti mekanisme `.at-label` statis dengan sistem callout §28b. **Pertahankan 6 teks label yang sudah ada** dan petakan ke anchor part 3D final §28:
  - `01` `Ø 42.0 MM · 12.5 THIN` → case/crystal bab 01–02.
  - `02` `CHAMFER · 0.4 MM` → chamfer case / billet→case bab 02.
  - `03` `ENAMEL · 800 °C ×3` → dial enamel bab 03.
  - `04` `CAL. 214 · 3 HZ` → main plate/movement bab 04.
  - `05` `AMPLITUDE 284°` → balance wheel / timing fixture bab 05.
  - `06` `SADDLE STITCH · 0.6 MM` → strap bab 06 / epilogue.
- Tiap label hanya muncul saat babnya aktif (scroll-linked), maks 1 label (boleh 2 di bab 04 bila tidak bentrok), dengan leader line dari part ke label, occlusion-aware, auto-flip/clamp; hilang bersih di bab lain, saat keluar `/atelier`, saat reduced static tetap terbaca di bab masing-masing (static document).
- Jangan menaruh label di area copy/HUD/rail; ukur ulang saat resize/rotasi. Label tidak boleh menangkap pointer (non-interaktif).

### 3. Coda — Exploded-View Callouts (prioritas 2)
File: `src/gl/worlds/wrist.js`, `src/story/coda.js`, `index.html`, `src/styles/showcase.css`, `src/ui/callouts.js`.
- Hanya di **beat 0** (`Precision, before it becomes one piece.`, progress Coda sekitar 0–0.28 sebelum wrist naik): 4 callout menempel ke part exploded, muncul bertahap saat parts memisah dan **memudar sebelum beat 1/wrist muncul**:
  - `CASE · 316L STEEL` → case
  - `DIAL · GRAND FEU ENAMEL` → dial
  - `CAL. M-01 · 21 JEWELS` → movement
  - `SAPPHIRE CRYSTAL` → crystal
- Leader line + occlusion-aware + auto-flip; desktop maks 4 (2 kiri, 2 kanan) selama tidak menabrak copy beat; **mobile maks 2** (prioritas `CASE` + `CAL. M-01`, atau cycle 2+2) dan tidak menabrak HUD/CTA/copy. Teks fakta harus konsisten dengan `src/config/models.js` (Origin: 316L, grand feu enamel fired three times, Cal. M-01 21 jewels, sapphire).
- Markup awal callout Coda wajib `is-hidden` (seperti `.coda-hud`); `setActive(false)` harus selalu men-toggle hidden sebelum guard; pastikan **tidak bocor** di top/finale/backtop/`/studio`/`/atelier` (normal + reduced). Gate 10 tetap hijau; tambahkan assertion callout di gate 12.

### 4. Showcase — 1 Spec Callout per Model (prioritas 3)
File: `index.html`, `src/gl/worlds/showcase.js`, `src/story/showcase.js`, `src/ui/callouts.js`, `src/styles/showcase.css`.
- Hanya di bab detail masing-masing model (1 callout aktif maksimal, scroll-linked, leader line + occlusion-aware + clamp):
  - `origin-3` (caseback) → `CAL. M-01 · 21 JEWELS · 21,600 VPH`
  - `depth-2` (bezel) → `CERAMIC BEZEL · 60 CLICKS`
  - `orbit-3` (moon disc) → `59-TOOTH CAM · TWO MOONS`
  - `split-3` (column wheel) → `COLUMN WHEEL · EIGHT COLUMNS`
  - `veil-3` (balance) → `BALANCE · 3 HZ · 6 BEATS / S`
- Tidak ada callout di intro, finale, bab lain, atau Coda; mobile boleh tampil 1 label bila ruang cukup, jika tidak cukup sembunyikan (jangan pernah overlap copy/HUD/rail). Jangan menambah label di 15 bab lain.

### 5. Studio — Hotspot-to-Camera Focus (prioritas 4)
File: `src/gl/worlds/studio.js`, `src/ui/studio.js`, `src/styles/studio.css`, `src/config/models.js` (bila perlu metadata fokus).
- Saat hotspot diklik (`showCard(id)`): kamera/pose Studio fokus halus ke part tersebut (gunakan `hotspot.pos` + `nrm`; zoom ~1.2–1.35×, part masuk area aman kiri-tengah dan tidak tertutup kartu hotspot); durasi 450–550ms ease; tambahkan leader line singkat dari hotspot ke kartu (opsional, SVG) atau cukup focus + highlight ring. Klik hotspot yang sama / `Close` / `Esc` / klik scrim mengembalikan kamera ke pose default dengan halus.
- Drag rotasi tetap berfungsi; mulai drag saat fokus → batalkan fokus dan kembali ke kontrol bebas tanpa lompatan. `prefers-reduced-motion`: pindah pose instan (<400ms). Hotspot tetap `<button>` dengan `aria-label`, kartu tetap bisa ditutup `Esc`/`Enter`, gate g4/g6/g7/g8/P3 tetap hijau.
- Jangan pasang leader line permanen di Studio dan jangan mengubah posisi hotspot/varian/harga.

### 6. Audit Gate 12 (`g12-callouts`) + Smoke
File: `tools/audit/run.mjs`, `tools/audit/analyze.py`, `test/smoke.mjs`.
- **Gate 12** untuk p375 & d1440, minimal:
  - **Atelier:** di bab 02 dan 04: label callout aktif terlihat (opacity > 0.8), leader line `<path>` ada dengan panjang > 0, label di dalam viewport & tidak overlap dengan `.ch-text`/HUD/rail (>0.5% ditolak), maks 1–2 label; di bab lain label nonaktif `opacity < 0.05`; keluar ke `/studio` tidak ada label tersisa.
  - **Coda:** pada beat 0 (mis. c≈0.08) callout terlihat + leader line, desktop jumlah 4 / mobile ≤2; pada beat 1 (c≈0.42), CTA/bottom, top/finale/backtop, `/studio`, `/atelier`: semua callout `opacity < 0.05` / hidden; reduced-motion: callout beat 0 tampil statis tanpa animasi garis, di luar beat 0 hidden; `.coda-hud` gate 10 tetap lolos.
  - **Showcase:** di `origin-3`, `depth-2`, `orbit-3`, `split-3`, `veil-3` maks 1 callout aktif, tidak overlap copy/HUD/rail; di intro/finale dan bab lain 0 callout terlihat; callout tidak menangkap pointer (`pointer-events:none`).
  - **Studio:** klik hotspot `dial` (atau `calibre`) mengubah state fokus (`data-focus`/`is-focus` di view) dan canvas berbeda (pixel diff > threshold kecil), kartu terbuka; `Esc`/klik ulang mengembalikan fokus; reduced-motion: fokus instan; gate g4 lama tetap lolos.
  - **Umum:** tidak ada overflow horizontal, 0 console error, kontras label ≥4.5:1; tidak ada callout tersisa setelah route swap.
- **Smoke:** bila mengekspor helper anchor/occlusion, tambahkan assert ringan bahwa daftar item callout valid (id unik, teks tidak kosong, anchor ada). Jangan menurunkan budget mesh/triangle §28.
- Simpan screenshot full-UI tambahan di artefak CI: `d1440-coda-0-full.jpg` (beat 0 dengan callout), `p375-coda-0-full.jpg`, `d1440-at-04-full.jpg`/`p375-at-04-full.jpg` (callout movement), dan screenshot callout Showcase `d1440-origin-3-full.jpg` — untuk audit visual Director.

### 7. Kriteria Selesai §28b
1. Build + smoke + workflow `audit` hijau 7 viewport, `violations []`, gate g1–g12 + P3 lolos; gate 10 tanpa regresi; 0 error/external/overflow; font tetap lengkap.
2. Visual (audit Director dari artefak + preview): Atelier punya leader-line callout rapi yang menempel ke part dan tidak menabrak copy; Coda beat 0 menampilkan exploded callouts lalu hilang bersih sebelum wrist; Showcase hanya 1 spec callout di bab detail tiap model; Studio hotspot fokus kamera halus dan kembali normal; mobile bersih (maks 1–2 callout, tidak overlap); reduced-motion statis benar.
3. Tidak ada callout bocor di route/beat/view lain (termasuk fresh load, back-to-top, round-trip `/`↔`/studio`, `/atelier`↔`/studio`).
4. Commit terpisah (mis. `§28b callout layer`), push, lapor run CI + artifact + URL preview. `HERMES_TASK.md` tidak diubah.

### 8. Langkah Terakhir (Wajib)
1. **Server lokal:** rebuild & restart preview `:4173` dari build terbaru, verifikasi `curl -sI http://127.0.0.1:4173/ | head -1` → 200.
   ```bash
   cd ~/meridian
   npm run build && node test/smoke.mjs
   (nohup npx vite preview --host 127.0.0.1 --port 4173 > /data/data/com.termux/files/usr/tmp/opencode/preview.log 2>&1 & echo $! > /data/data/com.termux/files/usr/tmp/opencode/preview.pid)
   sleep 2 && curl -sI http://127.0.0.1:4173/ | head -1
   ```
2. **Tunnel publik:** jalankan cloudflared di latar belakang, tunggu URL `https://*.trycloudflare.com` di log dan laporkan.
   ```bash
   (nohup cloudflared tunnel --url http://127.0.0.1:4173 > /data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log 2>&1 & echo $! > /data/data/com.termux/files/usr/tmp/opencode/cf.pid)
   sleep 8; grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' /data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log | head -1
   ```
3. **Self-check Playwright MCP (Browserless Cloud):** buka URL trycloudflare dengan tool MCP `playwright`: `browser_navigate` → cek `browser_console_messages` (0 error) → `browser_evaluate` (scrollWidth ≤ innerWidth, callout Coda hidden di top, Atelier callout muncul di bab 02, tidak ada label tersisa setelah pindah ke `/studio`) → screenshot desktop+mobile → `browser_close` (wajib).
4. **Lapor ke Director:** URL preview publik + lokal, commit hash, nomor run CI `audit`, artifact, ringkasan gate g12 + screenshot baru, catatan deviasi. Update `PROGRESS.md`.

---

## §28c CI Audit Parallelization — 7 Viewport Matrix + Merge/Analyze (tanpa mengubah gate)

> **Sifat:** perubahan **orchestration CI saja** (`.github/workflows/audit.yml`), tidak menyentuh kode aplikasi/gate/analyzer. Boleh dikerjakan setelah §28 selesai (sebelum atau sesudah §28b); jangan menunda §28. Jangan mengubah `tools/audit/run.mjs` atau `tools/audit/analyze.py` kecuali benar-benar perlu (dan tanpa melonggarkan gate). Jangan sentuh `HERMES_TASK.md`.

### Tujuan
- Wall-clock audit turun dari **±28–30 menit** menjadi **±6–8 menit** dengan menjalankan 7 viewport **paralel** di GitHub Actions (repo public = gratis), lalu satu job `merge` menggabungkan artifact per-viewport dan menjalankan `analyze.py` seperti sekarang.
- Risiko minimal: script audit, subset `AUDIT_VPS`, output `shots.jsonl`/JPEG, nama artifact final **`audit-v4`**, dan seluruh gate g1–g12 + P3 **tidak berubah**.

### Perubahan `.github/workflows/audit.yml`
1. **Concurrency:** tambah `concurrency: { group: audit-${{ github.ref }}, cancel-in-progress: true }` agar push beruntun tidak mengantre.
2. **Job `prepare` (opsional tapi disarankan):** membaca `github.event.inputs.vps` (workflow_dispatch) dan mengeluarkan JSON array matrix ke `outputs.matrix`; kosong = semua 7 (`["p375","p412","t768","l1024","l1280","d1440","d1920"]`), isi = subset dipisah koma. Tanpa input → default 7. Job ini hanya `runs-on: ubuntu-latest`, beberapa detik.
3. **Job `audit` → matrix:**
   - `needs: prepare` (atau matrix statis 7 bila memilih tanpa prepare; tetap dukung input `vps`).
   - `strategy: { fail-fast: false, matrix: { vp: <fromJSON> } }`; `timeout-minutes: 15` per shard.
   - Steps sama seperti sekarang: checkout, setup-node 22 + cache npm, `npm ci`, `npx playwright install --with-deps chromium`, `npm run build`, preview `:4173` + curl wait, `node tools/audit/run.mjs` dengan env:
     - `AUDIT_VPS: ${{ matrix.vp }}`
     - `AUDIT_OUT: audit-out/${{ matrix.vp }}`
   - Upload artifact per shard: `actions/upload-artifact@v4`, `name: audit-part-${{ matrix.vp }}`, `path: audit-out/${{ matrix.vp }}/`, `if: always()`, `retention-days: 3`.
   - Jangan jalankan `analyze.py` di shard.
   - Tambah cache Playwright browser: `actions/cache@v4` untuk `~/.cache/ms-playwright` dengan key `playwright-${{ runner.os }}-1.66.1` (best-effort; kalau cache miss tetap jalan). Jangan pakai container dulu di iterasi pertama (opsional belakangan hanya jika wall-clock masih >9 menit dan sudah terverifikasi).
4. **Job `merge` (`needs: [prepare, audit]`, `if: always()`):**
   - `runs-on: ubuntu-latest`, timeout 10 menit.
   - Download semua artifact `audit-part-*` ke `parts/` (`actions/download-artifact@v4`, `pattern: audit-part-*`, `path: parts`, `merge-multiple: false`).
   - Gabungkan: `mkdir -p audit-out`; untuk tiap folder di `parts/*/`: append `shots.jsonl` ke `audit-out/shots.jsonl` dan copy semua `*.jpg` ke `audit-out/` (nama file sudah berprefix vp sehingga unik). Cek jumlah baris/JPEG sesuai 7 vp (atau subset).
   - `python3 -m pip install --quiet pillow` lalu `python3 tools/audit/analyze.py` (script yang sama, tanpa perubahan).
   - Upload artifact final **`audit-v4`** dari `audit-out/` dengan `if: always()`; pastikan nama tetap `audit-v4` agar protokol audit Director tidak berubah.
   - Jika ada shard gagal, merge tetap jalan dan analyze melaporkan data hilang sebagai violation; status workflow tetap merah.
5. **Triggers:** pertahankan `push` (paths yang ada) + `workflow_dispatch` dengan input `vps`. Tidak perlu mengubah branch filter.

### Verifikasi & Kriteria Selesai
- Jalankan `workflow_dispatch` dengan `vps=p375,d1440` dulu: harus selesai lebih cepat (2 shard paralel) dan artifact `audit-v4` berisi data hanya 2 vp; pastikan `analyze.py` berperilaku sama seperti run subset sebelumnya.
- Lalu jalankan full 7 viewport (push ke `main` atau dispatch kosong): wall-clock target **≤8 menit** (maksimum 10), semua 7 shard hijau, artifact final `audit-v4` berisi 7 vp + `report.json` dengan `violations []` dan jumlah titik/gate sama seperti sebelum perubahan (minimal 341 titik; tambahan gate §28/§28b sesuai tugasnya).
- Bandingkan `report.json` full run sebelum vs sesudah: `summary` identik (points, overlapMax, minContrast, consoleErrors, external, violations) dan daftar gate lengkap; tidak ada gate yang hilang/berkurang.
- Jangan mengubah `tools/audit/run.mjs`, `tools/audit/analyze.py`, atau test aplikasi; hanya `.github/workflows/audit.yml` (dan dokumen bila perlu). Lapor URL run CI + durasi + nama/id artifact + ringkasan report.
- Update `PROGRESS.md`.

---

## §29 Experience Pack — Live Horology, Watchmaker's Loupe & Deep Links

> **Urutan eksekusi:** batch lanjutan setelah §28 selesai (boleh setelah §28b/§28c; jangan menunda §28). Koordinat/komponen mengikuti hasil final §28/§28b (wrist, atelier, callouts, hotspot focus). Jangan sentuh `HERMES_TASK.md`.
> Load skill: `awwwards-master-director`, `frontend-design`, `ui-ux-pro-max`, `threejs-interaction`, `threejs-animation`, `threejs-performance`, `threejs-textures`, `lenis-smooth-scroll`, `web-design-guidelines`.

### 0. Tujuan & Batasan
- Tiga fitur pengalaman yang menaikkan MERIDIAN dari "situs 3D bagus" menjadi **produk jam hidup yang bisa dibagikan**:
  1. **Live Horology Engine** — jam mengikuti waktu lokal nyata, detik berdetak 6×/detik (21.600 vph), Orbit memakai fase bulan aktual, Split punya demo pusher chronograph di Studio.
  2. **Watchmaker's Loupe** — kaca pembesar 2.5× di Studio untuk memeriksa dial, indices, caseback, escapement.
  3. **Deep-linkable state & Share** — varian Studio dan bab/model Showcase tersimpan di URL, bisa di-copy & dibuka ulang.
- **Jangan ubah:** copy bab, harga, opsi varian, tray/reserve, rute, gate lama g1–g12 + P3, reduced-motion, zero-input Showcase/Atelier. Tidak ada dependency baru, tidak ada request jaringan; semua data waktu/bulan dihitung lokal di browser.
- Semua fitur harus tetap berfungsi di `prefers-reduced-motion` (tanpa animasi hiasan; fungsi jam/chrono/loupe/URL tetap jalan) dan tanpa overflow/console error.

### 1. Modul `src/core/horology.js` (pure, tanpa DOM/Three)
- `localSeconds(date = new Date())` → detik sejak tengah malam waktu lokal (termasuk milidetik).
- `clockOverride()` → baca query `clock=HH:MM:SS` (opsional untuk test/deterministik) atau `window.__MERIDIAN_CLOCK__`; jika valid pakai sebagai base hari ini, jika tidak pakai `Date.now()`. `clock` tidak boleh mengganggu parameter deep-link lain.
- `beat6(sec)` → `Math.floor(sec * 6) / 6` (6 beat/detik); `sweep6(sec)` → posisi sweep chronograph presisi 1/6 detik.
- `moonPhase(date = new Date())` → fase 0..1 dari synodic month 29.530588853 hari (referensi new moon 2000-01-06 18:14 UTC); dipakai Orbit.
- `parseStudioQuery(search)` / `buildStudioQuery(model, variant)` / `parseShowcaseQuery(search)`:
  - Studio: `model` (valid id `origin|depth|orbit|split|veil`) + tiap grup varian (`case`, `dial`, `strap`, `bezel`, `bridges`) hanya opsi valid model tsb; opsi invalid diabaikan/fallback ke default; parameter asing diabaikan; `clock` dipertahankan saat membangun URL share? **Jangan** sertakan `clock` di link share (itu test hook).
  - Showcase: `model` valid + `ch` 1..4 (opsional, default 1); invalid → default/null tanpa error.
- Unit test di `test/smoke.mjs`: `beat6`, `moonPhase` (new moon & full moon dikenal dalam toleransi ±0.03), parser/build query round-trip, validasi opsi invalid, `clockOverride`.

### 2. Live Horology di 3D & UI
File: `src/gl/watch.js`, `src/gl/models/variants.js`, `src/gl/worlds/studio.js`, `src/gl/worlds/showcase.js`, `src/gl/worlds/wrist.js`, `src/gl/worlds/atelier.js`, `src/ui/studio.js`, `index.html`, `src/styles/studio.css`.
- **Base waktu hidup:** semua world memakai `base = localSeconds()` (atau override `clock`) alih-alih konstanta `36540` / `10*3600+9*60`:
  - Studio: `watchSeconds = base` (jalan real-time; jam tangan menunjukkan waktu lokal).
  - Showcase: `watchSeconds = base + 102 * q` (scroll tetap menggerakkan jarum sebagai time-lapse naratif; deterministik bila `clock` dipakai).
  - Atelier: `watchSeconds = base` (epilogue "Fifty Years On" tetap hidup; bila ingin kesan 50 tahun, tambahkan offset hari konstan pada tanggal moon/age tanpa mengubah sudut jarum secara liar).
  - Coda: setelah beat 3/settle, jarum memakai waktu lokal nyata (bukan `36540 + elapsed`); sebelum settle tetap mengikuti logika scrub yang ada.
- **Detak 6×/detik:** sub-hand (`watch.js` `subHand`) memakai `beat6(watchSeconds)` sehingga berdetak 6 langkah/detik; balance wheel tetap 3 Hz; gear train tetap berputar proporsional. Untuk Split, sweep chronograph memakai `sweep6` + state chrono.
- **Orbit — fase bulan aktual:** di Studio (dan bila memungkinkan Showcase saat chapter moonphase) `moonT` diambil dari `moonPhase(new Date())` (bukan `0.3 + time*0.004`); disc bulan & cam/lever mengikuti fase nyata. Di Showcase naratif tetap boleh memakai offset scroll selama disc bergerak halus.
- **Split — demo pusher chronograph (Studio saja):**
  - Saat model `split` aktif di Studio, tampilkan kontrol chronograph aksesibel di dekat viewer/hint: tombol `Start`, `Stop`, `Reset` (masing-masing ≥44px, `aria-label` jelas; atau satu tombol toggle Start/Stop + Reset). Untuk model lain kontrol disembunyikan.
  - State: `running`, `elapsedMs`; Start melanjutkan, Stop membekukan, Reset ke 0. Sweep hand & 30-min counter (`variants.js` `sweep`, `h30`) mengikuti `elapsedMs`; animasi pusher `pushTop`/`pushBottom` pulse halus 120–180ms (reduced: tanpa pulse); `hSec` tetap running seconds waktu lokal.
  - Tampilkan readout mono `MM:SS.t` (mis. `data-chrono-readout`) yang update ~10Hz saat running; `aria-live="off"`. Saat pindah model/route, timer dihentikan dan di-reset (atau simpan state per sesi; reset saat leave Studio).
  - Keyboard: tombol dapat difokus & diaktifkan Enter/Space; jangan menangkap keyboard drag viewer.
- **Readout waktu lokal:** di Studio tambahkan baris mono kecil `LOCAL TIME · HH:MM:SS · 6 BEATS/S` (`data-live-time`), update tiap detik, `aria-live="off"`, tidak mengganggu layout/gate; saat `?clock=10:09:30` tampil `10:09:30` lalu berjalan dari base itu. Update juga readout Coda/Atelier bila sudah ada teks statis `21,600 VPH` agar konsisten (jangan ubah copy bab).
- **Reduced motion:** jam tetap berdetak (fungsional), tanpa animasi dekoratif tambahan; balance wheel tetap statis seperti sekarang bila reduced.

### 3. Watchmaker's Loupe (Studio)
File: `index.html`, `src/ui/studio.js` (atau `src/ui/loupe.js` baru), `src/gl/worlds/studio.js`, `src/styles/studio.css`.
- **UI:** tombol `Loupe 2.5×` (≥44px, `aria-pressed`) di area viewer/hint Studio (desktop & mobile). Saat aktif:
  - `<canvas class="loupe-lens">` bulat ~180–220px (mobile ~150–170px) dengan ring hairline brass + label mono kecil `2.5×` dan nama part terdekat bila ada hotspot terlihat (mis. `DIAL`), `pointer-events:none`; posisi awal tengah viewer.
  - **Desktop:** lens mengikuti pointer di atas area viewer; **mobile/touch:** drag di area viewer menggerakkan lens (rotasi watch dinonaktifkan sementara saat loupe aktif); keyboard: tombol panah menggeser lens 16px; `Esc` atau klik tombol lagi menutup. Saat loupe aktif, drag tidak memutar watch (hindari konflik); saat ditutup, rotasi normal kembali. Kunci lens di dalam bounding box viewer + margin aman; jangan menimpa panel kontrol/hotspot card.
  - **Rendering (tanpa WebGL context kedua):** lens = 2D canvas yang menyalin crop bulat dari canvas WebGL utama dengan zoom 2.5×; selama loupe aktif naikkan sementara `renderer.setPixelRatio` (mis. `min(3, devicePixelRatio * 1.5)`) agar crop tetap tajam, kembalikan ke pixel ratio normal saat loupe ditutup/leave (dan jangan ubah ukuran CSS canvas). Gambar dengan `ctx.clip()` lingkaran + `imageSmoothingQuality='high'`; tambah crosshair/ring tipis opsional. Pastikan tidak ada memory leak / render loop ganda; pause loop loupe saat route bukan Studio/tab hidden.
  - **State & lifecycle:** class/attr `is-loupe`/`data-loupe="on"` di `.view--studio`; reset & tutup saat pindah tab model, route leave, drawer buka, atau reduced? (reduced tetap boleh buka, tanpa transisi). Gate g4/g6/g7/P3 tetap hijau; snapshot/reserve tetap jalan (loupe tidak ikut ter-snapshot).
  - **Hint text:** saat loupe aktif ganti hint sementara menjadi `MOVE LOUPE · ESC TO CLOSE` (copy English, `aria-live="polite"`), kembalikan setelah tutup.

### 4. Deep Links & Share
File: `src/router.js`, `src/ui/studio.js`, `src/ui/store.js` (helper), `src/story/showcase.js`, `src/main.js`, `index.html`, `src/styles/studio.css`.
- **Fix router query-safe (wajib):**
  - `resolveRoute()` menerima pathname saja; `navigate()` dan `onLinkClick()` memisahkan `pathname` vs `search` (`new URL(...)`), `resolveRoute(pathname)` tidak boleh menerima `?query`.
  - `swapTo()`/`history.pushState`/`replaceState` mempertahankan `search`; `start()` mempertahankan `location.search` saat replaceState; `popstate` meneruskan `location.pathname + location.search`; rute `/`, `/studio`, `/atelier` dengan query tetap dikenali (bukan `lost`).
  - Navigasi biasa ke `/studio` tanpa query tetap seperti sekarang; jangan memecahkan `onLinkClick` in-page anchor, `#top`, file statis, atau gate round-trip.
- **Studio URL state:**
  - Saat enter `/studio` dengan query valid: set model terpilih (`setSelected`) + varian (`setVariantOption`/state lokal) + accent + panel + world sesuai query; bila `model` tidak ada tapi opsi ada, abaikan opsi asing; bila query invalid total → fallback ke state localStorage seperti sekarang tanpa error.
  - Setiap ganti tab model atau opsi varian di Studio: `history.replaceState({ key: 'studio' }, '', '/studio?' + buildStudioQuery(current, variantOf(current)))` (jangan `pushState` agar history tidak banjir; jangan reload). Update URL juga saat Reset. Pertahankan `clock`? Tidak di URL share; `clock` hanya test hook dan boleh hilang saat replaceState.
  - **Tombol `Copy link`** di panel Studio (dekat Reset atau di viewer hint; ≥44px, label jelas, status `aria-live="polite"`): menyalin `location.origin + '/studio?' + buildStudioQuery(...)` via `navigator.clipboard.writeText` dengan fallback `document.execCommand('copy')`/input readonly bila clipboard tidak tersedia; status `Link copied` (atau `Copy failed`), reset status setelah ~1.6s. Tanpa request jaringan. Jangan bentrok dengan tombol Reserve/Reset.
  - `popstate` di `/studio`: baca query dan sinkronkan model/varian tanpa reload.
- **Showcase deep link:**
  - `/?model=orbit&ch=3` (ch 1..4): setelah story enable & ScrollTrigger siap, scroll ke progress bab tersebut (gunakan `MODELS`/`chapterRange` yang ada; jangan hardcode angka selain dari config) sehingga chapter yang dituju menjadi aktif; `ch` default 1. Jangan memicu Coda/HUD leak; `.coda-hud` tetap hidden bila bukan Coda.
  - `/?model=...` tanpa ch → bab 1 model tsb (setara `scrollToModel`).
  - Jika user datang dari `/studio` ke `/` tanpa query, perilaku lama (kembali ke model terpilih) tetap; query Showcase hanya berlaku saat ada parameter valid. Invalid → default perilaku lama tanpa error.
  - Jangan mengubah URL setiap scroll Showcase (biarkan bersih); deep link cukup dibaca saat load/popstate.

### 5. Audit, Gate & Smoke
File: `tools/audit/run.mjs`, `tools/audit/analyze.py`, `test/smoke.mjs`.
- **Gate 13 — `g13-living` (p375 & d1440):**
  - Buka `/studio?clock=10:09:30`: `[data-live-time]` ada & format `HH:MM:SS` = `10:09:30` (atau tick ke `10:09:31` setelah ≥1s); tidak ada overflow; 0 error.
  - Split: `/studio?model=split&clock=10:09:30` → tombol Start/Stop/Reset terlihat (hanya Split); klik Start, tunggu ~600ms, `[data-chrono-readout]` berubah >0; klik Stop, tunggu 400ms, nilai beku (selisih <0.05s); klik Reset → `00:00.0`; tombol ≥44px; keyboard Enter/Space bekerja.
  - Non-Split (`origin`): kontrol chrono tidak terlihat.
  - Smoke: `beat6` 6 step/detik, `moonPhase` benar untuk tanggal known, parser/build round-trip.
- **Gate 14 — `g14-loupe` (p375 & d1440):**
  - `/studio`: klik `[data-loupe-toggle]` → `data-loupe="on"`, `.loupe-lens` terlihat di dalam viewer, `aria-pressed="true"`; lens canvas punya piksel non-kosong / berubah saat pointer/drag digeser; drag saat loupe aktif tidak mengubah rotasi watch (opsional dicek via state), tombol panah menggeser lens; `Esc` menutup → `data-loupe` off, lens hidden, drag rotasi kembali; pindah tab model/route menutup loupe (tidak stuck); reduced-motion membuka tanpa transisi.
- **Gate 15 — `g15-deeplinks` (p375 & d1440):**
  - `/studio?model=orbit&case=rose&dial=green&strap=cognac`: tab `orbit` `aria-pressed=true`, opsi `rose`/`green`/`cognac` pressed, harga `$4,050`, accent theme orbit; query tetap valid di `location.search`.
  - Ganti opsi (mis. dial midnight) → `location.search` berubah via replaceState (tanpa reload), reload mempertahankan state; tombol `Copy link` mengubah status `Link copied` dan (bila clipboard diizinkan) isi clipboard = URL studio dengan model+varian, tanpa `clock`.
  - `/?model=split&ch=3`: setelah load, chapter aktif = `split-3`, `.coda-hud` hidden, tidak overflow; `/?model=veil` → chapter `veil-1`; parameter invalid (`?model=nope&ch=9`) → tidak error, fallback normal.
  - Navigasi link internal `/studio?...` dari `/` tidak jatuh ke `lost`; back/forward (`popstate`) memulihkan state Studio.
- Gate lama g1–g12 + P3 tetap hijau; tambah screenshot full-UI: `d1440-studio-loupe-full.jpg`, `p375-studio-loupe-full.jpg`, `d1440-studio-split-full.jpg`, `d1440-showcase-split-3-full.jpg` (deep link). Jangan longgarkan gate mana pun.
- **Smoke:** tambah test `horology.js` + parser; jangan turunkan budget mesh/triangle.

### 6. Kriteria Selesai
1. Build + smoke + CI `audit` hijau 7 viewport, `violations []`, gate g1–g15 + P3 lolos; 0 error/external/overflow; font & kontras tetap.
2. Visual/fungsi: Studio menampilkan waktu lokal berdetak 6×/detik; Split punya kontrol Start/Stop/Reset yang bekerja dan rapi di desktop+mobile; Orbit memakai fase bulan aktual; Loupe 2.5× tajam, bulat, mengikuti pointer/drag, tidak merusak rotasi/reserve; deep link Studio & Showcase bekerja, Copy link menyalin URL yang bisa dibuka ulang; reduced-motion tetap fungsional.
3. Tidak ada regresi: tray/reserve/hotspot/drag/varian/persist, round-trip `/`↔`/studio`, Coda/Atelier zero-input, callout, gate lama.
4. Commit terpisah (mis. `§29 live horology`, `§29 loupe`, `§29 deep links & share`), push, lapor run CI + artifact + URL preview. Update `PROGRESS.md`.

### 7. Langkah Terakhir (Wajib)
1. **Server lokal:** build ulang + restart preview `:4173` dari build terbaru, verifikasi 200.
   ```bash
   cd ~/meridian
   npm run build && node test/smoke.mjs
   (nohup npx vite preview --host 127.0.0.1 --port 4173 > /data/data/com.termux/files/usr/tmp/opencode/preview.log 2>&1 & echo $! > /data/data/com.termux/files/usr/tmp/opencode/preview.pid)
   sleep 2 && curl -sI http://127.0.0.1:4173/ | head -1
   ```
2. **Tunnel publik:** jalankan cloudflared di latar belakang, tunggu URL `https://*.trycloudflare.com` muncul di log, laporkan.
   ```bash
   (nohup cloudflared tunnel --url http://127.0.0.1:4173 > /data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log 2>&1 & echo $! > /data/data/com.termux/files/usr/tmp/opencode/cf.pid)
   sleep 8; grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' /data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log | head -1
   ```
3. **Self-check Playwright MCP (Browserless Cloud):** buka URL trycloudflare dengan tool MCP `playwright`: `browser_navigate` → `browser_console_messages` (0 error) → `browser_evaluate` (cek `/studio?model=split` kontrol chrono, `data-live-time`, loupe toggle, `location.search` deep link, scrollWidth ≤ innerWidth) → screenshot desktop/mobile → `browser_close` (wajib).
4. **Lapor ke Director:** URL preview publik + lokal, commit hash, nomor run CI `audit`, artifact, ringkasan gate g13–g15 + screenshot baru, catatan deviasi. Update `PROGRESS.md`.

---

## §28 Verdict Director — BELUM LULUS (P0 visual), CI hijau

**Audit basis:** run CI `51997292293` (success, 32m36s), artifact `audit-v4` (id `17932926663`), commit `04a0f19`; `report.json`: 343 points, `violations []`, overlapMax 0.05, minContrast 5.2, 0 console error/external, 5 WOFF (Bodoni Moda roman+italic, Archivo, IBM Plex Mono 400/500), gate g1–g11 + P3 lengkap; `g11-identity` lolos (Bodoni loaded, wordmark SVG, favicon monogram, semua tema ≥4.5, tidak ada `#FF4A1C`). Screenshot full-UI 7 viewport diperiksa langsung (intro, coda-3, coda-cta, at-02, at-03, at-05, at-e5, studio, finale).

**Yang sudah bagus (pertahankan):** hero editorial split desktop + mobile; identitas monogram/wordmark/favicon; palet Maison Archive + Bodoni Moda konsisten; Atelier bab 03 (enamel) & 05 (timing); epilogue keeper/buckle sudah duduk di strap; Studio restyle; tidak ada error/overflow.

### P0 — Wajib diperbaiki sebelum §28b
1. **Coda wrist masih terbaca sebagai tabung (gagal kriteria "bukan tabung").** Di `d1440-coda-3-full.jpg`, `p375-coda-3-full.jpg`, `t768-coda-3-full.jpg`, `d1920-coda-3-full.jpg`: yang terlihat hanya tabung bone di kiri + tabung peach (lengan) di kanan dengan **rim hitam bergerigi** di tengah; lengan jas charcoal tidak terbaca sebagai tailored sleeve (hanya sliver hitam), dan sambungan cuff/sleeve/forearm tidak menyatu.
   - Perbaiki geometri/material/pose final Coda: **sleeve wol charcoal** harus menutupi forearm dan memanjang jelas ke kanan/bawah dengan tepi manset rapi (bukan gerigi), **cuff katun bone** sebagai ring manset di antara sleeve dan jam, forearm hangat hanya muncul dari dalam manset; hilangkan rim bergerigi/torn edge; ujung sleeve fade ke field. Boleh geser/putar `root` atau pose kamera final (tetap diagonal kanan, watch face ~36–42% tinggi viewport desktop) supaya komposisi terbaca "lengan berjas + manset + jam", bukan dua silinder. Cek ulang semua 7 viewport (khususnya p375, t768, d1440, d1920).
2. **Atelier bab 02 belum terbaca sebagai billet ditekan menjadi case.** Di `d1440-at-02-full.jpg` dan `p375-at-02-full.jpg` yang tampak hanya piringan abu-abu (seperti rotor/puck) di atas bentuk hitam melengkung dan slab — press ram, billet 316L, die, dan case ring blank tidak terbaca.
   - Susun ulang komposisi 3D ch02: billet silinder tebal ber-chamfer (stempel `316L`) jelas di bawah **ram press** yang terlihat, di atas **die block** dengan **case ring blank** 42mm; kamera 3/4 agak lebih rendah/dekat agar siluet ram–billet–die–blank terbaca; contact shadow; pastikan frame bab 02 (progres tengah) menangkap state penempaan (billet belum fade habis), hanya billet/press/die/case blank yang terlihat (tanpa movement/rotor/dial/hands/strap). Update screenshot `at-02` di artefak.
3. **Coda beat text overlap di d1920.** `d1920-coda-3-full.jpg` menangkap copy beat 2 ("It closes the way a good door does.") menumpuk di atas copy beat 3 ("Turn it to the light."). Penyebab: transisi `.coda-beat` 240ms/300ms memungkinkan dua beat `opacity>0` bersamaan saat scroll.
   - Buat pergantian beat **tanpa overlap**: beat nonaktif langsung `visibility:hidden`/`opacity:0` segera (atau fade-out selesai sebelum fade-in), sehingga pada progres kapan pun hanya **satu** beat yang terlihat. Perbaiki juga gate/assertion: tambahkan cek di gate 10/11 (p375, d1440, **dan d1920** bila memungkinkan, atau minimal probe yang sama di gate) bahwa `max 1 .coda-beat` dengan opacity>0.05 dan `d1920` tidak overlap teks. Ambil ulang `d1920-coda-3-full.jpg` untuk bukti.

### P1 — Rapikan dalam pass yang sama
4. **Studio desktop tab wrap:** di `d1440-studio-full.jpg` tab `05 Veil` sendirian di baris kedua (orphan). Jadikan 5 kolom sejajar satu baris di desktop (≥1024px) atau layout 3+2 yang seimbang; mobile 3+2 tetap.
5. **Epilogue patina:** keeper/buckle sudah benar; tambahkan sedikit patina yang terlihat (dial aged, steel lebih warm, leather lebih gelap) bila tidak mengganggu kontras.

### Catatan
- Deviasi self-check Browserless 401 (kuota habis) diterima; self-check lokal pada URL trycloudflare tidak membatalkan audit. Tidak ada aksi kode.
- §28b **ditunda** sampai perbaikan §28 lulus (anchor callout bergantung pada geometri final wrist/atelier). §28c (CI-only) boleh dikerjakan lebih dulu/di sela untuk mempercepat iterasi audit; §29 setelah §28b/§28c.

### Kriteria Lulus Ulang §28
1. Commit perbaikan + push; CI `audit` hijau 7 viewport, `violations []`, g1–g11 + P3 tetap lolos, 0 error/external/overflow.
2. Artefak `audit-v4` baru: `d1440-coda-3-full.jpg`, `p375-coda-3-full.jpg`, `d1920-coda-3-full.jpg` menunjukkan lengan berjas + manset + jam tanpa rim gerigi dan tanpa overlap teks; `d1440-at-02-full.jpg` + `p375-at-02-full.jpg` terbaca sebagai billet+press+die+case blank; Studio tab satu baris rapi.
3. Lapor run CI + artifact + URL preview; Director audit ulang lalu tulis verdict final §28 sebelum §28b dijalankan.

---

## §30 Detail Pass — Craft & Material Fidelity (Geometry + Procedural PBR + Macro Audit)

> **Urutan eksekusi:** setelah §28 lulus verdict final, §28c, §28b, dan §29 selesai (jangan menunda perbaikan §28). Koordinat/part mengikuti hasil final §28/§28b/§29. Jangan sentuh `HERMES_TASK.md`.
> Load skill: `awwwards-master-director`, `threejs-geometry`, `threejs-materials`, `threejs-textures`, `threejs-lighting`, `threejs-performance`, `threejs-loaders`, `threejs-animation`, `frontend-design`, `ui-ux-pro-max`, `web-design-guidelines`.

### 0. Tujuan & Batasan
- Naikkan objek dari low-poly stylized (±31k tris) menjadi **produk jam yang meyakinkan saat macro**: siluet tajam, bevel nyata, material PBR berlapis, tekstur prosedural tajam. Detail harus terasa di **close-up**, bukan sekadar menambah jumlah poligon.
- **Tanpa dependency baru, tanpa aset eksternal, tanpa file model/texture downloadable** — semua geometri prosedural Three.js dan semua map (normal/roughness/bump) digenerate via canvas lalu di-cache. Jangan mengubah copy, rute, harga, varian, tray, alur gate lama, atau menurunkan gate g1–g15 + P3. `prefers-reduced-motion` tetap dihormati.
- **Prinsip:** silhouette + bevel + normal/roughness map dulu, baru micro-geometry; merge/InstancedMesh untuk part berulang; LOD/quality tier dari §31 boleh menurunkan resolusi tekstur, bukan menghapus fitur.

### 1. Modul tekstur prosedural `src/gl/texturelab.js` (atau perluas `materials.js`)
- Helper ringan tanpa DOM berat: `heightToNormal(canvas, strength)` (Sobel → `DataTexture`/`CanvasTexture`), `makeBrushed(opts)` (garis halus searah untuk steel brushed + roughness map), `makeLeather(opts)` (pori + grain + roughness), `makeWeave(opts)` (twill wol & cotton untuk sleeve/cuff), `makeGuilloche(opts)` (radial/barley pattern untuk dial), `makePerlage(opts)` (circles main plate), `makeGeneva(opts)` (Côtes de Genève bridge stripes), `makeEnamel(opts)` (variasi halus + depth).
- Cache per (jenis, ukuran, seed); ukuran default 512, maksimum 1024 (dial/guilloché); `texture.anisotropy = min(8, renderer.capabilities.getMaxAnisotropy())` diset saat material dipakai; `colorSpace` hanya untuk map warna (normal/roughness = NoColorSpace). Jangan buat tekstur baru tiap frame/model switch.
- Terapkan ke `materials.js`: steel brushed (anisotropy direction + roughness map), polished steel (roughness rendah + micro variation), enamel (clearcoat 1, clearcoatRoughness 0.08, normal halus), leather (normal + roughness), sapphire (transmission/clearcoat tipis), ruby jewels (clearcoat), brass/gilt.

### 2. Geometri & material per part (wajib terlihat di macro d1440)
File: `src/gl/watch.js`, `src/gl/shapes.js`, `src/gl/models/variants.js`, `src/gl/models/wrist.js`, `src/gl/worlds/atelier.js`, `src/gl/worlds/studio.js`.
1. **Case & crystal:**
   - Lug dengan bevel/chamfer nyata (bukan kotak), caseband dengan transisi polished/brushed, crown **knurling** (fluted geometry/instanced ridges) + pip/logo, crown guard (Depth), bezel coin-edge/ceramic insert dengan skala/angka timbul (Depth), gasket line tipis, caseback ring ber-chamfer + micro-engraving (`MERIDIAN`, `316L`, nomor seri tipis hasil canvas/geometry), sapphire crystal ber-dome tipis + tepi chamfer (bukan cakram datar).
2. **Dial, indices, hands:**
   - Applied indices sebagai mesh ber-facet (frame metal + inlay lume/enamel, ketebalan nyata) untuk semua model; minute track/rail tajam; subdial recessed ring; aperture moonphase (Orbit) ber-frame; dial print resolusi tinggi (canvas 1024); guilloché/enamel depth map pada dial; rehaut.
   - Hands dauphine/baton ber-facet dengan ridge tengah + lume inlay (Depth), sweep chrono Split jelas; jarum tidak tenggelam/menembus kaca.
3. **Movement (Veil, Studio caseback, Atelier ch04/05):**
   - Gear teeth nyata (silhouette bergerigi via shape/extrude atau InstancedMesh), spokes; bridges ber-chamfer + Côtes de Genève normal map; jewel bearings ruby + gold chaton; screw heads dengan slot; barrel; balance wheel + spiral hairspring; rotor ber-texture Geneva + engraving; main plate perlage. Jaga orientasi/rotasi gear yang sudah ada.
4. **Strap & hardware:**
   - Tepi strap rounded/bevel + **stitching timbul** (instanced/merged), leather grain normal/roughness, strap holes, lining; keeper/buckle/tang ber-bevel + brushed finish, tidak ada z-fighting.
5. **Coda wrist:**
   - Kain wol sleeve: weave normal + beberapa lipatan/crep (displacement ringan atau normal map) sehingga bukan silinder mulus; cuff katun: weave + jahitan tepi + placket overlap; forearm: bump pori halus + variasi warna; pertahankan komposisi final §28 yang sudah lulus.
6. **Atelier props:**
   - Press ram: silinder hidrolik + baut/plat atas, die block ber-chamfer + guide pin, billet dengan **stempel `316L`** timbul, case ring blank ber-bevel bermata mesin; meja kerja tetap procedural. Bab 01/03/04/05/06 dan epilogue ikut mendapat material pass (bukan geometri baru yang mengganggu framing).

### 3. Budget, LOD & Performa
- Budget smoke baru (tetapkan & laporkan angka aktual): total watch+varian+wrist **< 220 mesh dan < 180k tris**; bagi part statis yang berbagi material ke `BufferGeometryUtils.mergeGeometries` dan part berulang (gear teeth, stitches, knurling, jewels, screws) ke `InstancedMesh`. Jangan menaikkan jumlah draw call signifikan (target ≤ +25% dari baseline).
- Build JS gzip target **≤ 210 kB**; tidak ada dependency baru.
- Kualitas: gunakan tier kualitas §31 (`data-quality`) untuk menurunkan DPR/ukuran tekstur di perangkat lambat; di CI SwiftShader jangan sampai audit timeout (jika perlu, tekstur 512 default dan hanya dial 1024).
- `prefers-reduced-motion`: tidak ada animasi tambahan; rotasi gear/balance tetap mengikuti aturan lama.

### 4. Audit Gate 16 (`g16-craft`) + Smoke + Screenshot Macro
File: `tools/audit/run.mjs`, `tools/audit/analyze.py`, `test/smoke.mjs`.
- **Smoke:** assert budget mesh/tris baru, tidak ada NaN, material/map key valid, `createWrist` tetap lolos, `portrait framing ok`; catat jumlah mesh/tris/tekstur di output.
- **Gate 16 (p375 & d1440):** canvas WebGL non-kosong di Studio; 0 console error/external/overflow; `[data-quality]` ada; laporan jumlah mesh/tris/tekstur masuk `shots.jsonl`; gate lama g1–g15 + P3 tetap.
- **Screenshot macro (untuk audit visual Director):** tambahkan capture close-up `deviceScaleFactor: 2` (clip area jam) ke artefak CI: `d1440-craft-origin.jpg` (dial/indices/case), `d1440-craft-depth.jpg` (bezel/lume), `d1440-craft-orbit.jpg` (moonphase), `d1440-craft-split.jpg` (chrono), `d1440-craft-veil.jpg` (movement/skeleton), `d1440-craft-coda.jpg` (wrist/sleeve/cuff), `d1440-craft-at02.jpg` (billet/press), `p375-craft-origin.jpg`. Simpan juga `d1440-studio-full.jpg`/`p375-studio-full.jpg` seperti biasa.
- **Kriteria visual Director:** di macro, gear teeth/indices/bevel/stitching/knurling/engraving/jewels terbaca tanpa z-fighting/artefak; material tidak plastik; tidak ada bagian yang tiba-tiba low-poly dibanding sekitarnya; performa CI tetap wajar.

### 5. Kriteria Selesai
1. Build + smoke + CI hijau 7 viewport, `violations []`, g1–g16 + P3 lolos; 0 error/external/overflow; budget mesh/tris/JS terpenuhi dan dilaporkan.
2. Macro shots menunjukkan peningkatan detail nyata di 5 model, wrist Coda, dan Atelier ch02; tidak ada regresi framing/overlap/kontras.
3. Commit terpisah (mis. `§30 detail pass: materials & geometry`), push, lapor run CI + artifact + URL preview. Update `PROGRESS.md`.

### 6. Langkah Terakhir (Wajib)
1. **Server lokal:** `npm run build && node test/smoke.mjs`; restart preview `:4173`; `curl -sI http://127.0.0.1:4173/ | head -1` → 200.
2. **Tunnel publik:** jalankan cloudflared di latar belakang, tunggu URL `https://*.trycloudflare.com` di `/data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log`, laporkan.
3. **Self-check Playwright MCP (Browserless Cloud) atau fallback lokal bila kuota 401:** buka URL trycloudflare → `browser_console_messages` (0 error) → `browser_evaluate` (scrollWidth ≤ innerWidth, `data-quality`, canvas ada) → screenshot macro/Studio desktop+mobile → `browser_close` (wajib bila MCP tersedia).
4. **Lapor ke Director:** URL preview, commit, run CI, artifact, angka mesh/tris/tekstur, daftar macro shot, catatan deviasi. Update `PROGRESS.md`.

---

## §31 Sellable & Launch Pack — Compare, Fit, Dossier, Maison, Metadata, Resilience

> **Urutan eksekusi:** setelah §30 (atau paralel setelah §29 bila disepakati Director). Jangan menunda §28 fix. Jangan sentuh `HERMES_TASK.md`.
> Load skill: `awwwards-master-director`, `frontend-design`, `ui-ux-pro-max`, `web-design-guidelines`, `gsap-framer-scroll-animation`, `lenis-smooth-scroll`, `threejs-performance`, `threejs-interaction`, `slides` (untuk halaman editorial bila perlu).

### 0. Tujuan & Batasan
- Membuat MERIDIAN terasa **layak dibeli dan layak dinilai Awwwards**: alat beli (compare, fit, dossier cetak), halaman editorial maison/colophon, metadata peluncuran, serta ketahanan performa & aksesibilitas. Tetap tanpa backend/payment/analytics/audio, tanpa request eksternal, tanpa dependency baru; semua gate lama g1–g16 + P3 tetap hijau dan tidak dilonggarkan.

### 1. Pod A — Alat Beli
File: `src/config/specs.js` (baru, single source fakta), `src/config/models.js`, `index.html`, `src/ui/compare.js` (baru), `src/ui/drawer.js`/`store.js`, `src/ui/studio.js`, `src/router.js` (bila perlu), `src/main.js`, `src/styles/compare.css` / `studio.css` / `base.css`.
- **A1. Compare panel:** tombol `Compare` (≥44px, `aria-haspopup="dialog"`) di panel Studio dan Index overlay/footer. Dialog `role="dialog" aria-modal="true"`: pilih maksimal **3 model** (checkbox/toggle), tampilkan kartu side-by-side berisi nomor, nama (Bodoni), harga, dan tabel spec dari `specs.js` yang konsisten dengan copy/model yang ada (minimal: case size/material, calibre, jewels/vph, reserve, water resistance/bidang khusus, strap); tombol `Open in Studio` per kartu (set model terpilih lalu navigasi `/studio`), `Clear`, `Close`; fokus trap, `Esc`/scrim menutup, mobile scroll horizontal/stack tanpa overflow. Jangan render ulang canvas per model di sini (kartu tipografis + monogram, bukan snapshot berat).
- **A2. Fit guide (Studio):** kontrol `Fit` di viewer/panel Studio (collapsible; tombol ≥44px): range slider lingkar pergelangan **13–21 cm**, readout mono `WRIST 17 CM · 42 MM CASE · BALANCED` + bar/arc visual rasio case terhadap pergelangan (SVG/CSS ringan, `aria-hidden`), label kategori (mis. Balanced / Oversized / Petite) berdasarkan rasio dari data spec; keyboard arrow mengubah slider; tidak mengubah kamera/rotasi/harga; reset/update saat ganti model; mobile tidak overflow. Jangan menyimpan data pribadi.
- **A3. Printable dossier:** di tray drawer, tombol `Print dossier` (≥44px) membuka dialog/print view ringkas berisi: wordmark SVG, tanggal, daftar item tray (model, opsi varian terpilih, qty, harga), total, catatan fiksi/disclaimer, referensi acak lokal (mis. `MER-XXXX`) — tanpa network. `@media print` menyembunyikan header/HUD/canvas/drawer dan hanya mencetak dossier hitam-putih yang rapi; `window.print()` dipanggil dari tombol. Empty tray: tombol disabled/tersembunyi atau menampilkan pesan. Jangan merusak gate P3 tray/g7/g8.

### 2. Pod B — Maison / Colophon & Metadata Peluncuran
File: `index.html`, `src/router.js`, `src/config/site.js`, `src/styles/maison.css` (baru), `src/main.js`, `public/og.jpg`, `public/apple-touch-icon.png`, `public/robots.txt`, `public/sitemap.xml`, `public/site.webmanifest`.
- **B1. Halaman `/maison` (Colophon):** rute baru di router (`EXACT` + `SITE.routes.maison`, theme `origin`, title/desc), view `.view--maison` di shell, link `Maison` di footer `.foot-links` (dan boleh di footer bawah; nav utama tetap 3 atau 4 bila rapi di mobile), aktif via `aria-current`. Konten editorial bahasa Inggris, memakai token Bodoni/Archivo/mono yang ada, tanpa aset eksternal:
  1. Hero editorial: kicker, H1 serif (mis. "A house of five ways to keep time."), paragraf singkat.
  2. **The five calibres:** 5 kartu ringkas (nama, kaliber, ciri khas) dari `specs.js`, link ke `/?model=...`.
  3. **How it is made:** proses (billet, enamel, 214 parts, regulation) + tautan `/atelier`.
  4. **Built without shortcuts / Colophon:** catatan teknis jujur — WebGL prosedural, tanpa model/tekstur/gambar/audio eksternal, font self-hosted OFL (Bodoni Moda, Archivo, IBM Plex Mono), tanpa tracker; credits.
  5. CTA ke Studio/Showcase; disclaimer fiksi di footer.
  - Responsif 7 viewport, reduced-motion (tanpa animasi berat), tidak ada overflow; rute lost/round-trip lama tetap.
- **B2. Metadata peluncuran:** `og:image` self-hosted `public/og.jpg` (1200×630, dibuat dari screenshot hero final §28/§30, bukan request eksternal), `og:title`, `og:description`, `og:type`, `og:url`/canonical (domain placeholder `https://meridian.example/`), `twitter:card=summary_large_image`, `twitter:title/description/image`; JSON-LD `Organization` + `ItemList` 5 `Product` (name, brand MERIDIAN, offers price/priceCurrency USD/availability, url) yang valid; `robots.txt` (allow all, sitemap), `sitemap.xml` (/, /studio, /atelier, /maison), `site.webmanifest` (name MERIDIAN, theme/background `#EFEAE0`, icons 192/512 dari monogram), `apple-touch-icon.png` 180×180 (monogram), `theme-color` ikut tema rute (update di `setMeta`/router). Semua file di `public/`, tidak ada URL eksternal yang dimuat saat runtime.

### 3. Pod C — Resilience, Adaptive Quality & Accessibility
File: `src/core/quality.js` (baru), `src/main.js`, `src/styles/base.css`/`motion.css`, `src/ui/*` (dialog/keyboard).
- **C1. Adaptive quality:** ukur FPS rolling di render loop; tetapkan tier `high|medium|low` (`html[data-quality]`): turunkan `renderer.setPixelRatio` (mis. high=min(dpr,2), medium=min(dpr,1.5), low=1) dan/atau resolusi tekstur §30, **jangan ubah ukuran CSS canvas**; hysteresis (turun bila FPS <38 selama ~2s; naik bila >55 selama ~6s; maks 2 perubahan per sesi). Pause render loop saat `document.hidden` atau view bukan rute aktif/3D tidak terlihat; resume tanpa lompatan. Hormati `prefers-reduced-motion` (tanpa animasi tambahan; jam tetap hidup).
- **C2. Keyboard & a11y:** shortcut `1–5` memilih model di Studio (setara klik tab) dan di Showcase (`scrollToModel`), `←/→` cycle model saat fokus bukan input/dialog, `?` membuka dialog `Keyboard shortcuts` (role dialog, Esc menutup, focus trap); jangan menangkap shortcut saat user mengetik di input/dialog atau modifier Ctrl/Alt/Meta. `#sr-live` (`aria-live="polite"`, sr-only) mengumumkan perubahan model/chapter ("Origin, chapter 2 of 4" / "Studio, Orbit selected") secara throttled; rail/active tab tetap `aria-current`/`aria-pressed`. Tambah CSS `@media (prefers-contrast: more)` (hairline & body lebih tegas) dan `@media (forced-colors: active)` (border/outline tetap terlihat), fokus keyboard terlihat jelas; uji zoom 200% (viewport 720×450) tanpa horizontal overflow.
- **C3. State/error polish:** pastikan tidak ada console error saat WebGL gagal/konteks hilang (fallback poster yang sudah ada tetap), rute `/studio`/`/atelier`/`/maison`/lost aman saat reload, tray tetap persisten, dan `?clock=` test hook tidak bocor ke link share.

### 4. Audit Gate 17–19 + Smoke + Screenshot
File: `tools/audit/run.mjs`, `tools/audit/analyze.py`, `tools/audit/report` (bila perlu), `test/smoke.mjs`.
- **Gate 17 `g17-sell` (p375 & d1440):**
  - Compare: buka panel, pilih 3 model, 3 kartu muncul dengan harga & spec benar (cocok `specs.js`/`models.js`), `Open in Studio` menutup panel & membawa model terpilih, `Esc` menutup, tanpa overflow.
  - Fit: slider mengubah readout & kategori, tombol/keyboard ≥44px, tanpa overflow.
  - Dossier: tambah item ke tray → `Print dossier` memunculkan dossier dengan nama model/harga/total benar; emulate `print` media → dossier terlihat, chrome/header/canvas tersembunyi; tanpa error.
- **Gate 18 `g18-story` (p375 & d1440):**
  - `/maison` via link footer: rute dikenali (bukan lost), `h1`/heading Bodoni termuat, 5 kartu calibre ada, link ke Showcase/Studio/Atelier bekerja, tidak overflow, 0 error; footer link `aria-current` saat di `/maison`; round-trip `/`↔`/studio`↔`/atelier`↔`/maison` aman.
  - Metadata: `meta[property="og:image"]`, `twitter:card`, canonical, JSON-LD valid (parse JSON, 5 Product + Organization), `robots.txt`/`sitemap.xml`/`site.webmanifest`/`apple-touch-icon.png` ada, `og.jpg` 1200×630 (cek dimensi via PIL/JS), 0 request eksternal.
- **Gate 19 `g19-resilience` (p375 & d1440):**
  - `data-quality` ada & berubah/tetap valid; pause/resume tidak error.
  - Shortcut `1–5` di Studio mengganti model/tab/URL; `?` membuka dialog shortcut, Esc menutup; `#sr-live` berubah saat model/chapter berubah; `prefers-reduced-motion` + `prefers-contrast: more` emulate → tidak error/overflow; viewport 720×450 (zoom 200%) tanpa horizontal overflow.
- **Smoke:** test parser `specs.js` konsisten (setiap model punya field wajib, harga sama dengan `models.js`), fungsi kualitas/selector murni bila ada; jangan turunkan budget §30.
- **Screenshot baru artefak:** `d1440-compare-full.jpg`, `p375-compare-full.jpg`, `d1440-studio-fit-full.jpg`, `d1440-maison-full.jpg`, `p375-maison-full.jpg`, `d1440-dossier-print.jpg`.
- Gate lama g1–g16 + P3 tetap lengkap dan hijau.

### 5. Kriteria Selesai
1. Build + smoke + CI hijau 7 viewport, `violations []`, gate g1–g19 + P3 lolos; 0 error/external/overflow; font & kontras tetap; budget §30 tidak turun.
2. Visual/audit Director: Compare rapi desktop+mobile, Fit guide jelas, dossier cetak bersih, `/maison` terasa editorial kelas maison (bukan halaman template), metadata lengkap, tidak ada regresi perilaku lama (tray, reserve, hotspot, drag, variant, deep link §29, callout §28b, loupe).
3. Commit terpisah per pod (`§31 compare/fit/dossier`, `§31 maison & launch metadata`, `§31 adaptive & a11y`), push, lapor run CI + artifact + URL preview. Update `PROGRESS.md`.

### 6. Langkah Terakhir (Wajib)
1. **Server lokal:** `npm run build && node test/smoke.mjs`; restart preview `:4173`; `curl -sI http://127.0.0.1:4173/ | head -1` → 200.
2. **Tunnel publik:** jalankan cloudflared di latar belakang, tunggu URL `https://*.trycloudflare.com` di `/data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log`, laporkan.
3. **Self-check Playwright MCP (Browserless Cloud) atau fallback lokal bila kuota 401:** buka URL trycloudflare → `browser_console_messages` (0 error) → `browser_evaluate` (scrollWidth ≤ innerWidth, panel Compare terbuka, `/maison` dikenali, `data-quality`, og:image/meta ada) → screenshot Compare/Maison desktop+mobile → `browser_close` (wajib bila MCP tersedia).
4. **Lapor ke Director:** URL preview, commit, run CI, artifact, ringkasan gate g17–g19 + screenshot baru, catatan deviasi. Update `PROGRESS.md`.

---

## §31b Horological Design Pass — "The Five Calibres" (Real Watch Realism: Closed Caseback, Real Movement, Dial/Case Detail)

> **Urutan eksekusi:** sisipan Director setelah §31 LULUS. **Bila §32 sudah berjalan (Hermes sedang mengerjakan §32): selesaikan §32 dulu sampai CI hijau & lapor, lalu kerjakan §31b ini sebelum §33.** Bila §32 belum dimulai: §31b dulu, lalu §32 memakai caseback + movement dari sini. Jangan sentuh `HERMES_TASK.md`. Jangan turunkan gate g1–g20 + P3; jangan mengurangi detail §28–§32 yang sudah lulus.
> Load skill: `awwwards-master-director`, `threejs-geometry`, `threejs-materials`, `threejs-textures`, `threejs-lighting`, `threejs-shaders`, `threejs-performance`, `threejs-animation`, `frontend-design`, `ui-ux-pro-max`.

### 0. Tujuan & Batasan
- **Masalah yang diperbaiki (keputusan user + Director):** jam saat ini terbaca terlalu sederhana — case/dial generik untuk 5 model, detail §30 tenggelam di skala hero, dan **caseback tampil terbuka/transparan tanpa penutup**. Untuk produk fiksi yang dijual sebagai *haute horlogerie*, jam 3D harus terlihat **seperti jam mekanik asli** di setiap sudut: dial macro, 360 Studio, caseback, dan exploded §32.
- **Prinsip:** kepadatan detail horologis yang nyata (bukan poligon asal banyak), **satu bahasa desain per model**, semua detail terlihat di titik fokus mata (macro, loupe, 360, caseback, exploded), tetap 60 fps & tier mobile.
- **Batasan keras:** tanpa dependency baru, tanpa aset/URL eksternal (semua tekstur prosedural canvas / geometri), tanpa backend/audio/analytics; `DIMS`/`specs.js` tetap sumber angka (case, lug-to-lug, ketebalan, calibre, jewels, vph, reserve, water); hotspot/callout anchor §28b/§30 tetap valid (posisi boleh menyesuaikan geometri baru, id & makna tidak berubah); reduced-motion tetap statis valid; fallback no-gl tetap bekerja.
- File utama: `src/gl/watch.js`, `src/gl/models/variants.js`, `src/gl/models/origin.js`, `src/gl/shapes.js`, `src/gl/materials.js`, `src/gl/worlds/*.js`, `src/gl/texturelab.js`, `test/smoke.mjs`, `tools/audit/run.mjs`, `tools/audit/analyze.py`.

### 1. Caseback Tertutup (WAJIB — jangan langsung terbuka)
- **Semua 5 model default (`explode = 0`) punya penutup belakang tertutup rapat**, bukan back terbuka/transparan tanpa penutup:
  - **Solid screw-down caseback** — Origin, Depth: cakram logam berlapis (outer ring polished + centre disc brushed + chamfer tepi), 6 sekrup/notch (slotted) di circumference ring, gasket karet hitam tipis di celah, engraving dalam (bukan print datar transparan) memuat: `MERIDIAN`, calibre (`M-01`/`M-02`), nama model, `WATER RESISTANT 50 m` / `300 m`, `STAINLESS STEEL`, serial unik per model, dan `A FICTIONAL OBJECT`.
  - **Exhibition screw-down caseback** — Orbit, Split, Veil: tetap **tertutup** oleh retaining ring logam (dengan 6 micro-screw slotted + chamfer + engraving di ring) yang membingkai jendela sapphire; di balik kaca terlihat movement nyata (lihat §2) — bukan lubang terbuka tanpa bingkai. Tidak ada celah antara case, ring, gasket, dan kaca.
- Ketebalan nyata: minimal 3 lapis (outer ring / cover disc atau window bezel / glass atau gasket) dengan z-offset berbeda; tidak z-fighting; tidak ada tepi tajam tanpa bevel.
- **Caseback terbuka hanya di exploded §32**: saat `explode > 0.05`, cover/ring/glass/screw terangkat sebagai part terpisah yang terurut (bukan `casebackG.visible = false` mendadak); saat `explode` kembali < 0.05, caseback menutup lagi. Prinsip yang sama untuk semua animasi explode/mech §32. **Lihat §8b:** untuk Orbit/Split/Veil exploded dilakukan dari depan sehingga caseback exhibition tetap tertutup; yang terangkat adalah modul khas (moonphase/column wheel/skeleton).
- Bila model memakai caseback solid, movement tetap lengkap di dalam (terlihat di exploded §32) — jangan dihapus.

### 2. Movement Realistis (Calibre) — terlihat di jendela exhibition & exploded §32
Bangun movement berlapis dari mainplate ke belakang, dengan kedalaman z yang benar (tidak saling tembus, tidak melayang):
- **Mainplate:** piringan bundar dengan perlage (tekstur canvas) + chamfer tepi + engravings kecil.
- **Gear train:** barrel (bergerigi + snailing), centre wheel, third wheel, fourth wheel, escape wheel (gigi runcing berfacet), ratchet wheel + crown wheel + click/spring. Semua di bidang z berbeda, gigi terbaca di macro, rasio & arah rotasi konsisten dengan §32 (`mechAt`) dan §29. Jumlah minimal: 6 roda + pinion terlihat.
- **Bridges (jembatan):** 2–3 jembatan rhodium atau gilt dengan **Côtes de Genève** (tekstur anisotropik + roughness map), tepi **anglage** terang (bevel mengkilap), sekrup **blued** (biru baja, slotted, countersunk), jewel bearing di **gold chaton** (ring emas + ruby merah).
- **Balance & escapement:** balance wheel berjeruji (3–4 spoke + rim screws kecil), **hairspring spiral** (geometri spiral, bukan silinder), balance cock dengan regulator/stud + shock jewel; pallet fork + pallet jewels + escape wheel terlihat jelas di Veil & exploded.
- **Rotor (automatic):** setengah lingkaran dengan bobot tepi, engraving `MERIDIAN` + `CAL. M-0x`, ball bearing (5–7 bola terlihat), berputar halus saat tidak explode; model hand-wound (Origin) memakai ratchet + crown wheel dekoratif, tanpa rotor.
- **Tanda tangan movement per model (wajib berbeda, bukan clone):**
  - **Origin M-01:** hand-wound 21 jewels — gilt bridges, Côtes de Genève lebar, balance cock sederhana, solid back.
  - **Depth M-02:** automatic 25 jewels — rhodium bridges, rotor bobot, solid screw-down back dengan engraving 300 m.
  - **Orbit M-03:** automatic moonphase 23 jewels — moonphase disc 59-tooth + 2 moon discs di balik dial, exhibition back ring.
  - **Split M-04:** automatic chronograph 27 jewels — **column wheel** (roda kolom bergerigi), lever/vertical clutch, dua subdial, exhibition back ring.
  - **Veil M-05:** automatic openworked 21 jewels — jembatan skeleton dengan anglage lebar, escapement terlihat dari depan & belakang, exhibition back ring.
- Engraving & teks memakai canvas high-res (min 512–1024 px untuk area yang terlihat macro), dengan roughness/normal response — bukan tulisan datar tanpa kontras; tetap anti-shimmer di kejauhan.

### 3. Case, Bezel, Lug, Crown, Pusher, Strap
- **Case:** profil multi-langkah (case middle brushed, chamfer polished, flank brushing halus via roughness map anisotropik); **lug ber-bevel** dengan lug hole + spring bar; caseback step.
- **Bezel per model:** Origin — polished stepped dress bezel tipis; Depth — **coin-edge knurled bezel** (60 klik §32) + ceramic insert dengan numeral timbul (bukan print) + lume pip di 12 + crown guards; Orbit — bezel tipis + domed sapphire; Split — slim bezel + tachymeter scale di rehaut; Veil — openworked bezel.
- **Crown:** fluting halus (≥24 alur), pip/tip, ukuran proporsional; Split — 2 **pump pushers** (kanan atas 2 jam & kanan bawah 4 jam) dengan collar; Depth — crown guard terintegrasi.
- **Crystal:** dome + tepi kaca terlihat (glass edge), highlight tepi + AR tint tipis; tidak menutupi dial/callout.
- **Strap:** grain kulit (tekstur canvas + roughness), **stitching** di kedua sisi, buckle + keeper loop + spring bar; bracelet steel (varian yang ada) = link bergerigi/articulated rapi (bukan tabung polos).

### 4. Dial, Indeks, Jarum & Tanda Tangan Desain per Model
- **Wajib di semua model:** applied indices berfacet (bukan kotak datar) dengan frame logam + lume insert; minuterie/chapter ring ber-skala; rehaut; logo **applied metal** (`MERIDIAN` + monogram) yang menangkap cahaya; teks print kecil tajam (`SPECS`/calibre/jewels/vph); **jarum ber-bevel facet** (dauphine/baton/sword sesuai model) dengan lume insert, central boss/cap, dan detik/subdial.
- **Origin:** guilloché lebih dalam (normal map), jarum dauphine polished, small-seconds subdial snailed di 6, indeks double-baton applied, rehaut tipis.
- **Depth:** dial matte/grain, indeks besar dengan lume tebal, jarum bolder dengan lume penuh, bezel insert ceramic dengan angka timbul, lume pip, subdial/depth gauge sesuai copy yang ada.
- **Orbit:** aperture moonphase nyata (disc + 2 moon + bintang, tepi aperture ber-chamfer), subdial 24h/pointer-date, dial celestial guilloché/sunray, jarum dauphine.
- **Split:** bicompax snailed subdial (30-menit di 3, small seconds di 9), tachymeter rehaut, baton hands dengan ujung chrono aksen, central chrono seconds, pusher pump.
- **Veil:** skeleton dial/openworked bridges dengan anglage, ring sunray/smoked, escapement terlihat, jarum skeleton.
- Angka & label tetap konsisten dengan `src/config/specs.js` (calibre, jewels, vph, reserve, water, diameter) — tidak ada angka baru yang bertentangan.

### 5. Material & Shading (prosedural, tanpa aset eksternal)
- Tambah tekstur canvas di `materials.js`/`texturelab.js`/`variants.js`: brushed steel (anisotropy map), sunray dial, snailing, perlage, Côtes de Genève, ceramic bezel, lume, engraving normal/roughness.
- Gunakan `MeshPhysicalMaterial` (clearcoat/roughness/metalness) untuk polished steel/gold; env existing §30 dipakai lebih efektif; tidak menambah postprocessing berat/HDR eksternal.
- **Instancing** untuk sekrup, jewel, gigi, stitches; **merge** geometri statis; texture **atlas**; hindari material unik berlebihan (hemat draw call).

### 6. Budget, Performa & Kompatibilitas
- **Budget geometri:** scene desktop ≤ **90.000 tris**, tier mobile/medium-low (via `core/quality.js` §31) ≤ **48.000 tris** — kurangi segmen/part mikro (skrup mikro, polish layer, tekstur resolusi) di tier rendah; `window.__meridianStats()` melaporkan `tris`, `meshes`, `textures` per model.
- Draw call tidak naik >15% dari baseline §31; JS gzip tetap di bawah ambang gate g16; tidak menambah dependency.
- Semua gate **g1–g20 + P3** tetap hijau di 7 viewport: 0 overlap (>0.5%), kontras ≥4.5:1, 0 console error, 0 external, 0 overflow, tap ≥44px; `test/smoke.mjs` tetap lulus (`portrait framing ok`, `callouts ok`, `dims ok`, `specs/fit/quality ok`).
- Hotspot & callout anchors (`dial`, `strap`, `case`, `cal`, `crown`/`crystal`, dll.) tetap valid; posisi boleh disesuaikan ke geometri baru tanpa melonggarkan gate g4/g7/g12/g16.

### 7. Interaksi dengan §32 (Exploded/mech) dan §33 (Studio Caseback)
- **§32:** exploded chapter kini untuk kelima model bab 3 (lihat §8b): `origin-3`/`depth-3` mengangkat **caseback solid tertutup** (cover/gasket/screw) lalu membuka movement §2; `orbit-3`/`split-3`/`veil-3` caseback exhibition tetap tertutup dan modul khas terangkat dari depan; `mechAt(modelId, ch, q)` tetap menggerakkan gear train/balance/bezel/lume; saat `explode = 0` jam utuh dengan caseback tertutup. Jika §32 sudah diimplementasikan dengan part sederhana, upgrade geometrinya tanpa mengubah API/state gate g20.
- **§33 S1:** toggle `Caseback` di Studio menampilkan sisi belakang **tertutup** — engraving + sekrup untuk model solid back, retaining ring + jendela sapphire + movement untuk model exhibition back. Jangan menampilkan movement "terbuka" tanpa penutup/kaca.
- **§36 (nanti):** film memakai rig final §31b — jangan render sebelum §31b lulus.

### 7a. Optical & Living Detail (wajib — disetujui user, 2026-12-29)
- **Optical realism (murah, efek besar):**
  - Crystal: AR tint tipis kebiruan/violet pada sudut grazing (view-dependent), tepi kaca terlihat (glass edge thickness), highlight specular yang bergeser saat jam diputar/drag/scroll (env/light sweep, deterministik dari state rotasi — bukan animasi acak).
  - Dial depth: rehaut miring, chapter ring sebagai part terpisah, bayangan gradient halus di bawah applied indices & logo applied metal (decal gradient, tanpa SSAO), logo/monogram menangkap cahaya.
  - Contact AO mikro: di bawah lug, strap/bracelet, sela case-lug, dan **gasket hitam tipis** di celah caseback; bayangan kontak jam terjaga di permukaan.
- **Living mechanics (kecil di kode, besar di rasa):**
  - Balance amplitude mengikuti `reserve` (mis. faktor `0.55 + 0.45 * reserve/42`, deterministik) — bukan berdenyut konstan.
  - Rotor (Depth/Orbit/Split/Veil) berputar karena inersia drag/scroll (damped, deterministic dari delta rotasi/scroll, bukan loop tetap); hand-wound Origin memutar ratchet/crown wheel saat winding.
  - Gigi meshing fase-benar sesuai rasio jumlah gigi (tidak saling tembus); rasio konsisten dengan `mechAt` §32.
  - Slot sekrup caseback sejajar rapi (variasi sudut ≤ 2°, kebiasaan watchmaker asli); crown berputar saat winding; pusher Split punya travel tekan (depressed saat start/stop/reset); bezel Depth punya micro-snap per klik; lume Depth "charge" lalu decay halus deterministik dari `q`.
- **Strap & hardware:** ketebalan kulit 4.2 mm dengan edge paint, pori kulit (normal map), jahitan stitching 3D, ujung strap melengkung (bukan potongan datar), buckle dengan prong/tang + engraving monogram, keeper loop duduk di kurva; bracelet = link articulated dengan chamfer tepi.
- **Silhouette 375:** kelima model harus dapat dibedakan pada lebar ≤220 px (Depth: knurl + crown guard; Orbit: aperture moonphase; Split: bicompax + pump pusher; Veil: skeleton/anglage; Origin: dress tipis) — verifikasi lewat screenshot `p375-horo-*`.
- Semua prosedural (canvas/shader/uniform, tanpa aset eksternal, tanpa postprocessing berat); reduced-motion = pose statis representatif (tanpa roll/breathing/inersia); tetap dalam budget tris & draw call §6.
- **Debug state & gate:** perluas `window.__meridianStats().watch` dengan `living = { balanceAmp, rotorAngle, screwSlotsAligned, crystalAR, gasket, rotorType, signature }` dan `silhouette` per model; g20b (d1440) meng-assert: `crystalAR === true`, `gasket === true`, `screwSlotsAligned === true`, `rotorAngle` berubah setelah drag/scroll (model ber-rotor), `balanceAmp` lebih tinggi pada reserve tinggi vs rendah, `rotorType === 'hand-wound'` untuk Origin dan `'automatic'` untuk lainnya, `silhouette` kelima model unik.

### 7b. Surface Imperfection & Grounding Pass *(amandemen Director, 2026-12-29; aditif, jangan longgarkan §7a/§8b/g20b yang sudah ada)*

**Hasil cek kode:** roughness/anisotropy map (brushed steel, Geneva, perlage), clearcoat, AR iridescence, env studio prosedural via PMREM (`env.js`, 8 light cards × 3 tema), dan contact shadow di Studio (`worlds/studio.js` radial plane) **sudah ada**. Tiga celah kecil yang ditutup di sini — semuanya prosedural, deterministik, tanpa aset eksternal, tanpa postprocessing berat, tanpa draw call berarti:

1. **Crystal & caseback smudge (fingerprint haze).** Tambah roughness/clearcoat-roughness halus pada crystal (dan exhibition caseback bila ada): canvas 512 px (boleh di-bake ke map yang sudah ada; maks +1 texture unit per model), pola noise/arc samar dengan alpha ≤0.35, area ≤15% permukaan, deterministik per model. Terlihat hanya saat light sweep/grazing; **tidak boleh** mengganggu keterbacaan dial, kontras teks, atau `crystalAR === true`. Debug: `watch.finish = { smudge: true, edgeWear: true, scratches: true, grounding: true }`.
2. **Edge wear & micro-scratches** pada case flank, chamfer, buckle, crown, caseback rim (**bukan** dial): edge wear = roughness sedikit lebih rendah + albedo +4–6% pada bevel; micro-scratch = hairline acak deterministik (≤40 per model, panjang 4–20 px, opacity 0.05–0.12) di map roughness/normal yang ada. Tidak mengubah silhouette, tidak menambah mesh.
3. **Grounding contact shadow di Showcase, Atelier & Coda (bukan hanya Studio).** Plane radial-gradient lembut (pola `shadowTex` Studio, opacity puncak ≤0.28, `depthWrite:false`) di bawah watch: Showcase (chapter model + finale lineup), Atelier (bila watch tampil), Coda wrist. Skala/posisi mengikuti pose & skala watch; saat `explode > 0.15` opacity turun bertahap hingga ≤0.05 (jam terangkat), kembali saat solid. **Tidak** menutupi teks/CTA/leader line dan tidak menaikkan overlap/contrast probe; area teks tidak boleh terkena plane. Reduced/low-tier: shadow tetap ada statis (low: radial lebih sederhana). Total tambahan draw call ≤2 per world.

**Gate (aditif `g20b-horology`):**
- `watch.finish` keempat flag true di 5 model; tri/draw call dalam budget §6 (+≤2 draw call); texture per model naik ≤1.
- Smudge: dengan debug toggle read-only (`window.__meridianDebug?.smudge(false)` atau setara) bandingkan capture area crystal on/off → mean abs diff 0.3–4/255 (halus, bukan blotch); `crystalAR === true` tetap; kontras teks/dial tidak turun.
- Edge wear/scratch: capture makro caseback/crown → stddev lokal pada area bevel/scratch di atas baseline flat namun di bawah ambang noise berlebih; tidak terlihat di siluet 375.
- Grounding: di Showcase chapter Origin & finale lineup, pixel tepat di bawah case lebih gelap dari field ≥6%; plane tidak berada di bawah elemen teks (overlap probe tidak berubah); Studio shadow tetap; reduced-motion shadow tetap statis.
- Screenshot: retake `d1440-horo-origin-dial.jpg`, `d1440-horo-depth-dial.jpg`, `d1440-horo-veil-dial.jpg`, `d1440-horo-origin-3-exploded-full.jpg`, `d1440-craft-crown.jpg` (atau nama crown/caseback yang ada); tambah `d1440-grounding-origin.jpg` dan `d1440-grounding-finale.jpg` (opsional bila flaky). Cek visual: smudge halus (bukan noda), shadow tidak berbentuk kotak.
- Smoke: `smudgeAlpha(seed, u, v)` deterministik ∈ [0, 0.35]; `groundShadowOpacity(explode)` monoton turun 0.28 → ≤0.05 saat explode 0 → 0.5; `scratchCount(model)` ≤40 dan deterministik.

**Eksekusi:** kerjakan sebagai bagian dari §31b saat ini (bila §31b sudah dilaporkan final sebelum amandemen terbaca, buat commit lanjutan `§31b finish pass: smudge, wear, grounding` sebelum melapor ulang). Jangan ubah assertion gate lama; hanya menambah.

### 8. Gate `g20b-horology` (p375 & d1440) + Smoke + Screenshot
- **Smoke (`test/smoke.mjs`):** untuk 5 model via `createWatch`/variants: (a) caseback cover tertutup ada & terlihat saat default (`explode=0`), jumlah screw/slot ≥4; (b) part movement ≥ ambang (gear ≥6, bridge ≥2, jewel ≥10, screw ≥8, balance + hairspring); (c) bounds tidak NaN, sejalan `DIMS`; (d) tri budget per model ≤ budget; (e) `mechAt` §32 tetap lulus; (f) dispose bersih.
- **Expose debug state** (read-only) untuk audit, mis. `window.__meridianStats().watch = { model, tris, meshes, textures, caseback: 'closed'|'open', casebackType: 'solid'|'exhibition', screws, gears, bridges, jewels, rotor }`.
- **Gate 20b (p375 & d1440):**
  - Caseback: semua model default `caseback === 'closed'`; `screws >= 4`; `casebackType` sesuai model (solid Origin/Depth, exhibition Orbit/Split/Veil); setelah masuk `origin-3` q≈0.45 (exploded) caseback offset/terbuka (`caseback === 'open'` atau part caseback terdorong), q≈0.98 kembali `closed`.
  - Movement: `gears >= 6`, `bridges >= 2`, `jewels >= 10`, `screws >= 8`, rotor ada untuk Depth/Orbit/Split/Veil; `hairspring`/balance ada.
  - Diferensiasi model: signature map unik (mis. `signature: 'hand-wound-gilt' | 'auto-rotor-300m' | 'moonphase' | 'column-wheel' | 'openworked'`) berbeda untuk kelima model.
  - Exploded signature (§8b): kelima model bab 3 → `explode(0.10)=0`, `explode(0.45)>0.05`, `explode(0.98)=0`, `kind` sesuai (`back` Origin/Depth, `front` Orbit/Split/Veil), Origin/Depth `caseback open` di tengah & `closed` di awal/akhir, Orbit/Split/Veil `caseback closed` di semua sampel + part front terangkat, callout anchor model terlihat/inVp di tengah, pixel diff tengah vs utuh, reduced statis explode 0.
  - Optical & living (§7a): `crystalAR === true`, `gasket === true`, `screwSlotsAligned === true`; `rotorAngle` berubah setelah drag/scroll untuk model automatic (Origin `hand-wound`); `balanceAmp` beda antara reserve tinggi vs rendah; `silhouette` unik 5 model.
  - Budget: `tris <= 90000` (desktop) dan tier lebih rendah (`medium`/`low`) menurunkan tris/segmen (assert `tris` turun atau `pixelRatio` turun).
  - Regresi: 0 console error, 0 overflow, 0 overlap, kontras tetap; screenshot.
- **Screenshot baru (wajib, close-up jam memenuhi frame, tanpa UI via hide selector yang ada):**
  - `d1440-horo-{origin,depth,orbit,split,veil}-dial.jpg` (5 shot macro depan: dial, indeks, jarum, case/bezel).
  - `d1440-horo-{origin,depth,orbit,split,veil}-back.jpg` (5 shot macro belakang: caseback tertutup + engraving / exhibition window + movement).
  - `p375-horo-origin-dial.jpg`, `p375-horo-veil-back.jpg` (2 shot mobile).
  - Exploded per model (§8b): `d1440-origin-3-exploded-full.jpg` (retake), `d1440-depth-3-exploded-full.jpg`, `d1440-orbit-3-exploded-full.jpg`, `d1440-split-3-exploded-full.jpg`, `d1440-veil-3-exploded-full.jpg`, `p375-orbit-3-exploded-full.jpg`.
  - Retake `d1440-craft-coda.jpg` + `d1440-craft-{origin,depth,orbit,split,veil}.jpg` agar mencerminkan geometri baru (opsional: seragamkan 2880×1800).

### 8b. Exploded Signature per Model (disetujui user, 2026-12-29 — menggantikan "hanya `origin-3`")

- **Tujuan:** kelima model punya momen exploded sendiri di bab 3-nya (`origin-3`, `depth-3`, `orbit-3`, `split-3`, `veil-3`) yang memamerkan tanda tangan kaliber masing-masing dari §2/§4 — bukan clone gaya Origin. API `mechAt(modelId, ch, q)`/state `explode` §32 tetap dipakai; jangan melonggarkan `g20-vitrine` (probe `origin-3` & callout tetap lolos, boleh ditambah assertion baru).
- **Envelope seragam (semua model, bab 3):** `q<0.22` utuh (`explode=0`) → `0.22–0.62` part terpisah rapi sepanjang sumbu (offset monoton, tanpa clipping/tabrakan/z-fighting, easing halus) → `0.62–0.92` merakit kembali → `q≥0.92` utuh (`explode=0`). Deterministik dari `q`; `prefers-reduced-motion`: utuh statis `explode=0` (tanpa animasi), callout/readout tetap.
- **Per model (wajib berbeda):**
  - **Origin `origin-3` — full calibre axial:** caseback solid (cover + gasket + 6 screw) terangkat ke belakang; movement hand-wound gilt (mainplate, gear train, 2–3 bridge, balance + hairspring, ratchet/crown wheel) terpisah berurutan; tanpa rotor; merakit kembali rapi.
  - **Depth `depth-3` — 300 m caseback + lume:** fokus lume (`LUME 100%` + HUD tetap) sambil caseback solid 300 m (cover ber-engraving + gasket hitam) terangkat; rotor berbobot + automatic bridges/gear train terangkat terbatas; dial tetap; lume glow terlihat; menutup kembali.
  - **Orbit `orbit-3` — moonphase module (dari depan):** caseback exhibition tetap tertutup; modul moonphase di bawah dial terangkat ke depan sejajar sumbu (cam 59-tooth, dua cakram bulan, star dome, gear); cam maju satu step diskret selama exploded (tetap memenuhi cek `camTurns` kelipatan 59-tooth §32), lalu kembali.
  - **Split `split-3` — column wheel + chronograph (dari depan):** caseback exhibition tetap tertutup; column wheel (8 kolom), chrono bridge, lever/clutch, dan pump pusher (kanan atas/bawah) terpisah ke depan; column wheel berputar terlihat & pusher travel, chrono sweep §32 tetap jalan; lalu menyatu.
  - **Veil `veil-3` — skeleton & escapement (dari depan):** caseback exhibition tetap tertutup (sesuai copy "There is no caseback to open"); jembatan skeleton + balance + hairspring + escapement terangkat ke depan seperti tray watchmaker; balance berdenyut selama terpisah; lalu menutup.
- **Amandemen §1 untuk exploded:** kalimat "Caseback terbuka hanya di exploded §32" berlaku untuk **Origin/Depth** (cover solid terangkat saat `explode>0.05`). Untuk **Orbit/Split/Veil** caseback exhibition (retaining ring + 6 micro-screw + gasket + sapphire) **tetap tertutup** selama exploded karena exploded dilakukan dari depan; default `explode=0` semua model tetap `caseback='closed'`.
- **Part & debug state:** beri nama group part (`explode-cover`, `explode-gasket`, `explode-gears`, `explode-bridges`, `explode-balance`, `explode-rotor`, `explode-moonphase`, `explode-columnwheel`, `explode-pushers`, `explode-skeleton`, dst.) dan ekspos read-only `window.__meridianStats().watch.explode = { active, q, kind: 'back'|'front', parts: [{ name, offset }], caseback }` (atau field setara yang dibaca gate). `explodeAt(modelId, ch, q)` (atau `mechAt(...).explode` + offsets) diekspor untuk smoke.
- **Smoke (`test/smoke.mjs`):** untuk 5 model × bab 3: `explode(0.1)=0`, `explode(0.45)>0.05`, `explode(0.98)=0`, nilai tidak NaN; offset part terurut & berbeda per model; Origin/Depth `kind='back'` + part cover/gasket ada; Orbit/Split/Veil `kind='front'` + part khas ada (`moonphase`/`columnwheel+pushers`/`skeleton+escapement`), caseback tetap closed; `mechAt` §32 tetap lolos; dispose bersih.
- **Gate `g20b-horology` (p375 & d1440) tambahan:** untuk tiap model di bab 3 q≈0.10, 0.45, 0.98: `explode(0.10)=0`, `explode(0.45)>0.05`, `explode(0.98)=0`; `kind` sesuai; Origin/Depth `caseback==='open'` di tengah & `'closed'` di awal/akhir; Orbit/Split/Veil `caseback==='closed'` di semua sampel + part front terangkat (`parts` offset >0); pixel canvas q≈0.45 berbeda dari q≈0.98 (diff > threshold); callout anchor model (`origin-3`, `orbit-3`, `split-3`, `veil-3`) tetap terlihat & `inVp` di q≈0.45, tidak overlap teks; 0 error/overflow; reduced-motion: explode statis 0 + callout tetap.
- **Screenshot baru:** `d1440-origin-3-exploded-full.jpg` (retake dengan geometri §31b), `d1440-depth-3-exploded-full.jpg`, `d1440-orbit-3-exploded-full.jpg`, `d1440-split-3-exploded-full.jpg`, `d1440-veil-3-exploded-full.jpg`, dan `p375-orbit-3-exploded-full.jpg` (mobile). Sertakan di laporan + `d1440-{model}-horo` shots.
- **Budget:** exploded hanya mengubah transform group part yang sudah ada (tanpa menambah mesh baru di luar §31b); tris/mesh tetap dalam budget §6; matikan animasi/hidden group saat tidak di bab exploded.

### 9. Urutan Kerja & Commit
1. **Caseback tertutup + movement realistis** (solid/exhibition, screw/gasket/engraving, mainplate/gear/bridge/jewel/screw/balance/hairspring/escapement/rotor, signature per model) — jangan ubah dial dulu.
2. **Dial, indeks, jarum, case/bezel/crown/pusher/strap per model** (applied indices, snailed subdial, moonphase aperture, bicompax, skeleton, lug bevel, knurling, stitching).
3. **Material/tekstur + budget/perf** (canvas textures, anisotropic, clearcoat, instancing, tier detail).
4. **Exploded signature per model (§8b)** — Origin/Depth dari belakang (cover solid + gasket), Orbit/Split/Veil dari depan (moonphase / column wheel+pushers / skeleton+escapement) dengan envelope `q` seragam; API `mechAt`/`explode` §32 dipertahankan.
5. **Gate `g20b-horology` + smoke + screenshot (termasuk 6 shot exploded §8b) + retake craft**; CI 7 vp hijau `violations []`.
6. **Laporan** ke Director dengan URL preview, commit, run CI, artifact, ringkasan angka (`tris`, `meshes`, `screws`, `gears`, `bridges`, `jewels` per model) + tabel exploded per model + catatan deviasi.

### 10. Langkah Terakhir (Wajib)
1. `npm run build && node test/smoke.mjs` hijau.
2. Pastikan preview lokal `http://127.0.0.1:4173` 200 (`curl -sI`), restart bila perlu; jalankan `cloudflared tunnel --url http://localhost:4173 > /data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log 2>&1 &`, tunggu URL `https://*.trycloudflare.com` di log, laporkan URL publik.
3. Self-check Playwright MCP pada URL trycloudflare tersebut (atau fallback lokal/CI artifact bila MCP 401): `browser_navigate` → `browser_console_messages` → `browser_evaluate` cek overflow → `browser_close` (hemat kuota Browserless).
4. Update `PROGRESS.md` + lapor Director: URL preview, commit, run CI, artifact, ringkasan gate `g20b-horology`, daftar screenshot, catatan deviasi. Jangan sentuh `HERMES_TASK.md`.

---

## §32 Showcase — "The Vitrine": Mechanical Scrub, Macro Light, Exploded Chapter, Collection Index & Finale Lineup

> **Urutan eksekusi:** setelah §31 selesai (wajib setelah §28 lulus, §28b callout, §29 deep link/horology, §30 detail, §31 compare/specs/metadata). Jangan sentuh `HERMES_TASK.md`.
> Load skill: `awwwards-master-director`, `gsap-framer-scroll-animation`, `lenis-smooth-scroll`, `threejs-animation`, `threejs-lighting`, `threejs-interaction`, `threejs-performance`, `frontend-design`, `ui-ux-pro-max`, `web-design-guidelines`.

### 0. Tujuan & Batasan
- Showcase tetap **zero-input membaca** (scroll saja sudah cukup), tapi setiap bab detail terasa seperti *mechanical demonstration* sinematik, bukan sekadar kamera berputar. Semua fitur tetap jalan di `prefers-reduced-motion` (statis/deterministik), tanpa dependency baru, tanpa request eksternal, tanpa mengubah copy/harga/urutan 5 model × 4 bab + finale/Coda, tanpa melonggarkan gate g1–g21 + P3.

### 1. Mechanical Cause-and-Effect Scrubbing
File: `src/gl/worlds/showcase.js`, `src/gl/models/variants.js`, `src/gl/models/*.js`, `src/gl/watch.js`, `src/story/showcase.js`, `test/smoke.mjs`.
- Buat fungsi murni `mechAt(modelId, ch, q)` (diekspor untuk smoke) yang memetakan progres bab `q∈[0,1]` ke parameter mekanis deterministik; terapkan di update 3D Showcase (tidak bentrok dengan live horology §29):
  - **Origin** — `origin-3`: rotor/gear train/balance bergerak halus mengikuti `q` (caseback hidup); `origin-4` tetap tenang.
  - **Depth** — `depth-2`: bezel berputar **60 klik** nyata (rotasi insert/coin-edge terkuantisasi per klik, sinkron readout `BEZEL 000°..120°`); `depth-3`: ambient meredup + `emissiveIntensity` lume pada indices & hands naik bertahap (lume glow), readout `LUME 100%`.
  - **Orbit** — `orbit-3`: cam 59-tooth maju diskret per "hari" + moon disc/star dome mengikuti `q`; `orbit-2` tetap fase aktual §29.
  - **Split** — `split-3`/`split-4`: sweep chronograph + register 30 menit tersapu `q` (bukan hanya DOM), pusher tidak perlu klik.
  - **Veil** — `veil-3`: balance berdenyut dengan amplitudo mengikuti `q`, bridge/skeleton membuka halus (opacity/posisi kecil) agar escapement terlihat.
- Reduced-motion: semua parameter statis di pose representatif (mis. bezel 50%, lume 100%, balance diam) — bukan `NaN`/hilang.

### 2. Chapter Inspection Camera & Light Rigs
File: `src/gl/worlds/showcase.js`, `src/gl/keyframes.js`, `src/gl/env.js`, `src/gl/materials.js`.
- Setiap bab detail (`origin-3`, `depth-2`, `orbit-3`, `split-3`, `veil-3`) dapat **light cue** halus (raking key light, rim, reflective sweep) via uniform/intensitas lampu yang di-lerp dari `q`, tanpa postprocessing berat.
- Tambah momen **dolly-in makro** singkat di tengah bab detail (kamera mendekat ~8–12% ke part yang dibicarakan lalu kembali) tanpa mengubah zona copy; update `POSES`/`cameraAt` dan pastikan `portrait framing ok` + overlap gate 7 viewport tetap hijau. Callout §28b tetap menempel dan tidak overlap.
- Opsional ringan: vignette/paper grain CSS halus di Showcase (tidak menutupi teks, reduced off).

### 3. Exploded Caseback Chapter (`origin-3`)
File: `src/gl/watch.js`/`variants.js`/`worlds/showcase.js`, `src/ui/callouts.js`, `src/story/showcase.js`.
- Di `origin-3` ("Open the back and the argument ends."): `q<0.22` utuh; `0.22–0.62` caseback ring + rotor + bridges + gear train **terpisah rapi sepanjang sumbu** (exploded view terurut, tanpa clipping/tabrakan); `0.62–0.92` merakit kembali; `q≥0.92` utuh. Callout `CAL. M-01 · 21 JEWELS · 21,600 VPH` (§28b) menempel ke movement dan tetap terlihat sepanjang bab.
- Tidak mengubah pose/overlap; reduced-motion: tampil utuh statis + callout (tanpa animasi explode).

### 4. Collection Index + Chapter Scrubber
File: `index.html`, `src/story/showcase.js`, `src/ui/*` (index overlay/rail), `src/styles/showcase.css`, `src/config/specs.js`.
- Upgrade overlay Index menjadi editorial **Collection Index**: 5 model (nomor, nama Bodoni, tagline/kicker, harga "from $…" + 3 spec kunci dari `specs.js`), masing-masing **4 tick bab** (`01–04`) yang menyala sesuai bab aktif (scroll-spy); tombol `Open in Studio` (set model + navigasi `/studio`) dan `Compare` (buka compare panel §31); klik tick/model melompat ke bab (`scrollToModel`/chapterRange); fokus trap, Esc/scrim menutup, keyboard Enter/Space; mobile stack tanpa overflow.
- Rail/HUD menampilkan indikator bab `CH 02 / 04` (atau 4 dot) yang update saat scroll; tetap `aria-current`/`aria-pressed`; tidak menambah canvas.

### 5. Finale — "The Collection" Lineup
File: `index.html` (finale), `src/gl/worlds/showcase.js`, `src/story/showcase.js`, `src/styles/showcase.css`.
- Finale menampilkan 5 jam di plinth/baris dengan **reveal bertahap mengikuti scroll** (spread + stagger halus, bayangan kontak); di bawah tiap jam label editorial `01 Origin — from $2,850` (nominal dari config/specs, bukan hardcode) + tautan kecil ke model/Studio.
- CTA finale: `Compare the collection` (buka compare panel §31) dan `Make it yours` (ke `/studio`); tombol ≥44px, fokus jelas; mobile: lineup scroll horizontal/stack rapi tanpa overflow horizontal halaman; reduced: lineup statis rapi.
- Jangan mengubah teks finale yang ada ("One house. Five ways to keep time.") selain penambahan label/CTA.

### 6. Ambient Life + Per-Model Share Metadata
- **Ambient:** micro-drift kamera idle sangat halus (±0.5°) dan parallax pointer desktop (maks 6px, hanya di Showcase, tidak mengganggu drag/scroll); dust motes/paper grain tipis opsional; **mati total saat reduced-motion / sentuh**.
- **Per-model meta:** saat `?model=` valid dibuka, update `document.title`, `meta[name=description]`, `og:title`, `og:description`, `og:image` ke model tersebut (mis. `public/og-origin.jpg` .. `og-veil.jpg`, 1200×630 self-hosted dari macro §30/final shot); kembali ke default saat tanpa model/route lain. `canonical`/`og:url` tetap domain placeholder; 0 request eksternal.

### 7. Audit Gate 20 (`g20-vitrine`) + Smoke + Screenshot
File: `tools/audit/run.mjs`, `tools/audit/analyze.py`, `test/smoke.mjs`.
- **Smoke:** unit test `mechAt`: nilai valid untuk semua model/bab, monoton/terkuantisasi (Depth 60 klik), tidak ada NaN; anchor callout origin-3 valid; fungsi `specs` tetap konsisten.
- **Gate 20 (p375 & d1440):**
  - Mechanical: Depth `depth-2` q≈0.2 vs q≈0.8 → state bezel berbeda & readout `BEZEL` sesuai; `depth-3` q≈0.8 → emissive lume > q≈0.1; Split sweep berbeda; Orbit cam step berbeda; Veil balance berbeda.
  - Exploded: `origin-3` q≈0.45 → offset explode > threshold; q≈0.98 → offset ≈0; callout terlihat; tanpa overlap/overflow.
  - Index: buka Index → 5 model × 4 tick ada, tick aktif = bab saat ini, `Compare` & `Open in Studio` bekerja, Esc menutup; rail/HUD `CH xx / 04` update.
  - Finale: 5 label nama+harga cocok config; CTA `Compare the collection` membuka compare; `Make it yours` ke Studio; tidak overflow.
  - Meta: `/?model=orbit` → title/og:image orbit & `og-orbit.jpg` 1200×630 ada; `/` tanpa query → meta default; 0 error/external.
  - Reduced-motion: viewport reduced → mech statis (tanpa error), explode statis, callout tetap, ambient mati.
- **Screenshot baru:** `d1440-showcase-index-full.jpg`, `p375-showcase-index-full.jpg`, `d1440-origin-3-exploded-full.jpg`, `d1440-depth-3-lume-full.jpg`, `d1440-finale-collection-full.jpg`, `p375-finale-collection-full.jpg`.
- Gate lama g1–g19 + P3 tetap lengkap dan hijau.

### 8. Kriteria Selesai
1. Build + smoke + CI hijau 7 viewport, `violations []`, g1–g20 + P3 lolos; 0 error/external/overflow; kontras & font tetap; budget §30 tidak turun.
2. Visual Director: bab detail terasa mekanis hidup (bezel klik, lume, cam bulan, chrono, balance), exploded `origin-3` rapi dan kembali utuh, Index editorial + tick bab akurat, finale lineup menjual dengan CTA bekerja, ambient halus, meta per model benar; zero-input Showcase tetap.
3. Commit terpisah (`§32 vitrine: mechanical & lights`, `§32 vitrine: exploded & index/finale`, `§32 vitrine: meta & ambient`), push, lapor run CI + artifact + URL preview. Update `PROGRESS.md`.

### 9. Langkah Terakhir (Wajib)
1. **Server lokal:** `npm run build && node test/smoke.mjs`; restart preview `:4173`; `curl -sI http://127.0.0.1:4173/ | head -1` → 200.
2. **Tunnel publik:** cloudflared di latar belakang, tunggu URL `https://*.trycloudflare.com` di `/data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log`, laporkan.
3. **Self-check Playwright MCP (Browserless Cloud) atau fallback lokal bila 401:** buka URL trycloudflare → `browser_console_messages` (0 error) → `browser_evaluate` (scrollWidth ≤ innerWidth, Index buka/tutup, tick bab aktif, `?model=orbit` meta berubah, callout origin-3 ada) → screenshot Index/finale/exploded desktop+mobile → `browser_close` (wajib bila MCP tersedia).
4. **Lapor ke Director:** URL preview, commit, run CI, artifact, ringkasan gate g20 + screenshot baru, catatan deviasi. Update `PROGRESS.md`.

---

## §33 Studio, Atelier & Maison — Craft, Ownership & Living Colophon

> **Urutan eksekusi:** setelah §32 selesai. Jangan turunkan gate g1–g20 + P3; jangan sentuh `HERMES_TASK.md`. Koordinat/kamera mengikuti hasil final §28/§28b/§29/§30.
> Load skill: `awwwards-master-director`, `frontend-design`, `ui-ux-pro-max`, `threejs-interaction`, `threejs-animation`, `threejs-performance`, `lenis-smooth-scroll`, `web-design-guidelines`, `slides`.

### 0. Tujuan & Batasan
- Melengkapi halaman selain Showcase agar tiap rute punya "momen" khas dan nilai jual: Studio untuk **kepemilikan & ekspresi**, Atelier untuk **proses & presisi**, Maison untuk **cerita & bukti craft**, 404 untuk **kepribadian**. Tanpa backend/payment/analytics/audio, tanpa dependency baru, tanpa request eksternal; reduced-motion & a11y tetap.

### 1. Studio — Ownership & Expression
File: `src/gl/worlds/studio.js`, `src/ui/studio.js`, `src/gl/watch.js`/`variants.js`, `src/config/models.js`, `src/config/specs.js`, `src/styles/studio.css`, `index.html`.
- **S1. Caseback view toggle:** tombol `Caseback` / `Front` (≥44px, `aria-pressed`) di viewer Studio memutar watch halus ke belakang (pose kamera belakang, 450–550ms; reduced instan) sehingga movement + caseback engraving §30 terlihat; hotspot & hotspot-focus §28b tetap bekerja di kedua sisi; drag rotasi tetap; `data-studio-view="front|back"`; deep link `?view=back` (§29 parser diperluas) dan `Copy link` menyertakan `view` bila back; ganti model/Reset tidak merusak state; tombol tidak bentrok dengan Loupe/Chrono/Fit.
- **S2. Export configuration card:** tombol `Save card` (≥44px, di near Reserve/panel) membuat PNG 1200×1500 via 2D canvas (tanpa network): field paper, wordmark SVG/monogram, snapshot watch (`getWorld().snapshot()`), nama model (Bodoni), harga, chip opsi varian + ukuran strap, kalimat "MERIDIAN — a fictional object" + URL deep link teks; trigger download `meridian-<model>-<case>-<dial>.png` via `a[download]` + `toBlob`; status `Card saved` (`aria-live="polite"`) reset ~1.6s; tidak masuk tray dan tidak mengubah state.
- **S3. Strap length selector:** grup `Strap length` di panel Studio: `S · 150 mm`, `M · 160 mm` (default), `L · 170 mm` untuk strap leather/rubber (untuk bracelet opsi `S/M/L` links tetap boleh); tanpa ubah harga; state tersimpan di varian/session, masuk `buildStudioQuery` (`size=m|l|s`), dossier §31, export card, dan reset saat Reset/standard; tidak merusak gate varian/harga/g7/g8. Jika terlalu invasif, minimal simpan sebagai preferensi terpisah di panel — jangan ubah skema harga.
- **S4. Hotspot keyboard nav:** hotspot `<button>` dapat dilalui Tab; saat fokus di hotspot, `←/→`/`↑/↓` memindah fokus antar-hotspot, `Enter/Space` membuka kartu, `Esc` menutup; `aria-expanded` benar; tidak menangkap panah saat fokus di input/slider.
- **S5. Touch parity & inertia (disetujui user, 2026-12-29):** di viewer Studio, dukung **pinch-to-zoom 1×–2.5×** (dua pointer, `pointerdown/move/up` dengan pointer capture; jarak antar-pointer → skala kamera/objek, bukan zoom halaman), **drag dengan inersia** (setelah `pointerup` rotasi lanjut melambat lalu settle; damping deterministik) + **double-tap reset** ke pose standar; `touch-action: none` hanya di area viewer (halaman tetap bisa scroll di luar viewer); tidak bentrok dengan drag 3D, Loupe, hotspot, atau Fit guide; reduced-motion: tanpa inersia (langsung settle) tetapi pinch tetap berfungsi; expose state `data-zoom` / `__meridianStats().studio.zoom` untuk gate g21 (simulasi pinch via CDP `Input.dispatchTouchEvent` atau pointer events sintetis → zoom berubah >1.2×, double-tap → kembali 1×, inersia berhenti <1.5s; 0 error/overflow).

### 2. Atelier — Process Navigation & Live Test
File: `src/story/atelier.js` (atau padanan), `src/gl/worlds/atelier.js`, `index.html`, `src/styles/atelier.css`, `src/router.js` (query §29), `src/main.js`.
- **A1. Bench rail + deep link:** rail vertikal/kiri-bawah editorial untuk 6 bab + `FIFTY YEARS` (nomor + judul singkat), scroll-spy aktif, klik/keyboard (`1–7`, Enter) lompat ke bab; `/atelier?ch=4` deep link mendarat di bab 04 (validasi 1..6 + epilogue `e`/`7`; invalid → bab 1 tanpa error). Rail tetap 44px target, tidak menutupi copy/callout, mobile ringkas/tidak overflow.
- **A2. Live test readouts (scrub-linked):**
  - Bab 03: readout mono `FIRING 1/3 · 800°C` → `2/3` → `3/3` mengikuti progres + kiln ring/glow halus (reduced static).
  - Bab 05: **timegrapher trace** — kanvas/SVG strip kertas dengan jalur beat error & amplitude bergerigi halus yang bergerak/berubah mengikuti progres scroll (deterministik dari `q`, bukan loop acak), sinkron dengan readout rate/amplitude yang ada; reduced: trace statis valid; tidak menambah WebGL context; jangan menimpa copy.
  - Bab 06/epilogue: CTA `Make it yours` → Studio dengan Origin terpilih (tombol ≥44px); epilogue tetap zero-input.
- **A3. Callout & §30 detail tetap:** callout §28b menempel pada geometri §30, tidak tertimpa rail/trace.

### 3. Maison — Living Colophon
File: `index.html` (view maison), `src/styles/maison.css`, `src/config/colophon.js` (baru), `public/maison-*.jpg`, `src/main.js`.
- **M1. Editorial stills self-hosted:** 3–4 gambar editorial (mis. `public/maison-dial.jpg` crop macro dial, `public/maison-movement.jpg` Veil movement, `public/maison-atelier.jpg` ch02 billet, `public/maison-wrist.jpg` Coda wrist) diambil dari screenshot final §30/§32, dikompres wajar (<200 kB/ea), `loading="lazy"`, `alt` deskriptif, caption editorial + hairline brass. Tidak ada URL eksternal.
- **M2. Design specimens interaktif-ringan:** blok "The system": (a) 6 swatch palet tema (klik/Enter menyalin hex + status `Copied`), (b) spesimen tipografi Bodoni/Archivo/IBM Plex Mono dengan skala, (c) grid konstruksi monogram SVG (lingkaran + meridian + M) dengan toggle grid on/off; semua keyboard accessible, reduced tanpa animasi.
- **M3. Truthful colophon stats:** blok "By the numbers" dari `src/config/colophon.js` yang diisi angka aktual build (jumlah mesh/tris dari smoke §30, 5 kalibrasi, 3 font OFL, 0 request eksternal, 0 tracker, 0 dependensi runtime tambahan); update angka di file config bila budget §30 berubah. Jangan mengklaim angka palsu.
- **M4. Private viewing / service strip (fiksi):** dua kartu editorial "Private viewing" & "Service for fifty years" (copy English, konsisten dengan janji 50 tahun di epilogue; tanpa form/backend, CTA ke Studio & `/atelier`), tetap dalam disclaimer fiksi.
- **M5. Route share cards (disetujui user, 2026-12-29):** buat `public/og-studio.jpg`, `public/og-atelier.jpg`, `public/og-maison.jpg` (1200×630, JPEG ≤120 KB, self-hosted; diambil dari rig/still final §30–§35 — Studio: watch 3/4 hero; Atelier: bench/billet/blueprint; Maison: editorial still/wordmark). Pasang di `<head>` per rute: `og:image` + `og:image:width/height` + `twitter:image` + `twitter:card=summary_large_image`; home tetap `og.jpg`; pada `/?model=<id>` meta model §32 tetap menang; kembali ke default saat route lain. Perluas g23 (dan g18): untuk tiap rute `/studio`, `/atelier`, `/maison` `og:image` menunjuk file yang ada, ter-decode 1200×630, ≤120 KB, 0 URL eksternal; canonical/og:url tetap placeholder domain.

### 4. Lost Time (404) & Global Polish
File: `index.html` view lost, `src/styles/*`, `README.md`, `package.json`.
- **404 editorial:** tampilkan jam kecil/wordmark + headline Bodoni yang ada, live local time mono (pakai `horology.js` §29) dan tautan jelas kembali ke Showcase/Studio/Atelier/Maison; tombol `Wind the watch` (opsional, tombol ≥44px) memutar balance/gear SVG/3D kecil atau sekadar animasi jarum sampai detik berikutnya lalu `Still ticking. Head back →`; reduced statis; route lost tetap dikenali.
- **Dokumen & fallback:** selesaikan item P3 lama — `package.json`/`README.md` name `MERIDIAN V2` (bukan `MERIDIAN 01`), catatan audit/CI + cara probe lokal di README, wording poster JS-off di `index.html` (tanpa klaim berlebihan), pastikan `aria-label`/title konsisten.

### 5. Audit Gate 21–23 + Smoke + Screenshot
File: `tools/audit/run.mjs`, `tools/audit/analyze.py`, `test/smoke.mjs`.
- **Gate 21 `g21-studio-craft` (p375 & d1440):**
  - Caseback: klik toggle → `data-studio-view="back"`, canvas berbeda (pixel diff), hotspot masih bisa diklik/kartu terbuka, toggle/Esc kembali ke front; `?view=back` restore; `Copy link` memuat `view=back`.
  - Save card: klik `Save card` → event download dengan filename `.png` (simpan/cek ukuran >10 kB dan PNG valid via PIL di analyze bila tersedia); status `Card saved`; tidak mengubah tray.
  - Strap length: pilih `L` → `location.search` memuat `size=l`, dossier memuat `170 mm`, Reset kembali default; harga tidak berubah.
  - Hotspot keyboard: fokus hotspot, panah pindah fokus, Enter buka kartu, Esc tutup.
- **Gate 22 `g22-atelier-craft` (p375 & d1440):**
  - `/atelier?ch=4` → bab 04 aktif & rail `04` aktif; rail 6+1 item; klik/keyboard ke bab 06 & epilogue; shortcut `1–7` bekerja; invalid `?ch=99` → bab 01 tanpa error.
  - Bab 03 firing readout berubah `1/3→3/3` sepanjang bab; bab 05 timegrapher trace ada, non-kosong, berubah antara dua posisi scroll; reduced → statis non-kosong; CTA `Make it yours` membawa ke Studio dengan Origin terpilih.
  - Callout §28b tidak overlap dengan rail/trace/copy; 0 error/overflow.
- **Gate 23 `g23-maison-living` (p375 & d1440):**
  - Semua still `maison-*.jpg` loaded (`naturalWidth>0`, self-hosted, 0 external), caption/alt ada; swatch copy bekerja & status `Copied`; grid monogram toggle; stats block cocok `colophon.js`; kartu viewing/service ada; link ke `/studio` & `/atelier` bekerja; 0 overflow/error.
  - 404: URL acak → view lost, jam lokal terbaca, link kembali bekerja, `Wind` tidak error, reduced statis; README/package name `MERIDIAN V2`.
- **Smoke:** test parser query `view`/`size`, `colophon.js` konsisten dengan specs, `mechAt`/atelier readout pure helper, budget §30 tidak turun.
- **Screenshot baru:** `d1440-studio-caseback-full.jpg`, `p375-studio-caseback-full.jpg`, `d1440-studio-card.png` (download export bila bisa disalin), `d1440-atelier-trace-full.jpg`, `p375-atelier-trace-full.jpg`, `d1440-maison-living-full.jpg`, `p375-maison-living-full.jpg`, `d1440-lost-full.jpg`.
- Gate lama g1–g20 + P3 tetap lengkap dan hijau.

### 6. Kriteria Selesai
1. Build + smoke + CI hijau 7 viewport, `violations []`, g1–g23 + P3 lolos; 0 error/external/overflow; budget §30 tetap; font/kontras tetap.
2. Visual Director: Studio caseback view bersih + movement/engraving terlihat, export card layak dibagikan, ukuran strap rapi; Atelier rail + timegrapher trace + firing readout terasa presisi; Maison living colophon kaya editorial dengan stills tajam + specimen; 404 berkarakter; dokumen bersih.
3. Commit terpisah per area (`§33 studio craft`, `§33 atelier rail & trace`, `§33 maison living & 404/docs`), push, lapor run CI + artifact + URL preview. Update `PROGRESS.md`.

### 7. Langkah Terakhir (Wajib)
1. **Server lokal:** `npm run build && node test/smoke.mjs`; restart preview `:4173`; `curl -sI http://127.0.0.1:4173/ | head -1` → 200.
2. **Tunnel publik:** cloudflared di latar belakang, tunggu URL `https://*.trycloudflare.com` di `/data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log`, laporkan.
3. **Self-check Playwright MCP (Browserless Cloud) atau fallback lokal bila 401:** buka URL trycloudflare → `browser_console_messages` (0 error) → `browser_evaluate` (scrollWidth ≤ innerWidth, `/studio?view=back` state, `/atelier?ch=4` bab aktif, `/maison` stills loaded, 404 links) → screenshot Studio caseback/Atelier trace/Maison desktop+mobile → `browser_close` (wajib bila MCP tersedia).
4. **Lapor ke Director:** URL preview, commit, run CI, artifact, ringkasan gate g21–g23 + screenshot baru, catatan deviasi. Update `PROGRESS.md`.

---

## §28 Verdict Ulang Director — LULUS (P0/P1 teratasi)

**Audit basis:** commit `2b8e5a6`, CI run `52071214265` (success), artifact `audit-v4` id `17962016248`; `report.json`: 343 points, `violations []`, overlapMax 0.05, minContrast 4.85 (≥4.5), 0 console error/external; 22 gate rows termasuk g1–g11 + P3, probe beat Coda d1920 (`beatsOnly`, `beatsMax<=1`), 63 screenshot full-UI.

**Verifikasi visual (screenshot baru):**
- **Coda wrist** (`d1440/p375/t768/d1920-coda-3-full.jpg`): sekarang terbaca jelas sebagai lengan berjas wol charcoal berlipat + manset katun bone + pergelangan hangat + jam; tidak ada lagi rim gerigi/tabung; fade menyatu ke field. **LULUS.**
- **Atelier bab 02** (`d1440/p375-at-02-full.jpg`): ram press, billet 316L berstempel `316L`, die block, dan case ring blank ber-bore terbaca jelas dengan contact shadow. **LULUS.**
- **Coda beat overlap** (`d1920-coda-3-full.jpg`): hanya satu beat terlihat; probe gate 10/11 `beatsMax<=1` lolos di 7 viewport. **LULUS.**
- **P1:** tab Studio desktop 5 kolom satu baris; patina epilogue lebih dalam (dial aged, steel warm, leather gelap). **LULUS.**
- Catatan non-blocking: `d1440-studio-full.jpg` pada artefak ini menangkap jam dalam posisi terputar (samping) — reset rotasi sebelum screenshot full-UI pada batch Studio berikutnya (§33/§34).

**Status:** §28 **LULUS FINAL**. §28b (Callout Layer) dan §28c (CI Parallelization) sekarang boleh dieksekusi; §28c disarankan lebih dulu agar audit berikutnya lebih cepat.

---

## §34 On the Wrist — Anatomy, Tailoring & Studio Try-On

> **Urutan eksekusi:** setelah §33 selesai (membutuhkan rig wrist final §28/§30, varian + deep link §29, Fit guide §31, dan Studio caseback/strap length §33). Jangan sentuh `HERMES_TASK.md`.
> Load skill: `awwwards-master-director`, `threejs-geometry`, `threejs-materials`, `threejs-textures`, `threejs-lighting`, `threejs-animation`, `threejs-performance`, `threejs-interaction`, `frontend-design`, `ui-ux-pro-max`, `web-design-guidelines`.

### 0. Tujuan & Batasan
- Jadikan bagian tubuh pemakai jam (**Coda "On the Wrist"**) sebagai *hero shot* yang meyakinkan seperti fotografi produk, lalu bawa rig yang sama ke **Studio "On the wrist" try-on** untuk semua model/varian — fitur jual paling kuat.
- **Jangan** menambah tangan/jari, tubuh, wajah, atau simulasi kain physics penuh; tetap crop tengah lengan. Tanpa dependency baru, tanpa request eksternal/HDRI eksternal, tanpa audio. Jangan ubah copy/harga/varian/rute; reduced-motion tetap statis; semua gate g1–g23 + P3 tetap hijau dan tidak dilonggarkan.

### 1. Anatomi & Kulit (`src/gl/models/wrist.js`, `src/gl/texturelab.js`)
- **Profil pergelangan:** lathe/loft anatomis (taper ~0.98 → 1.25, rasio ellipse ~1.23/0.60, panjang ~5.0–5.2) dengan sedikit tonjolan tulang pergelangan (ulnar styloid) halus, ridge tendon lembut, dan wrist crease tipis; siluet tidak boleh terbaca silinder.
- **Material kulit:** `MeshPhysicalMaterial` sheen ~0.35 (`sheenColor #E8C3A6`), albedo warm-neutral `#B9896C` dengan variasi halus procedural (sedikit lebih merah di bawah strap, sedikit lebih terang di punggung pergelangan), pore/roughness normal map dari `texturelab`, hint vellus/peach fuzz via roughness/normal (bukan strand), tanpa efek uncanny.
- **Kontak & tekanan:** kulit sedikit tertekan di bawah strap (indentasi ~0.01–0.02) dan sedikit menonjol di tepi strap; caseback menempel tanpa gap; bayangan kontak jam → kulit, cuff → kulit, lengan → kertas; AO di bawah strap/case.

### 2. Tailoring & Kain (`src/gl/models/wrist.js`)
- **Cuff kemeja:** placket overlap dengan jahitan tepi, **kancing manset + lubang kancing** (geometri kecil/instanced), celah dalam manset gelap tipis, tenun katun normal map; cuff mengintip ~1–1.5 cm di luar ujung jas.
- **Sleeve jas:** wol charcoal `#22242a` dengan twill weave normal, **lipatan/breaks lembut** (3–4 crease halus di sisi lengan) dan ketebalan hem (bukan tepi kertas), sedikit lapisan dalam terlihat; fade ke field tetap seperti sekarang.
- **Strap & hardware:** tepi strap bevel, stitching, keeper duduk di kurva, buckle/tang rata, tension strap; semua nama mesh smoke (`forearm`, `cuff`, `sleeve`, `keeper-0`, `keeper-1`, `buckle`, `clasp`) dipertahankan; tidak ada part melayang.

### 3. Coda — Wrist Roll, Light Sweep & Micro-Callout
File: `src/gl/worlds/wrist.js`, `src/story/coda.js`, `src/gl/env.js`/`materials.js`, `src/ui/callouts.js`, `index.html`, `src/styles/showcase.css`.
- **Beat 3 ("Turn it to the light."):** wrist root ikut berputar halus (~±6–8°) mengikuti progres `q` (bukan hanya kamera); refleksi/env berputar sehingga kilau menyapu crystal/indices/bezel, kain menangkap raking light, bayangan bergeser di kertas. Tambah **idle micro-breathing** sangat halus (mati saat reduced-motion).
- **Beat 1–2:** lipatan sleeve/cuff "settle" lembut saat lengan naik; strap tension + keeper slide + clasp close punya pulse visual halus (tanpa audio); ambang `BND`, HUD, dan CTA tidak berubah.
- **Opsional micro-callout beat 3:** maksimal **1** callout (`SAPPHIRE · AR-COATED` atau `42 MM ON THE WRIST`) via modul callout §28b — muncul setelah wrist settle (q ~0.85) lalu memudar sebelum CTA; desktop saja atau mobile bila ruang cukup; tidak pernah overlap copy/HUD/CTA; hidden di luar Coda (perluas gate 12).
- Reduced-motion: pose final statis (tanpa roll/sweep/breathing), callout tetap terbaca bila aktif.

### 4. Studio — "On the Wrist" Try-On + Light Scenes
File: `src/gl/worlds/studio.js`, `src/ui/studio.js`, `src/gl/models/wrist.js`, `src/config/models.js`/`specs.js`, `src/router.js` (query §29), `index.html`, `src/styles/studio.css`.
- **Toggle `Object / On the wrist`** (≥44px, `aria-pressed`) di viewer Studio: mode wrist memakai rig pergelangan + model/varian/panjang strap yang sedang dipilih (warna case/dial/strap/bezel mengikuti varian; bracelet/strap sesuai model). `data-studio-mode="object|wrist"` di `.view--studio`.
- **Deep link & share:** `?view=wrist` diperluas dari parser §29/§33; `Copy link` menyertakan `view=wrist`; restore saat load/popstate; Reset standard mengembalikan object view + varian default.
- **Interaksi:** drag memutar pergelangan (yaw terbatas ±35° dari pose 3/4, atau 360° halus — pilih yang tidak merusak framing), keyboard nudge tetap; **hotspot tetap `<button>`** dan memproyeksikan ke jam di pergelangan (kartu + focus §28b bekerja); **Loupe §29** bekerja di mode wrist; **Caseback §33** hanya di mode object (klik Caseback saat wrist → kembali object + view back); **Fit guide §31** mengubah proporsi pergelangan (lingkar 13–21 cm) di mode wrist; **Save card §33** memakai snapshot wrist bila mode wrist.
- **Light scenes:** kontrol `Daylight / Evening / Night` (segmented ≥44px, `aria-pressed`) tersedia di Studio (minimal mode wrist): mengganti env/lampu (daylight netral, evening hangat, night redup dengan **lume glow** pada Depth/indices); field tetap kontras ≥4.5:1 dan teks panel tidak berubah warna bermasalah; reduced: pergantian instan tanpa animasi.
- **Mobile:** pergelangan + jam berada di area viewer atas, tidak menutup tab/panel/hotspot/kartu; tanpa overflow horizontal; panel varian & harga tetap berfungsi; tidak ada layout shift.

### 5. Audit Gate 24 (`g24-wrist`) + Smoke + Screenshot
File: `tools/audit/run.mjs`, `tools/audit/analyze.py`, `test/smoke.mjs`.
- **Smoke:** part bernama wrist tetap ada; bounding box keeper/buckle di envelope; cek geometri baru (kancing manset/crease) tidak NaN; budget mesh/tris dilaporkan dan tidak melebihi **< 260 mesh / < 220k tris** total (atau budget §30 + maks +10% dengan alasan).
- **Gate 24 (p375 & d1440):**
  - Coda: beat 3 menampilkan wrist (pixel diff vs beat 0), beat 3 callout (bila ada) terlihat di q≈0.9 dan hidden di CTA; gate 10/12 tetap lolos; reduced statis tanpa error.
  - Studio wrist: klik toggle → `data-studio-mode="wrist"`, canvas berbeda (diff > threshold), panel varian & harga tetap jalan, pilih varian mengubah canvas, hotspot diklik membuka kartu, drag mengubah canvas, `?view=wrist` restore, `Copy link` memuat `view=wrist`, Reset kembali object + default; Loupe terbuka; Caseback mengembalikan object/back; Fit slider mengubah proporsi; light scenes mengubah canvas (Night lume Depth > Daylight); 0 error/overflow; reduced instant.
  - Gate lama g1–g23 + P3 tetap lengkap dan hijau.
- **Screenshot baru:** `d1440-coda-3-full.jpg` & `p375-coda-3-full.jpg` (terbarui), `d1440-coda-beat3-callout-full.jpg` (bila ada), `d1440-studio-wrist-full.jpg`, `p375-studio-wrist-full.jpg`, `d1440-studio-wrist-night-full.jpg`.

### 6. Kriteria Selesai
1. Build + smoke + CI hijau 7 viewport, `violations []`, g1–g24 + P3 lolos; 0 error/external/overflow; kontras & font tetap; budget mesh/tris dilaporkan.
2. Visual Director: Coda beat 3 terasa seperti foto lengan berjas + manset + jam (anatomi, lipatan kain, kancing, kontak/tekanan strap, kilau crystal); Studio mode wrist meyakinkan untuk 5 model + varian, light scenes berguna, mobile rapi; tidak ada regresi gate/tray/deep link/callout/loupe.
3. Commit terpisah (`§34 wrist anatomy & tailoring`, `§34 coda roll & callout`, `§34 studio wrist try-on & lights`), push, lapor run CI + artifact + URL preview. Update `PROGRESS.md`.

### 7. Langkah Terakhir (Wajib)
1. **Server lokal:** `npm run build && node test/smoke.mjs`; restart preview `:4173`; `curl -sI http://127.0.0.1:4173/ | head -1` → 200.
2. **Tunnel publik:** cloudflared di latar belakang, tunggu URL `https://*.trycloudflare.com` di `/data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log`, laporkan.
3. **Self-check Playwright MCP (Browserless Cloud) atau fallback lokal bila 401:** buka URL trycloudflare → `browser_console_messages` (0 error) → `browser_evaluate` (scrollWidth ≤ innerWidth, `/studio?view=wrist` mode wrist, toggle Object/Wrist, light scene Night, `/coda` beat 3 tidak overlap) → screenshot Studio wrist/Coda desktop+mobile → `browser_close` (wajib bila MCP tersedia).
4. **Lapor ke Director:** URL preview, commit, run CI, artifact, ringkasan gate g24 + screenshot baru, catatan deviasi. Update `PROGRESS.md`.

---

## §30a Technical Reference & Dimension Model (menyatu dengan §30 Detail Pass)

> **Sifat:** addendum untuk §30/§33/§34. Dikerjakan bersamaan dengan §30 (jangan menunggu batch lain). Jangan menyalin file/gambar/PDF/STEP pihak ketiga ke repo; hanya memakai angka, rasio, dan prinsip teknik. Jangan sentuh `HERMES_TASK.md`.
> Load skill: `threejs-geometry`, `threejs-materials`, `threejs-performance`, `awwwards-master-director`, `web-design-guidelines`.

### 0. Referensi (acuan engineering, bukan aset)
- **Miyota NH35A / NH06B, Epson VL57B, Ronda technical drawings** — prinsip: hand-fitting stack height (hour/minute/second), dial diameter & dial feet, casing ring, stem/crown centerline, clearance jarum ke crystal.
- **OpenMovement OM10** (open source) — proporsi main plate, bridge, gear train, barrel/ratchet, posisi jewel/screw untuk Veil & Atelier ch04–05.
- **Mun Watches Orion case drawings** — konstruksi case body + stepped caseback, bevel, double-domed sapphire, gasket; total height konsisten.
- **Wikimedia Commons / Project Gutenberg escapement diagrams** (public domain) — geometri escape wheel, pallet fork, balance + hairspring, rasio roda gigi.
- **Watch Design Lab / Marathon OS checklist** — case bore & depth, hand-to-crystal clearance, crown/stem, lug-to-lug, wrist fit, estimasi berat.
- **Larangan:** jangan pakai nama/merek asli, logo, atau trade dress model nyata; jangan unduh/salin PDF, STEP, atau gambar ke `public/`; semua geometri/tekstur tetap procedural.

### 1. Single Source Dimensi `src/config/dims.js`
- Ekspor `DIMS` per model/calibre dalam **milimeter** (dan helper konversi ke unit scene, mis. `U = 1 / 21` atau sesuai skala case yang ada): `caseDia`, `caseHeight`, `lugToLug`, `lugWidth`, `dialDia`, `rehaut`, `handStack` (hour/minute/second/chrono), `crystalDome`/`crystalThickness`, `crystalInnerClearance`, `crownDia`/`crownLen`, `stemZ`, `bezelHeight`, `strapWidth`, `strapThickness`, `weightEst` (opsional).
- Angka wajib **konsisten dengan copy/model yang sudah ada** (Origin 42mm, Depth 44mm/300m, Veil 5.8mm, Split, Orbit; jangan mengubah copy). Isi field yang belum ada dengan nilai desain wajar dan dokumentasikan di komentar; jadikan sumber tunggal untuk watch/variants/wrist/Studio/Fit guide §31/callout/blueprint.
- `checkDimensions(modelId)` murni (tanpa Three/DOM): mengembalikan `{ ok, errors[] }` — `handStack.top < crystalInnerClearance`, `dialDia < caseDia - 2*rehaut`, `crown` sejajar `stemZ`, `lugWidth === strapWidth`, rasio lug-to-lug/case wajar, tidak ada nilai ≤0/NaN. Dipakai di `test/smoke.mjs` untuk 5 model.

### 2. Penerapan ke Geometri & Visual
- `src/gl/watch.js`/`variants.js`/`wrist.js`: turunkan posisi/tinggi jarum, crystal dome + clearance, dial ratio, crown/stem, lug/strap width dari `DIMS` (bukan magic number tersebar). Ubah profil case agar mencerminkan konstruksi nyata: case band + bevel + stepped caseback, gasket line, crystal dome; pastikan tidak ada jarum menembus crystal dan dial tidak terpotong rehaut di semua pose.
- Veil/Atelier ch04–05: susun ulang proporsi gear train/bridge/barrel mengikuti prinsip OM10 (rasio roda gigi tetap konsisten dengan 3Hz / 6 beat/s); pastikan smoke timing/ratio tetap lolos.
- Fit guide §31: pakai `lugToLug`, `caseDia`, `caseHeight` dari `DIMS` untuk rekomendasi & visual rasio pergelangan; Studio `Save card`/Dossier memakai `caseDia`/`caseHeight` yang sama.
- **Blueprint line-art (Atelier bab 01 + Maison):** SVG procedural dari `DIMS` — siluet case/crystal/dial + dimension line (`Ø42.0`, `L2L`, tinggi, lug) dengan font mono, terintegrasi dengan sketsa ch01; bukan gambar impor. Reduced: statis; tanpa overflow.

### 3. Audit & Smoke
- `test/smoke.mjs`: `checkDimensions` ok untuk 5 model; assert geometri watch (hand stack di bawah crystal, dial dalam rehaut, crown/stem sejajar, lug–strap match) memakai `DIMS`; budget §30 tidak turun.
- Gate 16 (`g16-craft`) diperluas: `DIMS`/checkDimensions lulus, screenshot macro tetap; bila blueprint SVG ditambahkan, cek elemen ada & non-kosong.
- Lapor angka `DIMS` ringkas di laporan akhir; 0 error/external/overflow; gate lama tetap hijau. Langkah Terakhir mengikuti §30 (preview :4173, tunnel, self-check, browser_close, lapor).

---

## §35 Motion System — "Maison in Motion" (Full Choreographed Animation)

> **Urutan eksekusi:** setelah §34 selesai (membutuhkan seluruh rig/komponen final §28–§34). Jangan sentuh `HERMES_TASK.md`.
> Load skill: `awwwards-master-director`, `gsap-framer-scroll-animation`, `lenis-smooth-scroll`, `threejs-animation`, `threejs-shaders`, `threejs-postprocessing` (hanya untuk teknik ringan non-heavy), `threejs-performance`, `frontend-design`, `ui-ux-pro-max`, `web-design-guidelines`.

### 0. Prinsip: "Full Animation" yang Terkurasi
- Semua rute dan momen utama punya motion yang dirancang — **bukan** berarti semua elemen bergerak terus-menerus. Awwwards menilai koreografi, ritme, dan restraint; gerakan konstan di teks justru menurunkan kualitas. Target: setiap interaksi/scroll/transisi terasa hidup dan disengaja, 60fps di desktop, tetap nyaman di HP, dan `prefers-reduced-motion` menghormati aksesibilitas.
- Tanpa dependency baru (GSAP + Lenis + Three.js + CSS sudah ada), tanpa audio, tanpa custom cursor, tanpa postprocessing berat (bloom/DOF penuh), tanpa request eksternal. Jangan mengubah copy/harga/rute/fungsi; jangan melonggarkan gate g1–g24 + P3; jangan membuat animasi yang menunda interaksi atau membuat screenshot gate menangkap state setengah jadi.

### 1. Motion Tokens & Bahasa Gerak (`src/core/motion.js`, `src/styles/motion.css`)
- Token CSS: `--dur-instant: 120ms`, `--dur-fast: 180ms`, `--dur-base: 280ms`, `--dur-scene: 560ms`, `--dur-cinema: 1100ms`, `--dur-hero: 1500ms`; easing: `--ease-out: cubic-bezier(.16,1,.3,1)`, `--ease-in-out: cubic-bezier(.65,0,.35,1)`, `--ease-spring: cubic-bezier(.34,1.56,.64,1)` (spring hanya untuk overlay/tombol kecil, bukan teks panjang).
- Helper murni (diuji smoke): `stagger(i, step, base)`, `sceneTimeline`/durasi, `motionPath(reduced)` → `{ duration: 0, immediate: true }` saat reduced. Satu ticker GSAP + satu rAF render; sinkronkan Lenis → ScrollTrigger → GSAP → Three.js `ticker`.
- Prinsip: hanya `transform`/`opacity`/`clip-path`/filter ringan (hindari layout thrash); `will-change` selektif dan dilepas setelah selesai; tidak ada flash >3Hz (WCAG); tidak ada teks body yang terus bergerak.

### 2. Choreography per Layer
File: `src/main.js`, `src/styles/motion.css`/`base.css`/`showcase.css`/`atelier.css`/`studio.css`/`maison.css`, `src/ui/*`, `src/gl/worlds/*`, `src/gl/models/*`, `src/story/*`.
1. **Loading & hero entrance:** staged timeline ≤1.5s (wordmark rule draw → nav fade → H1 line-mask stagger → sub/cue → camera watch settle; hero tidak memblokir klik). WebGL init: poster→canvas crossfade 400ms + shimmer hairline; font swap tanpa lompatan layout.
2. **Route transitions & continuity:** wipe/FIELD fade untuk `/`, `/studio`, `/atelier`, `/maison`, `lost`; FLIP/shared-element untuk wordmark & header rule; Showcase→Studio mempertahankan model terpilih dengan kamera fly-through yang sudah ada + easing baru; `/studio`→`/` kembali ke chapter model terpilih; durasi 360–520ms (reduced <400ms/instan); state router tidak menunggu animasi.
3. **Scroll & editorial reveals:** line-mask/clip reveal heading aktif ≤650ms, stagger body/kicker; ghost numerals parallax ringan; HUD readout digit roll/count; progress hairline; chapter keluar cepat; ScrollTrigger scrub untuk elemen dekoratif (bukan copy yang sedang dibaca); semua dibersihkan saat route leave.
4. **Micro-interactions UI:** magnetic underline nav, fill brass sweep tombol, monogram meridian line draw/rotate saat hover, tray count bump + badge pop, drawer/sheet spring + item stagger, swatch hover lift + selected ring pulse, option change subtle pop, copy-link/status toast slide, hotspot pulse ring (halus), callout draw-on + label slide, modal/dialog backdrop fade + panel scale/spring, focus ring pulse halus.
5. **Watch & 3D mechanical life (sinergi §29/§30/§32/§34):** balance 3Hz & escape tick 6×/s; gear train mengikuti rasio; sweep chrono 1/6s (Split); moonphase/star dome (Orbit); rotor/barrel (Origin/Veil); light sweep/env rotation per bab; exploded parts stagger + reassemble; particle dissolve ember/liquid; lume glow pulse di Depth night; wrist roll/breathing + sleeve settle + keeper slide + clasp pulse; caseback flip; loupe lens spring; callout anchor dot pulse.
6. **Atelier & Maison & 404:** sketsa ch01 draw-on (stroke-dashoffset), press impact impulse halus (micro-shake ram + dust/paper jolt, bukan gempa), kiln pulse 3× di ch03, part assembly stagger ch04, timegrapher trace draw ch05, epilogue patina sweep; Maison reveal on enter + stills clip/parallax tipis + specimen hover + monogram grid draw; 404: jam berdetak + balance wind animation.
7. **Ambient layer (opsional ringan):** dust motes/paper grain drift sangat halus, breathing camera; hanya saat tab visible & view aktif; otomatis mati di reduced / quality low (§31).

### 2a. Transition Score — Satu Partitur untuk Transisi Rute *(amandemen Director pasca audit §29/§30 ronde 1)*

**Keputusan: pertahankan arsitektur yang ada, ganti cara mengaturnya.** Persistent WebGL stage + shader wipe tema-aware + fly-through kamera + stagger DOM justru teknik yang paling cocok untuk proyek ini. **JANGAN** ganti ke View Transitions API (akan kalah terkontrol dengan stage WebGL persistent), jangan tambah library. Yang dibenahi: dari "beberapa animasi paralel dengan timing lepas" menjadi **satu koreografi per transisi**. Rujukan kode: `src/router.js` (`is-route-wipe`, `swapTo`, `applyTheme`), `src/gl/router.js` (`modeFor`, `variantFor`, `play`), `src/gl/wipe.js`, `src/styles/motion.css` (`.route-wipe`), `src/styles/base.css` (`.view.is-leaving/.is-entering .view-inner > *`).

1. **Satu timeline konduktor per transisi rute.** Saat ini hairline `.route-wipe` selesai 380ms sedangkan wipe 560ms → terasa dua efek terpisah. Satukan: hairline kuningan digambar mengikuti tepi wipe (muncul/hilang seiring progress mask shader), DOM fade-out/fade-in dan lerp field/aksen tema di-fold ke durasi total yang sama (wipe 560ms, fly 700ms), semuanya read dari token `--dur-*` §1 (tidak ada angka magic baru). Satu `gsap.timeline()` per navigasi; kelas transisi dipasang/dilepas oleh timeline itu saja.
2. **Scope transisi `.view-inner` dipersempit.** Aturan `.view-inner > *` saat ini kena juga anak `position: fixed` (penyebab bug loupe "meluncur dari 0,0" di §29). Terapkan entrance/leave hanya ke blok konten (mis. tambah kelas eksplisit `.view-anim` pada section/blok yang memang dianimasikan, atau `:not([data-static])`); elemen overlay/fixed (loupe, tray, drawer, HUD, callout) tidak boleh mewarisi transisi rute.
3. **Cross-fade env/tema saat ganti model di Studio.** Orbit saat ini instan menjadi navy tanpa transisi. Tambah env/background cross-fade ±400ms saat berpindah model (termasuk warna field halaman) — wajib menyatu dengan perbaikan P0-3 audit (penerapan `THEMES.orbit` ke CSS vars saat Orbit aktif).
4. **FLIP/shared-element untuk elemen yang "pindah".** Wordmark + header rule (sudah direncanakan §2.2) ditambah kartu produk Studio→Showcase dan tray→dossier: ukur `getBoundingClientRect` sebelum/sesudah, animasi hanya `transform` (FLIP), tanpa dependency baru. Jika FLIP kartu terasa berisik, cukup cross-fade + slide pendek — prioritas rendah, jangan korbankan 60fps.
5. **Konten fly mode tidak boleh "pop".** DOM swap terjadi di p≥0.32 penerbangan Showcase↔Studio; assert rute baru sudah `ready` (font/asset/first render) sebelum konten terlihat, atau tunda swap ke ambang yang aman. Tidak boleh ada frame dengan konten setengah masuk.
6. **Varian wipe bermakna, bukan arbitrer.** Atelier = ripple (pertahankan), 404 = chromatic (pertahankan); pertimbangkan varian *light-sweep/brass band* untuk rute yang masuk/keluar Studio sebagai pembeda identitas. Pixel dissolve generik hanya untuk kasus yang tak terkategori. Jangan buat lebih dari 4 varian.
7. **Anti-tumpang-tindih transisi.** Navigasi kedua saat transisi pertama berjalan harus di-queue atau di-reject (bukan menumpuk dua wipe/DOM fade sekaligus); cek juga `popstate` dan deep-link restore (`?model=...` §29) tidak memicu wipe ganda.

### 2b. Transition Refinement — Koreografi Transisi Tingkat Lanjut *(amandemen Director, 2026-12-29)*

Semua butir di bawah adalah bagian dari satu motion conductor (§2a.1); token dari §1; tidak menambah dependency; tetap 60fps dan `prefers-reduced-motion` aman.

1. **Theme crossfade per model (paper ↔ dark) — 560ms sinkron dissolve.** Ganti pergantian token warna instan di batas model dengan crossfade `--field`, `--fg`, `--fg-dim`, `--accent`, `--line` (mis. via `@property`/WAAPI atau JS lerp root style) selama 560ms (`--dur-scene`) yang dimulai di titik tengah dissolve (TURNS) dan selesai bersamaan dengan selesai dissolve; env map/background 3D dan grain ikut crossfade. Teks harus tetap terbaca selama transisi (jangan turun di bawah 4.5:1 pada frame tengah; bila perlu switch warna teks di 50%). `prefers-reduced-motion`: instan. Debug: `__meridianStats().motion.themeMix` (0..1).

2. **Chapter text handoff — satu bab di layar, arah mengikuti scroll.** Hapus crossfade opacity 300ms yang membuat dua bab tumpang-tindih saat scroll cepat (penyebab ghost heading pada screenshot finale §32). Ganti dengan handoff scrub-linked: bab keluar `opacity 1→0` + `translateY 0→-4px` dalam 160ms setara progress; bab masuk `opacity 0→1` + `clip-path inset(0 0 100% 0)→inset(0)` / line-mask stagger baris (kicker → heading → body → readout) dalam 420ms; hanya satu bab `is-active` penuh pada posisi diam; saat scroll balik, animasi reverse (keluar/masuk bertukar). Pada lompatan (`scrollToModel`/`1–5`/index tick), target langsung masuk penuh tanpa memutar bab perantara (snap). Reduced-motion: hard swap ≤120ms. Debug: `motion.chapter = { from, to, p }`.

3. **Calibre-specific dissolve per model (bukan generik).** Partikel dissolve mengikuti material model: **Origin** serpihan gilt/ember hangat; **Depth** gelembung air halus naik; **Orbit** debu bintang/moon dust; **Split** percikan kuningan + satu garis sweep chrono; **Veil** serpih kaca/bridge tipis. Warna partikel diinterpolasi dari palet model asal → model tujuan sepanjang 900ms (±, seragam semua pasangan); jumlah partikel dalam budget existing (`particles.js` cloud yang ada, tanpa draw call baru berarti); low-tier/reduced: ganti crossfade 200ms tanpa partikel. Pastikan tidak ada frame kosong di tengah (jam keluar dan masuk overlap minimal 15% waktu).

4. **Direction-aware route transition & continuity rute baru.** Urutan rute untuk arah wipe: `showcase (0) → studio (1) → atelier (2) → maison (3) → journal (4)`; rute maju = wipe kiri→kanan, mundur/`popstate` = kebalikan; kedalaman history menentukan arah. Varian per tujuan (bukan arbitrer): Studio = brass light-sweep; Atelier = ripple; Maison = curtain; 404 = chromatic; **Reserve = brass sweep (dipakai juga Coda → Reserve)**; **For brands = brass band/ledger sweep**; **Journal = paper slide**; daftar varian satu sumber `WIPE_VARIANTS`. `Showcase ↔ Studio` memakai fly-through yang ada: masuk Studio mempertahankan model terpilih; kembali ke Showcase mengembalikan chapter/model terakhir (bukan reset ke atas) dengan kamera menyambung; deep-link (`?model=`) langsung tanpa wipe. Semua rute baru §38/§39 wajib masuk peta ini; tidak boleh ada rute yang jatuh ke wipe generik tanpa alasan.

5. **Coda end card (penutup alur).** Setelah beat The Suit hold + CTA (§36b), saat footer mendekat: frame film meredup ke field (gradient/opacity scrub, bukan cut), lalu end card: hairline horizontal menggambar (scaleX 0→1, 600ms) + wordmark MERIDIAN + satu baris `Time, without the noise.` + `Reserve a private viewing` (link `/reserve`). Scrub-linked dan reverse saat scroll naik; reduced-motion: end card statis muncul tanpa animasi. Jangan mengubah timing beat 0–3 atau frame-0 match-cut §36b; gate g28 hanya ditambah assertion end card.

6. **Modal/drawer/overlay origin transitions.** Compare, Dossier, Tray drawer, Index overlay, Shortcuts dialog: buka dengan `transform-origin` / `clip-path` dari pusat tombol pemicu (radius/inset 280ms `--ease-out`, isi stagger halus 40ms), tutup reverse 220ms; kartu Compare → Dossier memakai FLIP posisi kartu ke sheet (transform only, tanpa dependency). Fokus tetap sesuai gate lama; reduced ≤120ms. Tidak ada overlay yang muncul tanpa origin kecuali via deep-link.

7. **Reduced-motion, low-tier & mobile parity.** Reduced: semua transisi rute = cross-dissolve `opacity` 120ms tanpa wipe/partikel, disertai announcement route via live region + fokus ke `h1` rute baru; chapter hard swap; modal 120ms fade. Low-tier/saveData: tanpa partikel dissolve (crossfade 200ms), wipe disederhanakan, durasi tidak lebih lama. Mobile (≤899px): durasi transisi ×0.8, tidak ada chromatic/ripple berat.

### 2c. Boot & Loading States — "Loading yang jujur, bukan teater" *(amandemen Director, 2026-12-29)*

**Keputusan: perlu boot loader ringan untuk kesiapan nyata (cold load WebGL/font), TIDAK perlu spinner atau loading palsu berdurasi tetap; navigasi rute klien tidak pernah menampilkan loader.**

1. **Kapan loader muncul:** hanya saat cold load rute pertama dan kesiapan nyata belum selesai setelah **180ms** (mencegah flash pada warm cache). Jika `ready` < 180ms → `#boot` tidak pernah ditampilkan (0 frame). Tidak ada durasi minimum buatan; setelah siap, exit ≤ 500ms. Overlay `#boot` dibuat oleh JS (bukan elemen terlihat di HTML statis), `aria-hidden="true"`, tidak memblokir boot aplikasi di belakangnya; `h1` tetap ada di DOM dan accessible; tanpa focus trap; klik/Esc melewati loader seketika.
2. **Milestone nyata (bukan timer palsu):** `fonts` (`document.fonts.ready`) → `stage` (frame WebGL pertama siap, atau keputusan fallback poster/no-gl/reduced-data) → `route` (view aktif siap). Progress arc = rasio milestone selesai (0..1 monoton); expose `__meridianStats().boot = { shown, milestones: { fonts, stage, route }, progress, startedAt, readyAt, ms }`. Label mono mengikuti milestone: `Setting the type` → `Winding the movement` → `Ready`.
3. **Visual loader (editorial, bukan spinner):** field `#0b0d0c`, hairline lingkaran meridian (SVG/canvas) yang arc-nya menggambar mengikuti progress milestone, wordmark MERIDIAN di tengah, satu baris mono kecil status di bawah. Exit: arc menutup penuh + field wipe/curtain naik 450ms (satu timeline dengan hero entrance §2.1, tidak dobel durasi). **Failsafe keras:** jika milestone belum lengkap setelah **3500ms**, paksa reveal (overlay keluar) dan lanjut dengan poster/fallback; catat `boot.failsafe = true` (tanpa console error).
4. **Koordinasi dengan §39 §8 (First-visit opening):** opening first-visit adalah **kelanjutan exit `#boot`**, bukan overlay kedua berurutan — total boot + opening first-visit ≤ 2.2s; kunjungan berikutnya dalam sesi: tanpa opening, exit `#boot` cukup fade 250ms. `prefers-reduced-motion`, `saveData`, atau `data-quality="low"`: `#boot` tidak beranimasi (langsung poster/hero; boleh fade ≤120ms) dan opening dilewati.
5. **Loading di dalam aplikasi (tanpa spinner):**
   - Prefetch dunia Coda/film (§36): indikator hairline tipis `[data-film-progress]` dekat CTA Coda yang terisi sesuai progres preload frame (deterministik dari jumlah frame termuat), poster di bawah film sampai frame siap; tidak pernah menutupi CTA.
   - Studio: ganti model/varian memakai crossfade lembut 200ms + poster fallback, tanpa loader halaman.
   - WebGL tidak tersedia / context lost / reduced-data: poster tampil segera; loader tidak pernah menunggu WebGL.
   - Navigasi rute (`/studio`, `/atelier`, `/reserve`, dst.) dan modal tidak menampilkan loader (konten sudah di bundle).
6. **Debug deterministik untuk screenshot audit:** query `?boot=hold` menahan `#boot` pada progress 0.66 hanya untuk pengambilan screenshot (tidak memengaruhi perilaku normal, tidak muncul di produksi tanpa query); dipakai gate untuk `d1440-boot-mid.jpg`.
7. **Smoke (`test/smoke.mjs`, fungsi murni):** `bootShouldShow(elapsed, ready, reduced)` → true hanya bila `elapsed >= 180 && !ready && !reduced`; `bootProgress({fonts,stage,route})` monoton 0..1; `bootLabel(progress)` mapping 3 label; `bootFailsafe` konstanta 3500; `routeTransition(from, to, direction)` → `{ variant, dir }` sesuai tabel varian §2b.4 (termasuk rute baru reserve/brands/journal/lost); `chapterHandoff(q)` → `{ outOpacity, inOpacity, inClip }` monoton, 0 tumpang-tindih pada q=1.

### 2d. Universal State Transitions — Coverage Audit *(amandemen Director, 2026-12-29)*

> **Button base:** satukan tombol memakai token & varian §39.12 (base `.btn` + primary/secondary/tertiary, teks solid `--accent-on`, radius 0).

**Keputusan: "full transition" bukan berarti semua elemen bergerak terus; artinya SETIAP perubahan state pada elemen interaktif dan setiap kemunculan blok konten punya easing yang disengaja.** Tiga lapis:

1. **Lapis 1 — State transitions wajib untuk semua kontrol interaktif.**
   - Cakupan selector (semua rute): `a[href]`, `button`, `[role="button"]`, `input`, `select`, `textarea`, `summary`, `[tabindex="0"]`, `.swatch`, `.studio-tab`, `.rail button`, `.index-pages a`, `.index-item`, `[data-index-tick]`, `[data-index-compare]`, `[data-index-studio]`, `.compare-card`, `.compare-card-link`, `.tray-btn`, `.finale-btn`, `.back-top`, `.foot-links a`, `.hotspot`, `.callout a`, `.modal-close`, `[data-dossier-print]`, `[data-open-index]`, `[data-open-tray]`, `[data-model-jump]`, `[data-save-card]`, `[data-lume-room]`, serta kontrol baru §38 (`/reserve`, `/for-brands`) dan §39 (Journal, Shortcuts, Opening).
   - State & nilai: rest → hover (160–220ms, properti: color/background-color/border-color/transform/box-shadow/opacity); hover → active/pressed (90–120ms, `transform: scale(.985)` atau `translateY(1px)`); focus-visible (ring/outline 120ms, tidak pernah dihapus); selected/`aria-pressed="true"`/`aria-current` (background/border 200ms); disabled (opacity 160–200ms). Link teks memakai animated underline (pseudo-element `scaleX(0→1)` dari kiri, 220ms `--ease-out`) bukan hanya ganti warna.
   - **Perbaikan temuan lama (wajib):** `.foot-links a:hover { color }` (base.css:626) tambah `transition: color 180ms var(--ease-out)` + underline scaleX; `.btn-primary:hover { transition-duration: 0s }` (studio.css:23) ganti 140–180ms; audit semua `:hover` (24 blok) yang belum punya `transition` dan lengkapi. Jangan pakai `transition: all` untuk kode baru (tulis properti eksplisit).
   - Hover transform hanya di `@media (hover: hover) and (pointer: fine)`; di sentuh, feedback lewat `:active`. Jangan transisikan properti layout (`width`, `height`, `top`, `left`, `margin`).

2. **Lapis 2 — Enter choreography untuk blok konten (bukan "pop").**
   - Saat rute/bab/modal/tray/index/journal/artikel/for-brands/reserve muncul: stagger 40ms (kicker → heading → body → meta/CTA), `opacity 0→1` + `translateY(8–12px)` atau clip reveal, 420–620ms, `--ease-out`; baris list/kartu stagger 30–50ms (Index rows, compare cards, Maison cards, Atelier chapters, For-brands offer cards, Journal entries, Reserve fields); tidak ada blok konten yang muncul tanpa easing (kecuali elemen yang memang di-scrub).
   - Scroll-reveal satu kali (IntersectionObserver/ScrollTrigger) untuk bagian di bawah fold; tidak mengubah opasitas teks yang sedang dibaca; reduced: langsung terlihat.

3. **Lapis 3 — Ambient/dekoratif (hemat, tetap seperti §2.7).** Ghost numeral parallax, hairline draw, grain drift, monogram hover; mati di reduced/low-tier. Tidak ada animasi loop pada teks body.

4. **Aturan performa & aksesibilitas:** hanya `transform`, `opacity`, `clip-path`, `color`, `background-color`, `border-color`, `box-shadow`, `filter` ringan; `will-change` selektif dilepas setelah selesai; `prefers-reduced-motion: reduce` → transisi warna/opacity ≤120ms, tanpa transform/scale/loop, fokus & underline tetap jelas; kontras tetap ≥4.5 di semua state; target sentuh tidak berubah.

5. **Debug & Gate (`g25-motion` tambahan):**
   - Expose `window.__meridianStats().motion.coverage = { total, missing: [], routes: {...} }` (read-only).
   - **Gate (p375 & d1440, semua rute utama):** untuk semua elemen interaktif terlihat (di luar disabled, di luar `prefers-reduced-motion`): `getComputedStyle(el).transitionDuration` punya ≥1 nilai > 0 dan `transitionProperty` bukan `none` → `missing == []`; minimal 8 kontrol utama diuji state nyata via Playwright (`hover` mengubah salah satu color/background/border/transform/opacity/box-shadow; `mouse.down` mengubah transform/background; `focus()` via keyboard memunculkan outline/box-shadow; link nav/footer mengubah underline/scaleX); rute `/reserve` & `/for-brands` inputs: fokus mengubah border/outline/box-shadow, pesan error muncul dengan fade/slide ≤160ms (bukan snap); reduced-motion: `transitionDuration` elemen dekoratif ≤0.12s / transform none, `hover` kontrol tetap berubah warna; tidak ada horizontal overflow baru, 0 console error.
   - **Smoke (`test/smoke.mjs`):** ekspor `INTERACTIVE_SELECTORS`; `hasStateTransition(style)` → false untuk `transition-duration: 0s`/`none`; `stateTransitionFor('button'|'link'|'input'|'card'|'tab')` → `{ duration, props }` memakai token §1; `isAllowedTransitionProp(prop)` menolak width/height/top/left; fixture gagal terdeteksi.
   - **Screenshot:** `d1440-hover-states.jpg` (opsional deterministik: hover nav + footer link + primary button sekaligus via `page.hover` sebelum screenshot).

### 2e. Showcase "The Turn" — Peninjauan & Penyesuaian Transisi Antar-Jam *(amandemen Director, 2026-12-29)*

**Status saat ini:** transisi antar-jam **sudah ada** — `TURNS` (4 segmen 0.022 progress: Origin→Depth→Orbit→Split→Veil) menjalankan *The Turn*: particle dissolve dari `sampleCloud` model A→B (`createDissolve`, `gl/particles.js`), 4 karakter `TURN_FX` (swirl/additive/warna A→B), kamera `turnPose` (interpolasi pose bab-4 A ke bab-1 B + pull-back + orbit 28°), dan intertitle 1 baris copy per turn. Probe gate lama sudah mengecek turn (beat null + intertitle `.is-on`).

**Kenapa terasa "tidak ada transisi" / perlu disesuaikan:** jendela turn sangat singkat (2.2% scroll) sehingga mudah terlewat; pada t=0.12–0.88 jam A dan B **hilang total** (hanya partikel generik, siluet/material hilang); `useEnv(t < 0.5 ? A : B)` adalah **hard switch** di tengah; token tema paper/dark ikut snap; partikel belum khas per kaliber; kamera bisa melompat dari/sway bab 4; reduced/low-tier masih memakai dissolve yang sama; intertitle bisa tumpang-tindih dengan fade chapter.

**Perubahan wajib (tanpa mengubah `TURNS`, `MODELS`, `FINALE_START`, `chapterRange`, atau teks 4 intertitle):**
1. **Envelope visual lebih panjang (tanpa memindah timeline).** Anticipation: di bab 4 tiap model (q lokal 0.86–1.0) tepi jam mulai melepas partikel halus namun jam tetap solid. Full dissolve di dalam segmen turn `t∈[0,1]`. Settle: di bab 1 model baru (q lokal 0–0.10) partikel bergabung kembali ke siluet solid. Semua dihitung dari progress (`p`), deterministik, bukan time-based.
2. **Geometry ↔ cloud handoff (tidak pernah hilang total).** Root A terlihat dan memudar bertahap hingga t≈0.35 sambil partikel "lahir" dari permukaan (posisi = vertex cloud A); root B mulai tersusun dari posisi partikel target pada t≈0.65 dan solid pada t≈0.88 (bukan pop tiba-tiba). Pada t=0.5 selalu ada cloud partikel + minimal satu siluet solid/terbaca (A atau B). Tidak ada frame kosong.
3. **Partikel khas kaliber + interpolasi palet.** Sesuai §2b.3: Origin = serpihan gilt/ember; Depth = gelembung air; Orbit = debu bintang; Split = percikan kuningan + garis sweep chrono; Veil = serpih kaca. Performa perilaku particle (kecepatan, ukuran, arah, additive) berbeda per pasangan; warna A→B dari palet model (ganti `TURN_FX` menjadi parameter `turnFx(i)` yang diekspor); jumlah partikel tetap dalam budget cloud existing (≤24k desktop / ≤10k mobile).
4. **Env & theme crossfade sepanjang turn.** Hapus hard switch `t < 0.5`; interpolasi pencahayaan/background sepanjang t (crossfade env A→B via intensity/exposure atau blended env; CSS token lewat `themeMix` §2b.1); puncak perubahan di t=0.5 tetapi halus; kontras teks intertitle/HUD tetap ≥4.5 di semua t.
5. **Kamera kontinu.** Pose awal turn = pose akhir bab 4 model A pada frame yang sama (termasuk sway/parallax bab); pose akhir = pose awal bab 1 model B; arc pull-back + orbit 28° dipertahankan; tidak ada snap posisi/FOV di batas turn. Akhir bab 4 tiap model = jam utuh (`explode=0` §8b), awal bab 1 utuh.
6. **Intertitle scrub-linked.** Teks 4 baris tetap. Reveal per baris dengan line-mask/stagger (kicker → num/name → line) 420ms setara progress, keluar 160ms, sinkron dengan §2b.2 sehingga tidak ada teks bab + intertitle yang tumpang-tindih saat scroll cepat; reverse saat scroll balik. Reduced: crossfade teks ≤120ms.
7. **Reduced-motion & low-tier.** Reduced: crossfade solid A→B 200ms (opacity) tanpa partikel, kamera lerp tanpa orbit arc berlebih, intertitle tetap muncul. Low-tier/saveData: partikel ≤40% atau crossfade; tanpa additive berat. Debug `motion.turn` tetap valid.
8. **Scrub, snap & lompatan.** Semua envelope fungsi murni `progress`; shimmer halus boleh memakai `time` (dibekukan saat reduced). `scrollToModel`/rail/`1–5`/index jump langsung menampilkan model tujuan solid tanpa memutar turn perantara. `prefers-reduced-motion` tidak memicu partikel saat load/scroll.
9. **Debug & Gate (`g25-motion` tambahan; probe turn lama tetap harus lolos):**
   - Debug read-only `window.__meridianStats().motion.turn = { i, t, solidA, solidB, cloud, envMix, themeMix }` (0..1) saat berada di segmen turn/anticipation/settle; `null` di luar.
   - **Gate (p375 & d1440):** untuk keempat turn di t=0.5: `motion.turn.i === turn`, `cloud >= 0.5`, `solidA > 0.05 || solidB > 0.05`, `envMix` di rentang transisi (bukan 0/1), pixel canvas berbeda dari kedua ujung (t=0.02 dan t=0.98), dan area lit tidak kosong; di t=0.2 `solidA > 0`, di t=0.8 `solidB > 0`; token field mid-turn bukan sama persis dengan kedua ujung (crossfade berjalan) atau `themeMix` di (0.05,0.95); intertitle `.is-on` terlihat di t=0.5 dan **tidak ada** `.chapter.is-active` dengan opacity >0 yang tumpang-tindih dengannya; `turnFx(i)` berbeda nyata antar 4 pasangan (smoke: konfigurasi partikel/palet unik), tidak ada frame tanpa solid/cloud; snap via `1–5` tidak menyisakan `motion.turn` non-null; reduced: crossfade tanpa partikel (`motion.turn.cloud === 0`, `solid` salah satu >0.9 sepanjang t, durasi ≤200ms), intertitle tetap.
   - **Screenshot tambahan:** `d1440-turn-mid-full.jpg` (turn 2 Depth→Orbit di t=0.5, scrollStory ke `TURNS[1]` midpoint, tunggu settle canvas 2 frame), `p375-turn-mid-full.jpg` (opsional bila stabil).

### 2f. Living Time & Feedback Micro-moments *(amandemen Director, 2026-12-29)*

**Keputusan: dipakai — versi ramping, hanya dua butir di bawah. Tidak menambah kategori animasi baru; tidak menyentuh pose cerita Showcase.**

1. **Jam menunjukkan waktu nyata (hanya Studio; Showcase tetap pose cerita).**
   - Di Studio: hour/minute hand + detik mengikuti waktu lokal perangkat; nilai dihitung dari `Date.now()` (update 1×/detik atau di rAF yang sudah ada, bukan timer terpisah). Readout mono kecil di panel spec: `Local time · 14:32:08`.
   - Toggle `Show local time` (`aria-pressed`, ≥44px) di toolbar/panel Studio: on (default) = waktu lokal; off = pose kampanye `10:09:36` statis deterministik. Saat mode kampanye, readout menampilkan `10:09:36`.
   - **Showcase/Atelier/lineup final tidak diubah:** hands tetap mengikuti pose chapter/keyframe yang sudah ada (termasuk §28/§7a mechanical storytelling). Jangan ganti dengan waktu nyata di sana.
   - **Determinisme audit:** query `?time=HH:MM:SS` membekukan jam pada waktu itu (dipakai gate/screenshot); tanpa query = waktu lokal. Gate lain yang memotret Studio tanpa query harus memakai `?time=10:09:36` atau menunggu `liveTime.mode` stabil.
   - Reduced-motion: jam tetap waktu lokal tetapi detik melompat per detik (tanpa sweep halus). Low-tier: detik per detik. Biaya render: hanya rotasi objek hand yang sudah ada.
   - Debug: `window.__meridianStats().watch.liveTime = { mode: 'local' | 'campaign' | 'frozen', h, m, s }` (read-only).
   - Smoke: `clockPose(ms, mode)` → `{h,m,s}`; `handsFromTime(h,m,s)` (cek sudut 10:09:36); `liveTimeLabel({h,m,s})` format 24 jam `HH:MM:SS`.
   - **Gate (tambahan `g25-motion`/`g20b` aditif):** Studio tanpa query → `liveTime.mode === 'local'`, dalam 1.2 dtk nilai `s` berubah, readout cocok dengan `new Date()` ±2 dtk; toggle off → `mode === 'campaign'`, readout `10:09:36`; `?time=10:09:36` → `mode === 'frozen'` dan nilai persis; pose watch Showcase untuk chapter yang sama tidak berubah (regresi g20/g20b tetap); reduced: dua sampel 100ms terpisah menunjukkan detik yang sama (tanpa sweep) dan readout tetap berjalan per detik.

2. **Feedback micro-moment untuk aksi (inline, tanpa toast bertumpuk).**
   - Aksi: `Copy brief` (`/reserve`), `Save configuration card` (Studio §39.2), `Print certificate`/`Print dossier` (Dossier), `Open email draft` (Reserve/Brands): tampilkan konfirmasi **inline** di area status yang sudah ada (live region `aria-live="polite"`): ikon check SVG menggambar (`stroke-dashoffset` 200ms `--ease-out`) + teks status (mis. `Brief copied`, `Card saved`, `Draft opened`), kembali ke label semula setelah 2.5 dtk. Tombol tidak berubah ukuran (tanpa layout shift).
   - Tidak ada confetti, ripple besar, atau toast bertumpuk. Press feedback tetap mengikuti §2d.
   - Reduced-motion: check muncul instan tanpa draw, teks status tetap.
   - **Gate (aditif `g25-motion`/`g29`):** klik `Copy brief` → status `Brief copied` terlihat + ikon check ada + live region mengumumkan, 0 console error; `Save card` → `Card saved`; reduced: durasi draw ≤120ms dan status tetap muncul.

### 2g. Scrollytelling Depth Pass *(amandemen Director, 2026-12-29; aditif — tidak mengubah gate g20/g20b/g25 yang ada)*

Empat peningkatan kecil–sedang untuk pengalaman scrollytelling Showcase. Semua deterministik dari progress/pointer, tanpa dependency baru, tetap 60fps, `prefers-reduced-motion` aman, dan tidak mengubah pose/teks/urutan bab.

1. **URL chapter sync — shareable progress.** Deep-link `?model=<id>&ch=1..4` sudah dibaca & dipulihkan (`parseShowcaseQuery`, popstate §29) — pertahankan. Tambah **penulisan** URL saat user scroll: di `/` (bukan rute lain), saat chapter model aktif berubah (debounce 350ms), `history.replaceState({ key: 'showcase' }, '', '/?model=<id>&ch=<n>')`; di intro/turn/finale → `replaceState` ke `/` (tanpa query). **Jangan** `pushState` (tidak menambah history); jangan menimpa query Studio/Reserve; abaikan saat `is-transitioning` atau saat fokus di input. Debug: `__meridianStats().motion.deepLink = { model, ch } | null`. Gate: scroll ke Orbit bab 2 → ≤800ms URL memuat `model=orbit&ch=2`, `history.length` tidak bertambah, reload URL yang sama membuka chapter yang sama; intro/finale → URL tanpa `ch`; 0 console error. Smoke: `buildShowcaseQuery(model, ch)` round-trip dengan `parseShowcaseQuery`; input tak valid → `''`/`null`; `chapterFromProgress(q)` memetakan progress ke `{ model, ch }` untuk 5×4 chapter + null di intro/turn/finale.

2. **Shader pre-compile / warm-up.** Sebelum frame pertama sebuah world terlihat (Showcase model, Studio, Atelier, Coda): panggil `renderer.compileAsync?.(scene, camera)` (fallback `renderer.compile(scene, camera)`) untuk material yang akan tampil, lalu render satu frame tersembunyi/warm-up sebelum reveal — mencegah jank kompilasi shader di frame pertama scroll. Tidak menambah overlay/loader; masuk hitungan milestone `boot.stage` §2c; failsafe tetap. Debug: `__meridianStats().boot.warm = { compiled, ms }`. Gate: `warm.compiled >= 1`, `warm.ms` wajar (<2500ms), tidak ada console error/warning shader; tidak menunda CTA/teks (h1 tetap terlihat sesuai gate lama).

3. **Free-look saat hold (drag ringan, auto-return).** Di bab tenang Showcase (chapter 1, 2, 4 tiap model — **bukan** chapter 3 exploded, bukan turn/finale, bukan saat scroll bergerak): pointerdown di canvas + drag ≥6px horizontal/vertikal memberi offset rotasi halus pada root watch — clamp **yaw ±24°**, **pitch ±10°**, damping spring; lepas pointer → kembali ke 0 dalam ≤700ms; setiap scroll/wheel/touchmove langsung reset ke 0. Hanya `pointer: fine` desktop dan `!prefers-reduced-motion`; tidak aktif di low-tier? (boleh aktif, tanpa spring berlebih). Tidak boleh merebut klik/hover elemen interaktif (link, hotspot, callout, CTA, rail) — drag hanya dimulai bila target `canvas` dan gerakan melewati ambang. Ditambahkan di atas pointer parallax §32.6 (offset dijumlahkan, tetap ≤6px untuk parallax). Debug: `motion.freeLook = { active, yaw, pitch, returning }` (radian). Gate: di `origin-1` tenang, drag mouse 80px → `|yaw| ≥ 0.15` & `active === true`; tunggu 900ms setelah release → `|yaw| < 0.02`; scroll 100px → yaw 0 segera; klik CTA/link tetap bekerja; reduced-motion: drag tidak mengubah yaw (`0`); 0 console error.

4. **X-ray case toggle di bab exploded (chapter 3).** Tombol `[data-xray]` (`aria-pressed`, ≥44px, label `X-ray case` / `Close X-ray`, ikon garis) dalam klaster kontrol bab 3 (`pointer-events: auto` hanya saat chapter aktif, pola sama dengan kontrol §32/§39; jangan bertabrakan dengan `[data-lume-room]` §39.3 di depth-3/veil-3 — susun dalam satu baris kontrol bab). Saat ON: material case middle, bezel, caseback, crystal, crown/stem milik model aktif menjadi **ghost** (transparent, opacity ~0.16, depthWrite false, roughness ~0.5, doubleSide) sehingga movement solid terlihat in-situ; movement, dial, hands, strap tetap solid. Transisi opacity 200ms (reduced: instan). Default **OFF** (screenshot/gate lama tidak berubah); otomatis reset OFF saat pindah model/chapter/route; tidak memicu request/aset baru. Debug: `watch.xray = { on, ghosted }` (ghosted = jumlah mesh yang di-ghost). Gate: di `origin-3` q≈0.45 klik `[data-xray]` → `xray.on === true`, `ghosted ≥ 4`, pixel area case berubah halus vs sebelum (diff 2–40/255, bukan hilang); klik lagi → `on === false`; pindah bab → reset `false`; tidak menutupi teks/CTA (overlap probe tidak berubah); reduced: toggle tetap berfungsi statis; 0 error. Screenshot tambahan: `d1440-xray-origin-exploded-full.jpg` (Origin bab 3 q=0.45, xray ON, tunggu settle).

**Gate §4 tambahan (`g25-motion` / `g20b` aditif):** deep-link sync (URL & reload), pre-compile (`boot.warm`), free-look (drag → yaw → auto-return → reset saat scroll; disabled di reduced), xray (toggle, reset, pixel diff, screenshot). Smoke: `buildShowcaseQuery`, `chapterFromProgress`, `clampFreeLook(yaw, pitch)`, `xrayState(on)`.

### 2h. Scroll-Linked Macro Zoom *(amandemen Director, 2026-12-30; aditif — menggantikan dolly 9,5% khusus `DETAIL` §32.2 dengan zoom terpadu)*

Zoom kamera Showcase yang digerakkan penuh oleh progres scroll (`p` global → `model`, `ch`, `q` bab 0..1). Tanpa tombol/wheel capture, tanpa dependency baru, 0 draw call/tekstur baru, scroll tetap native, `prefers-reduced-motion` aman.

1. **Envelope per bab (C1, deterministik):** `zoomEnvelope(q) = smoothstep(0.12, 0.48, q) * (1 - smoothstep(0.62, 0.92, q))` → 0 di `q=0` dan `q=1` sehingga tidak ada lompatan di batas bab/transisi. Fungsi murni diekspor dari config/world (mis. `src/config/showcase.js` atau `worlds/showcase.js`) bersama `zoomAmp(model, ch)` dan `zoomDistanceScale(ch, q) = 1 - zoomEnvelope(q) * zoomAmp(model, ch)`.
2. **Amplitudo berjenjang (jarak kamera sepanjang forward vector, mempertahankan look):**
   - Bab tenang (`ch` 1 dan 4, kecuali `veil-1` bila dianggap detail): **8%** (`amp 0.08`).
   - Bab detail sedang (`ch` 2 yang bukan `DETAIL`): **14%**.
   - Bab detail/macro (`ch` 3 semua model + set `DETAIL` §32.2: `origin-3`, `depth-2`, `depth-3`, `orbit-3`, `split-3`, `split-4`, `veil-3`): **22–26%** (`amp 0.24`), clamp sehingga jarak kamera tidak pernah < 1,15 × radius subjek (tidak menembus case/crystal).
   - Finale lineup: pull-back halus **6%** saat lineup masuk (zoom-out reveal), kembali normal di akhir.
   - Hapus cabang dolly 9,5% lama agar tidak dobel; zoom §2h jadi satu-satunya sumber.
3. **Look drift halus (opsional, deterministik):** di bab macro, target look bergeser ≤6% radius subjek ke arah anchor detail (`userData` part terkait bila ada, else pusat) dengan bobot envelope yang sama; tidak mengubah layout teks (`nt`) dan tidak menggeser pose antar-bab.
4. **Kompatibilitas & paritas:**
   - Free-look §2g dan pointer parallax §32.6 dijumlahkan **setelah** zoom; reset free-look tetap jalan.
   - Turn §2e, pose bab, teks, urutan, dan Coda tidak berubah. `layout` kiri/tengah/kanan & fill portrait p375 tetap dihormati; tidak boleh menambah overlap teks >0,5% di mid-chapter (bila perlu turunkan amp bab itu, jangan geser teks).
   - `prefers-reduced-motion`: `zoomDistanceScale === 1` di semua `q` (pose statis). Low-tier: amplitudo sama (hanya kamera). Pause saat `document.hidden`/rute nonaktif seperti loop lain.
5. **Debug:** `__meridianStats().motion.zoom = { model, ch, q, push, amp, scale, dist }` (`push` = envelope 0..1, `scale` = faktor jarak) saat Showcase aktif; `null` di rute lain.
6. **Gate §4 tambahan (`g25-motion` / `g20b` aditif; gate lama tidak dilonggarkan):**
   - Bab macro (mis. `origin-3` q≈0.45): `motion.zoom.scale ≤ 0.86` (≥14% lebih dekat) dan `dist` turun vs entry; bab tenang (mis. `veil-1` q≈0.45): `0.88 ≤ scale ≤ 0.97`; di `q≈0.98` semua bab `|scale - 1| ≤ 0.02`; finale `pull-back` terukur ≥5% atau `scale ≥ 1.05` saat lineup.
   - Reduced-motion: `scale === 1` di entry/mid/exit; 0 console error; overlap probe lama tetap ≤0,5%.
   - Smoke: `zoomEnvelope(0)=0`, `zoomEnvelope(0.5)≈1`, `zoomEnvelope(1)=0`, monoton naik 0–0.48 & turun 0.92–1, `zoomDistanceScale(ch, 0)=1`, `zoomDistanceScale(detail, 0.5) ≤ 0.8`, clamp jarak minimum terjaga.
   - Screenshot tambahan: `d1440-zoom-origin-3-mid.jpg`, `d1440-zoom-veil-1-mid.jpg`, `p375-zoom-orbit-2-mid.jpg` (masing-masing tunggu settle di q≈0,5).

### 3. Reduced-Motion, Quality & Performa
- `prefers-reduced-motion: reduce`: tanpa parallax, tanpa idle/drift, tanpa stagger/decorative scrub, transisi ≤120ms atau instan; fungsi (jam hidup, chrono, loupe, deep link, fitur) tetap jalan; gate g9/reduced lama tetap.
- `data-quality` (§31): tier low/medium boleh mematikan partikel ambient, memperpanjang/melewati animasi dekoratif, menurunkan DPR; jangan mematikan fungsi.
- Budget: tidak menambah draw call berarti; animasi 3D memakai objek yang sudah ada; total JS gzip tetap wajar (≤ +15 kB dari baseline §30); audit CI tidak timeout; pause semua loop saat `document.hidden`/route nonaktif.

### 4. Audit Gate 25 (`g25-motion`) + Smoke + Screenshot
File: `tools/audit/run.mjs`, `tools/audit/analyze.py`, `test/smoke.mjs`.
- **Smoke:** helper stagger/easing/durasi deterministik; `motionPath(true)` → durasi 0/immediate; tidak ada NaN.
- **Gate 25 (p375 & d1440):**
  - Hero load: setelah `load` + ≤1.6s, H1/wordmark/sub terlihat penuh (opacity 1, transform none), tidak ada overlay penghalang klik; timeline selesai.
  - Route transition: navigasi `/`→`/studio`→`/atelier`→`/maison`→`/` menandai kelas transisi yang dibersihkan setelah selesai; konten rute baru terlihat; 0 error; reduced → instan (<400ms).
  - Route transition (tambahan §2a): hanya ada **satu** transisi rute aktif pada satu waktu (navigasi kedua saat wipe berjalan → queue/reject, tidak menumpuk); hairline `.route-wipe` dilepas dalam ±80ms dari akhir wipe (satu timeline, bukan dua efek lepas); elemen overlay/fixed (`.studio-loupe`, tray, drawer, HUD, callout) tidak memiliki `transition-property` transform/opacity yang berasal dari aturan `.view-inner`; fly Showcase↔Studio: tidak ada frame dengan konten baru setengah terlihat sebelum swap (sample di p≈0.35–0.45 harus konten lama utuh atau baru utuh).
  - Reveal: chapter aktif opacity 1 & heading terlihat ≤650ms setelah scroll berhenti; tidak ada heading stuck opacity 0.
  - Micro-interaction: hover/focus tombol utama punya transition-duration >0; tray drawer buka/tutup dengan kelas animasi & bersih setelahnya; monogram hover tidak error.
  - 3D motion: di Studio, dua sampel canvas berjarak ~600ms berbeda (jam hidup/balance); Split chrono Start menggerakkan sweep; Depth Night lume berubah; tidak ada page error.
  - Reduced: `emulateMedia({ reducedMotion: 'reduce' })` → durasi transisi elemen dekoratif ≈0/≤120ms, tidak ada idle/parallax class aktif, fungsi utama tetap; route transition reduced: cross-dissolve ≤120ms + live region announce + fokus pindah ke `h1` rute baru.
  - **Transitions §2b:** theme crossfade antar-model: `motion.themeMix` bergerak 0→1 dalam ≤700ms dan kembali 0 di akhir, token field berubah halus (bukan snap) — sampel 2 titik (sebelum & sesudah) berbeda; chapter handoff: setelah scroll berhenti di `depth-3`/`orbit-2` hanya ada 1 `.chapter.is-active` dan opacity bab lain 0, tidak ada teks bab lain terlihat, tanpa tumpang-tindih; dissolve per model: 5 pasangan model memiliki konfigurasi partikel berbeda (dibaca dari debug `motion.dissolve`/konfigurasi smoke) dan tidak ada frame kosong di tengah; rute baru: `routeTransition` memetakan `/reserve` → brass sweep, `/for-brands` → brass band, `/journal` → paper slide, `lost` → chromatic; arah maju vs `popstate` berbeda (debug `motion.lastRoute = { from, to, variant, dir }`); Showcase→Studio→Showcase mengembalikan model/chapter yang sama; Coda end card terlihat saat scroll ke akhir (`.coda-end`/`[data-coda-end]` opacity 1, wordmark + tagline + link `/reserve`, inVp, tanpa overlap) dan mengecil lagi saat scroll naik; modal Compare/Dossier/Tray/Index memiliki `transform-origin` dari pemicu (bukan pojok 0,0) dan kelas transisi bersih setelah selesai.
  - **Boot §2c:** cold load (context baru): setelah `load` + ≤3.5s `#boot` tidak ada/tersembunyi dan hero terlihat; bila `boot.shown === true` maka exit selesai ≤ 500ms setelah `boot.readyAt`; `boot.milestones` ketiganya selesai; warm reload: `boot.shown === false` atau total ≤1.2s; reduced-motion: `boot.shown === false` dan hero/poster terlihat ≤400ms; dengan `?boot=hold` screenshot `d1440-boot-mid.jpg` menampilkan overlay arc + wordmark + label (deterministik); klik/Esc saat `?boot=hold` menutup overlay; Coda film progress `[data-film-progress]` ada dan nilainya 0..1 saat preload (fase §36); rute klien tidak pernah menampilkan `#boot`.
  - **State transitions §2d:** di semua rute utama (`/`, `/studio`, `/atelier`, `/maison`, `/journal`, `/reserve`, `/for-brands`, `/lost`), kumpulan elemen interaktif terlihat → tidak ada yang `transitionDuration` semua 0s / `transitionProperty: none` (`motion.coverage.missing == []`, `total >= 20`); ≥8 kontrol utama diuji hover nyata berubah style (color/background/border/transform/opacity/box-shadow), ≥3 tombol utama berubah saat mouse down (`:active`), ≥2 input di `/reserve` berubah border/outline saat fokus, link nav/footer mengubah underline/transform; `.foot-links a` & `.btn-primary` tidak lagi snap (durasi > 0); reduced: durasi transisi dekoratif ≤0.12s, tanpa transform, hover kontrol tetap berubah warna; `hover-states` screenshot opsional tidak flaky.
  - **Turn §2e:** untuk tiap turn i (0..3) di t=0.5: `motion.turn = { i, t, solidA, solidB, cloud, envMix, themeMix }` valid, `cloud >= 0.5`, `solidA > 0.05 || solidB > 0.05`, pixel canvas mid ≠ ujung kiri/kanan dan lit > ambang, `envMix`/`themeMix` di antara 0 dan 1; t=0.2 `solidA > 0`; t=0.8 `solidB > 0`; intertitle `.is-on` terlihat di t=0.5 tanpa chapter aktif tumpang-tindih; `turnFx(i)` unik untuk 4 pasangan; snap `1–5` tidak menyisakan `motion.turn`; reduced: `cloud === 0`, salah satu `solid > 0.9` di t=0.5, intertitle tetap; probe turn lama (beat null + itOn) tetap lolos.
  - **Living time & feedback §2f:** Studio tanpa query `liveTime.mode === 'local'` dan detik berjalan (readout cocok `new Date()` ±2 dtk); toggle `Show local time` → `campaign` (`10:09:36`); `?time=10:09:36` → `frozen` persis; Showcase chapter hand pose tidak berubah; reduced tanpa sweep halus; klik `Copy brief`/`Save card` → status inline (`Brief copied`/`Card saved`) + ikon check + live region, tanpa layout shift; reduced draw ≤120ms.
  - **Depth pass §2g:** URL sync `?model=&ch=` via replaceState (history length tetap, reload membuka chapter sama, intro/finale tanpa `ch`); `boot.warm.compiled >= 1` tanpa error/warning shader; free-look di chapter tenang (drag 80px → |yaw| ≥0.15, auto-return <0.02 dalam 900ms, scroll reset, reduced disabled, klik CTA tetap); xray toggle di chapter 3 (on/off, reset saat pindah, pixel diff halus, overlap probe tidak berubah); screenshot `d1440-xray-origin-exploded-full.jpg`.
  - **Macro zoom §2h:** bab macro `origin-3` q≈0.45 `motion.zoom.scale ≤ 0.86` dan `dist` turun vs entry; bab tenang `veil-1` q≈0.45 `0.88 ≤ scale ≤ 0.97`; `q≈0.98` semua bab `|scale-1| ≤ 0.02`; finale pull-back ≥5%; reduced `scale === 1`; 0 error/overflow, overlap tetap ≤0.5%; smoke `zoomEnvelope`/`zoomDistanceScale`; screenshot `d1440-zoom-origin-3-mid.jpg`, `d1440-zoom-veil-1-mid.jpg`, `p375-zoom-orbit-2-mid.jpg`.
  - Tidak ada horizontal overflow baru, 0 console error/external, gate g1–g24 + P3 tetap lengkap dan hijau.
- **Screenshot tambahan:** `d1440-tray-open-full.jpg`, `p375-tray-open-full.jpg`, `d1440-atelier-ch01-full.jpg`, `d1440-maison-reveal-full.jpg`, `d1440-boot-mid.jpg` (deterministik via `?boot=hold`), `d1440-coda-endcard-full.jpg` (end card Coda, tunggu settle), `d1440-turn-mid-full.jpg` (turn 2 Depth→Orbit t=0.5), opsional `p375-turn-mid-full.jpg` dan `d1440-hover-states.jpg`. Jangan membuat gate bergantung pada screenshot mid-animasi yang flaky.

### 5. Kriteria Selesai
1. Build + smoke + CI hijau 7 viewport, `violations []`, g1–g25 + P3 lolos; 0 error/external/overflow; kontras/font tetap; budget §30/§34 tidak turun.
2. Visual Director: seluruh rute terasa "hidup" dengan koreografi konsisten (hero, transisi rute, reveal, micro-interaction, mekanik jam, Atelier/Maison/404), transisi rute terasa seperti **satu koreografi** (hairline + wipe + DOM fade + tema pada satu timeline, §2a), tidak norak/over-animated, 60fps desktop, mobile nyaman, reduced-motion benar-benar tenang tapi fungsional.
3. Commit terpisah (`§35 motion tokens & hero/route`, `§35 motion scroll & micro`, `§35 motion 3d & atelier/maison`), push, lapor run CI + artifact + URL preview. Update `PROGRESS.md`.

### 6. Langkah Terakhir (Wajib)
1. **Server lokal:** `npm run build && node test/smoke.mjs`; restart preview `:4173`; `curl -sI http://127.0.0.1:4173/ | head -1` → 200.
2. **Tunnel publik:** cloudflared di latar belakang, tunggu URL `https://*.trycloudflare.com` di `/data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log`, laporkan.
3. **Self-check Playwright MCP (Browserless Cloud) atau fallback lokal bila 401:** buka URL trycloudflare → `browser_console_messages` (0 error) → `browser_evaluate` (scrollWidth ≤ innerWidth, kelas transisi bersih, heading chapter opacity 1, `data-quality`, reduced-motion check) → screenshot hero/Studio/tray/Atelier desktop+mobile → `browser_close` (wajib bila MCP tersedia).
4. **Lapor ke Director:** URL preview, commit, run CI, artifact, ringkasan gate g25 + screenshot baru, catatan deviasi. Update `PROGRESS.md`.

---

## §28c Verdict Director — LULUS (dengan catatan performa non-blocking)

**Verifikasi:** commit `58eb03b`, CI run `52081756529` (success, artifact `audit-v4` id `17965018487`). Artifact diunduh & dicek ulang: `summary {points 343, overlapMax 0.05, minContrast 5.06, consoleErrors 0, external 0, violations []}`, 7 vp lengkap, gate set identik dengan baseline (`1,2,3,4,6,7,8,9,10,11,p3-tray,p3-overlay-tray`), 385 file. Workflow sesuai spec: `prepare` (input `vps`), matrix 7 shard `fail-fast:false` + timeout 15m, cache Playwright, `concurrency` cancel-in-progress, `merge` + `analyze.py` tak berubah, `audit-v4` tetap. Wall-clock turun dari 34–42m → **12m38** (shard tercepat 2m14, merge 23s).

**Catatan non-blocking (bukan syarat):** target ≤8m belum tercapai karena shard `d1440` (11m49) menjalankan seluruh shot suite + gates g1–g11/P3; shard `p375` 7m07. Percepatan lanjutan (mis. memecah d1440 menjadi job shots vs gates) baru boleh dipertimbangkan saat `run.mjs` boleh disentuh (batch §28b/§29), dan tidak wajib.

**Status:** §28c **LULUS**. Lanjut ke **§28b Callout Layer**.

---

## §28b Verdict Director — BELUM LULUS (P0 visual: callout Coda menimpa jam, label hilang, leader line hanya stub)

**Basis audit:** commit `54ebe8d`, CI run `52103645374` (success), artifact `audit-v4` id `17974650987` (diunduh & dicek ulang): `points 345, overlapMax 0.05, minContrast 4.85, consoleErrors 0, external 0, violations []`; 7 vp; gate g1–g12 + P3 hijau; g12 report: Coda desktop 4 aktif / mobile 2, Atelier 1 label per bab, Showcase 5 callout hanya di bab detail, Studio focus/drag/Esc/reduced lolos; reset pose Studio sudah benar (`d1440-studio-full.jpg` tidak lagi terputar) — terima kasih.

**Masalah visual (dari screenshot artefak):**
- **P0-a — Coda beat 0 (`d1440-coda-0-full.jpg`, `p375-coda-0-full.jpg`):** label justru **menumpuk di atas dial/jam**, bukan di sisi luar dengan leader line ke part exploded. Di desktop hanya **2 dari 4** label yang tampak terlihat (`CASE · 316L STEEL`, `DIAL · GRAND FEU ENAMEL`) padahal gate mencatat op=1 untuk `cal` & `crystal` (rect `824,471` dan `905,353`) — dua label itu tidak tergambar di screenshot (kemungkinan tertutup/tertimpa lapisan lain atau z-index). Di mobile 2 label menempel di permukaan jam dan menutupi dial. Ini melanggar spec: "desktop maks 4 (2 kiri, 2 kanan) selama tidak menabrak copy beat; label menempel ke part exploded dengan leader line + occlusion-aware". Perbaiki: posisikan label di **luar siluet jam** (kiri: CASE, CAL; kanan: DIAL, SAPPHIRE atau sesuai ruang), leader line elbow minimal ~48–80px dari anchor part ke tepi label, label tidak boleh overlap siluet jam (screen bbox) maupun label lain; pastikan keempatnya benar-benar terlihat (`document.elementFromPoint` di pusat label mengembalikan label/anak label, z-index di atas canvas). Mobile: maks 2 label di luar siluet jam, leader line tetap ada.
- **P0-b — Leader line hanya stub 16px di semua view:** g12 mencatat `len: 16` untuk hampir semua callout (Atelier 02/03/04, Showcase origin-3/depth-2/orbit-3/split-3/veil-3, Coda case/cal); hanya `dial`/`crystal` yang 34.4px. Itu bukan elbow leader line yang spec minta — terlihat seperti titik + garis pendek di samping part. Perbaiki perhitungan titik label: label diletakkan lebih jauh dari anchor (di margin bebas), path SVG berbentuk elbow/kuadrat nyata (anchor → keluar dari part → horizontal ke tepi label), panjang ≥ 48px di desktop (≥ 32px mobile) dan tidak terpotong.
- **P0-c — Showcase `origin-3` (`d1440-origin-3-full.jpg`, `p375-origin-3-full.jpg`):** label `CAL. M-01 · 21 JEWELS · 21,600 VPH` membentang **di atas movement** (menutupi perlage/gear) dan ujungnya nyaris menyentuh heading "Open the back…" di desktop; di mobile label melintasi disc movement. Pindahkan label ke area bebas (mis. kanan-atas/kiri-atas disc di luar siluet movement dan berjarak ≥ 24px dari blok heading), leader line elbow ke part; bila ruang tidak cukup di mobile, perkecil teks/perpendek? **Tidak boleh mengubah teks** — boleh menurunkan jumlah baris? Tidak; cukup geser posisi / izinkan label 2 baris mono dengan lebar terbatas. Cek juga 4 callout Showcase lain setelah perbaikan leader line.

**Perkuat gate 12 (jangan longgarkan, tambah assertion agar tidak lolos lagi):**
- Setiap callout aktif: lebar/tinggi label > 0, `elementFromPoint(pusat label)` adalah label/anak label, dan label **tidak overlap** dengan screen-bbox proyeksi part/jam (gunakan anchor collection/`Box3` proyeksi atau minimal bbox canvas region jam) dan tidak overlap antar-label (overlap area 0).
- Coda beat 0 desktop: jumlah label **terlihat** (opacity>0.8, rect di dalam viewport, elementFromPoint cocok) === 4; mobile === 2.
- Leader line aktif: `len >= 48` (desktop) / `>= 32` (mobile) dan path punya ≥ 2 segmen (elbow) atau kurva; bukan garis lurus stub.
- Screenshot `d1440-coda-0-full.jpg`, `p375-coda-0-full.jpg`, `d1440-origin-3-full.jpg` wajib memperlihatkan kondisi di atas.

**Yang sudah lulus (jangan diubah):** Atelier 6 label mapped + hanya bab aktif (posisi 02/03/04 sudah rapi, namun ikut perbaikan leader line), Coda tidak bocor di beat 1/bottom/top/finale/back/studio/atelier dan reduced, Showcase 0 callout di bab lain, Studio hotspot focus/drag/Esc/toggle/reduced, gate g10 hijau, 0 error/overflow.

**Status:** §28b **BELUM LULUS** — perbaiki P0-a/b/c + assertion gate 12, push commit terpisah, CI hijau, lapor run + artifact + URL preview. Setelah lulus baru lanjut §29.

---

## §36 The Film — Scroll-Scrubbed Image Sequence (Home "On the Wrist" film)

> **Urutan eksekusi:** setelah §35 selesai (frame dirender dari rig final §28/§30/§34 + motion §35; kalau rig berubah, frame harus di-render ulang). Jangan sentuh `HERMES_TASK.md`.
> Load skill: `awwwards-master-director`, `gsap-framer-scroll-animation`, `lenis-smooth-scroll`, `threejs-exporters`, `threejs-performance`, `frontend-design`, `ui-ux-pro-max`, `web-design-guidelines`.

### 0. Keputusan Teknis & Batasan
- **Pilih image sequence (WebP frames di canvas 2D), bukan scroll-linked `<video>`**: scrubbing frame-akurat di semua browser (iOS Safari tidak bisa seek `currentTime` mulus), tidak butuh codec/autoplay policy, dan tidak bergantung pada decoder. Tidak ada video/audio di runtime.
- Film = **satu adegan "On the Wrist"** (rig §34): lengan berjas + manset + jam, kamera mengorbit lembut dari 3/4 depan → profil → 3/4 belakang → kembali ke depan sambil **light sweep** menyapu crystal/bezel dan jam hidup (detik berjalan). Dirender offline dengan kualitas lebih tinggi dari runtime (DPR 2, lampu/env lebih kaya) dari scene Three.js proyek sendiri — **bukan** aset pihak ketiga.
- Tanpa dependency runtime baru (Pillow/ffmpeg hanya untuk pipeline offline; Pillow sudah dipakai `analyze.py`). Tanpa request eksternal saat runtime; semua frame di `public/film/` (self-hosted, boleh karena aset proyek sendiri). Tanpa audio. Jangan ubah copy/harga/rute/fungsi; gate g1–g25 + P3 tetap hijau dan tidak dilonggarkan.
- Jangan pakai GSAP pin yang mengubah layout; cukup CSS `position: sticky` di dalam section tinggi (~240vh) + progress scroll dari Lenis/ScrollTrigger yang sudah ada.

### 1. Pipeline Render Offline (`tools/film/render.mjs`, `package.json` script `film:render`)
- **Hook capture deterministik** di aplikasi (mis. `?capture=film` di route `/` atau modul `src/gl/worlds/film.js` yang dipakai juga untuk runtime preview): menyembunyikan seluruh UI/DOM (header, HUD, poster, canvas utama) kecuali kanvas film; clock dibekukan; `window.__filmFrame(t)` dengan `t ∈ [0,1]` memposisikan kamera orbit + env/light sweep + waktu jam deterministik lalu render satu frame (tanpa idle/breathing/reduced).
- Script Playwright (Chromium yang sudah ada) membuka preview build lokal, memanggil `__filmFrame(t)` untuk tiap frame, screenshot kanvas, konversi ke WebP via Pillow:
  - **Desktop:** 96 frame, 1280×720, WebP q≈68–74 → `public/film/d-000.webp … d-095.webp`; total **≤ 4.5 MB**.
  - **Mobile:** 48 frame, 720×405, WebP q≈66–72 → `public/film/m-000.webp … m-047.webp`; total **≤ 1.2 MB**.
  - **Poster:** `public/film/poster.webp` (frame 0 desktop, ≤ 120 KB) + `poster-m.webp` (≤ 60 KB).
  - **Manifest** `public/film/manifest.json` (atau `src/config/film.js`): jumlah frame, dimensi, daftar file/prefix, total byte, versi.
- Frame di-commit ke repo (deterministik; jalankan ulang `npm run film:render` hanya bila rig/lighting berubah). Dokumentasikan perintah + waktu render di laporan.

### 2. Runtime — Section `#film` di Home
File: `index.html`, `src/ui/film.js`, `src/styles/film.css`, `src/main.js`, `src/story/*`/`src/router.js` bila perlu.
- **Penempatan:** section `#film` di home **setelah hero, sebelum Showcase chapters** (atau setelah chapter terakhir sebelum footer — pilih yang tidak mengganggu urutan baca; rekomendasi: setelah hero). Label kicker mono `THE FILM — ON THE WRIST`, heading editorial (Bodoni) singkat, 4–5 caption per beat (mis. `01 · Brushed, bevelled, assembled by hand.`, `02 · On the wrist.`, `03 · Turn it to the light.`, `04 · Time, kept.` — copy Inggris faktual, konsisten dengan copy yang ada), tanpa CTA wajib.
- **Stage:** wrapper tinggi ~`240vh` (mobile ~`220vh`), di dalamnya stage `position: sticky; top: 0; height: 100svh` dengan `<canvas class="film-canvas">` (cover, DPR dibatasi `min(devicePixelRatio, 2)` desktop / 1.5 mobile) + poster `<img>`/background sebagai fallback sebelum frame siap.
- **Scrub:** progress = posisi scroll stage (0 → 1) dari ScrollTrigger/Lenis yang sudah ada; frame index = `clamp(round(p * (n-1)), 0, n-1)`; gambar hanya saat index berubah (rAF; tidak ada loop saat idle/off-screen/hidden). Mapping murni `filmFrameAt(p, n)` diekspor untuk smoke. Tidak ada smoothing lag berat (boleh lerp ≤ 1 frame) dan tidak ada scroll-jacking.
- **Loading:** poster tampil instan; pilih set `d-*` atau `m-*` berdasarkan lebar (`< 768px` → mobile; re-evaluasi saat resize melewati breakpoint). Preload semua frame dengan `Image` + `decode()` secara bertahap (prioritas frame 0, tengah, akhir lalu sisanya); scrub aktif setelah frame yang dibutuhkan siap, jika belum siap tampilkan frame terdekat yang sudah ada (jangan blank). Lazy: mulai preload hanya saat section mendekati viewport (`rootMargin: 50%`). Jika fetch gagal → poster tetap, tanpa error console.
- **Captions:** 4–5 caption di DOM (bisa dibaca screen reader, `aria-hidden` hanya untuk kanvas); berganti berdasarkan beat progress (fade 240–300ms, hanya satu caption terlihat pada satu waktu — pakai kelas + `visibility` agar tidak ada dua caption overlap seperti pelajaran Coda); posisi di margin bebas, tidak menutupi jam/wrist; kontras ≥ 4.5:1.
- **Reduced-motion:** tidak ada pin/scrub; tampilkan poster + semua caption sebagai blok statis berurutan (tanpa preload seluruh frame — cukup poster). Tanpa error.
- **Resilience:** tanpa JS/WebGL tetap menampilkan poster + caption; route lain tidak memuat frame (preload hanya di `/`); keluar route → hentikan observer/rAF dan lepas listener.
- **Quality (§31):** tier `low` → set mobile/lebih sedikit frame atau poster statis; `data-quality` tetap dihormati.
- **R1. Reduced data (disetujui user, 2026-12-29):** bila `navigator.connection.saveData === true` atau `prefers-reduced-data: reduce` (bila didukung), film berperilaku seperti reduced-motion: **poster + caption statis**, tidak ada preload frame `film/*.webp`, tanpa pin/scrub; Maison stills tetap `loading="lazy"` + `decoding="async"`; tier quality minimum `low`/`medium` sesuai `quality.js`. Gate 26 menambah probe `addInitScript` yang men-stub `navigator.connection = { saveData: true }` sebelum load: poster terlihat, caption terbaca, 0 request `film/*.webp` selain poster, 0 error.

### 3. Audit Gate 26 (`g26-film`) + Smoke + Screenshot
File: `tools/audit/run.mjs`, `tools/audit/analyze.py`, `test/smoke.mjs`.
- **Smoke:** manifest valid (jumlah & dimensi sesuai, file ada, total byte ≤ budget desktop/mobile); `filmFrameAt(0,n)=0`, `filmFrameAt(1,n)=n-1`, monoton, clamp untuk p<0 / p>1; tidak NaN.
- **Gate 26 (p375 & d1440):**
  - Section `#film` ada di home; poster terlihat sebelum frame siap (atau frame 0); setelah preload selesai (tunggu hingga semua frame `complete`, timeout wajar), scroll ke progress ~0.15 dan ~0.65: indeks frame berubah, pixel canvas berbeda (diff > threshold), tidak ada frame kosong/putih; canvas meng-cover stage tanpa overflow horizontal.
  - Caption: pada tiap sampel hanya ≤ 1 caption terlihat (opacity > 0.5), tidak overlap teks/jam (overlap area 0 terhadap stage label/heading), kontras ≥ 4.5:1.
  - Sticky: stage tetap menempel selama section di-scroll (top ≈ 0 di tengah section), lalu lepas setelah section selesai; halaman setelahnya tidak tertutup.
  - Set frame sesuai viewport: p375 memuat `m-*` saja (tidak mengunduh `d-*`), d1440 memuat `d-*`; total byte yang diunduh ≤ budget; 0 request eksternal; 0 console error.
  - Reduced-motion (`emulateMedia`): tidak ada pin/scrub aktif, poster terlihat, semua caption terbaca, 0 error; tidak mengunduh seluruh frame.
  - Reduced-data (`saveData` stub): tidak ada pin/scrub, poster + caption terlihat, tidak ada request frame `film/*.webp` (hanya poster), 0 error.
  - Route lain (`/studio`, `/atelier`): tidak ada request `film/*.webp` dan tidak ada elemen film aktif; kembali ke `/` berfungsi.
  - Gate g1–g25 + P3 tetap lengkap dan hijau; screenshot lama tidak berubah karena section baru (kecuali urutan full-page home).
- **Screenshot baru:** `d1440-film-start-full.jpg`, `d1440-film-mid-full.jpg`, `p375-film-start-full.jpg`, `p375-film-mid-full.jpg`, `d1440-film-reduced-full.jpg`.

### 4. Kriteria Selesai
1. `npm run film:render` menghasilkan frame sesuai manifest & budget; build + smoke + CI hijau 7 viewport, `violations []`, g1–g26 + P3 lolos; 0 error/external/overflow; font/kontras tetap; laporan mencantumkan jumlah frame, dimensi, total MB desktop & mobile, waktu render.
2. Visual Director: film terasa sinematik (wrist + manset + jam, orbit halus, light sweep di crystal, tidak patah-patah saat scrub cepat, tidak blur karena kompresi berlebih), caption rapi, poster menarik, mobile ringan & mulus; reduced-motion statis tapi tetap editorial.
3. Commit terpisah (`§36 film render pipeline & frames`, `§36 film section scrub + gate 26`), push, lapor run CI + artifact + URL preview. Update `PROGRESS.md`.

### 5. Langkah Terakhir (Wajib)
1. **Server lokal:** `npm run build && node test/smoke.mjs`; restart preview `:4173`; `curl -sI http://127.0.0.1:4173/ | head -1` → 200.
2. **Tunnel publik:** cloudflared di latar belakang, tunggu URL `https://*.trycloudflare.com` di `/data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log`, laporkan.
3. **Self-check Playwright MCP (Browserless Cloud) atau fallback lokal bila 401:** buka URL trycloudflare → `browser_console_messages` (0 error) → `browser_evaluate` (scrollWidth ≤ innerWidth, scroll ke `#film` progress 0.15 vs 0.65 frame index berubah, hanya 1 caption terlihat, `/studio` tidak memuat `film/*.webp`) → screenshot `#film` desktop+mobile → `browser_close` (wajib bila MCP tersedia).
4. **Lapor ke Director:** URL preview, commit, run CI, artifact, ringkasan gate g26 + budget frame + screenshot baru, catatan deviasi. Update `PROGRESS.md`.

## §36b "The Suit" — Match-Cut 3D Wrist → Image Sequence (Coda Finale)

> **Urutan eksekusi:** setelah §36 selesai & lulus, sebelum §37. Memakai rig wrist §34 + pipeline film §36. Jangan sentuh `HERMES_TASK.md`. Jangan turunkan/melonggarkan gate g1–g27 + P3.
> Load skill: `awwwards-master-director`, `gsap-framer-scroll-animation`, `lenis-smooth-scroll`, `threejs-exporters`, `threejs-geometry`, `threejs-materials`, `threejs-textures`, `threejs-lighting`, `threejs-animation`, `threejs-performance`, `frontend-design`, `ui-ux-pro-max`, `web-design-guidelines`.

### 0. Konsep & Batasan
- **Ide user (disetujui Director):** Coda berakhir sinematik — wrist 3D Origin M-01 di beat 3 ("Turn it to the light.") naik ke pose akhir, lalu **match-cut mulus** ke image sequence frame-by-frame: orang berjas, tangan merapikan dasi, jam menghadap depan kamera; keluar sebagai satu gerakan kontinu, bukan dua efek terpisah.
- **Satu arah saja:** 3D live → sequence → hold frame akhir + CTA. **Jangan** kembali ke 3D di ujung (dua match-cut = risiko jump & boros frame; CTA duduk tenang di atas frame akhir).
- **Model:** Coda = Origin M-01 (`01 ORIGIN · ON THE WRIST`), jadi sequence juga Origin M-01 dengan varian/strap yang sama dengan Coda — tidak ada mismatch model dan tidak perlu render 5 model.
- **Pengecualian batasan §34 (hanya scene offline capture, BUKAN runtime 3D):** boleh ada torso berjas charcoal, kemeja putih + kerah, dasi sutra, dan tangan/jari yang merapikan dasi. **Tanpa wajah** (crop dagu/leher → pinggang), tanpa tubuh penuh berjalan; scene ini tidak diimpor ke bundle runtime utama.
- **Image sequence hanya di dua tempat:** §36 (Home film) dan §36b (Coda suit). Tidak ditambah di bagian lain. Tanpa dependency runtime baru, tanpa audio, tanpa request eksternal; semua frame self-hosted di `public/film/suit/`. Tanpa mengubah copy/urutan/CTA Coda yang ada dan tanpa mengubah harga/varian/rute.

### 1. Scene Capture Offline (`src/gl/scene/suit.js`, `tools/film/render-suit.mjs`, script `npm run film:suit`)
- **Scene:** rig wrist §34 (kulit, manset kemeja, lengan jas, Origin M-01, strap) + ekstensi offline: torso/jas charcoal dengan lapel & twill, kemeja putih + kerah, dasi sutra (deep navy/burgundy, diagonal weave normal map), tangan dengan jari memegang/menyesuaikan knot & daun dasi. Pose akhir: satu tangan merapikan dasi, pergelangan jam menghadap kamera depan, crystal menangkap light sweep.
- **Hook capture** `?capture=suit` (entry/chunk terpisah atau dynamic import khusus capture): sembunyikan UI, freeze clock, `window.__suitPose(t)` untuk t ∈ [0,1] memetakan pose kamera + tangan + dasi + wrist + light secara deterministik. **Frame 0 = pose identik dengan state 3D live di titik swap** (kamera, FOV, jarak, model, env/light, pose wrist, DPR/aspect, look). Pakai konstanta bersama `SWAP_POSE` yang diimpor baik oleh world Coda maupun scene capture agar tidak drift.
- **Storyboard 48 frame desktop / 24 mobile:**
  - f0–f6: hold pose 3D-matched (front 3/4, lengan berjas + cuff + Origin), kamera mundur halus 0–4%.
  - f7–f20: pull-back memperlihatkan jas, kemeja, dasi; tangan naik ke knot, merapikan dasi; cuff jatuh setengah inci; jam tetap fokus.
  - f21–f36: tarikan dasi selesai, tangan turun sedikit, pergelangan berputar ~10–15° sehingga dial menghadap depan kamera; light sweep menyapu crystal/bezel.
  - f37–f47: settle ke hero frame (torso berjas, dasi lurus, jam depan, kontras tenang) untuk CTA.
- **Grade film sama** dengan Phase A live: grain halus, halation/bloom tipis di highlight, vignette lembut, color grade hangat-netral; live canvas diberi overlay CSS/canvas identik (grain + grade) di Phase A sehingga swap tak terlihat. Grade di-bake ke frame.
- **Output:**
  - Desktop: 48 frame, 1280×720, WebP q≈70–74 → `public/film/suit/d-000.webp … d-047.webp`, total **≤ 2.4 MB**.
  - Mobile: 24 frame, 720×405, WebP q≈68–72 → `public/film/suit/m-000.webp … m-023.webp`, total **≤ 0.8 MB**.
  - Poster: `public/film/suit/poster.webp` (frame akhir d-047, ≤ 110 KB), `poster-m.webp` (≤ 55 KB), `poster-first.webp` (frame 0, ≤ 110 KB) untuk fallback/reduced.
  - `public/film/suit/manifest.json`: jumlah, dimensi, prefix, total byte, versi, `swapIndex: 0`.
- Pipeline memakai Playwright Chromium + Pillow §36 (`npm run film:suit`), deterministik, frame di-commit. Chunk capture **tidak boleh** masuk graph import runtime utama (dynamic import hanya untuk `?capture=suit`/script) sehingga budget JS g16 tidak naik.

### 2. Runtime Coda — Beat 4 "The Suit"
File: `index.html`, `src/story/coda.js`, `src/ui/suit-film.js` (baru), `src/styles/showcase.css`, `src/gl/worlds/wrist.js`, `src/main.js`.
- **Beat 4 baru** di `.coda-beats` setelah beat 3 (sebelum `.coda-cta`), `data-beat="4"`; tinggi Coda ditambah ~`170vh` desktop / ~`150vh` mobile (stage sticky yang sama).
- **Copy (English, editorial):** kicker `THE SUIT`; heading `For the hours that ask for a jacket.`; body `Jacket on, tie straightened, the cuff falls a half-inch. The watch turns to face the room — a thin bright line at the edge of the day.` Readout mono opsional `01 ORIGIN · ON THE WRIST` (tanpa angka/klaim baru). Caption film maksimal 2 baris, ada di DOM & terbaca screen reader (canvas `aria-hidden="true"`).
- **Choreography (progress beat 4 q4 ∈ [0,1], fungsi murni deterministik):**
  - `q4 0–0.10` **Phase A (live 3D):** wrist Origin naik ke pose swap, roll ringan, overlay film-grade fade-in + light sweep crystal; `data-coda-phase="3d"`.
  - `q4 0.10–0.16` **Swap:** crossfade 3D canvas → canvas sequence (~140–180 ms setara scroll) dengan frame 0 pixel-matched + **glint/sleeve wipe** (gradien highlight tipis diagonal yang menyapu mengikuti crystal) menutup residual; `data-coda-phase="swap"`.
  - `q4 0.16–0.86` **Phase B (film):** `suitFrameAt(q4, n) = clamp(round(((q4-0.16)/(0.86-0.16))*(n-1)), 0, n-1)`; light sweep, dasi, jam menghadap depan; `data-coda-phase="film"`, `data-suit-frame="<i>"`.
  - `q4 0.86–1.0` **Phase C (hold):** frame akhir hero hold; CTA Coda muncul seperti sekarang; `data-coda-phase="film-hold"`.
  - Reversibel: scroll balik q4 < 0.10 → 3D canvas kembali & loop resume deterministik dari state pose.
- **Performa:** saat Phase B/C aktif, **pause** rAF/render 3D wrist (`visibility:hidden` pada canvas 3D, skip update) untuk hemat GPU; resume saat Phase A. Canvas sequence 2D cover penuh stage, DPR `min(devicePixelRatio, 2)` desktop / 1.5 mobile; rAF hanya saat index berubah; pause saat off-screen/hidden.
- **Loading lazy:** poster frame 0 tampil saat beat 4 mendekat; frame `film/suit/*.webp` **baru diunduh saat Coda dalam ~1.5 viewport** (IntersectionObserver) dan **tidak pernah** diminta saat load awal atau di rute lain. Preload bertahap (0, tengah, akhir, sisanya) atau window ±6 frame; bila `createImageBitmap` dipakai, lepas bitmap yang jauh dari index untuk batasi memori.
- **Reduced-motion / reduced-data / tanpa WebGL:**
  - `prefers-reduced-motion`: tanpa scrub/pin; tampilkan poster hero suit (`poster.webp`/`poster-m.webp`) + semua caption & teks beat 4 statis; tidak preload frame selain poster; 0 error.
  - `saveData` / `prefers-reduced-data`: poster hero saja, 0 request `film/suit/*.webp` selain poster; caption tetap.
  - Tanpa WebGL/JS: poster suit + teks beat 4 + CTA tetap terbaca/berfungsi.
  - Quality tier `low`: poster atau set mobile; `data-quality` dihormati.
- **A11y:** heading beat 4 `h2` (hierarki Coda tetap), caption kontras ≥4.5:1 di atas frame (scrim gradient bila perlu), tidak overlap teks/CTA/jam, CTA ≥44px. Keluar route → hentikan observer/rAF & lepas listener; `Replay from the top` reset tanpa error.

### 3. Audit Gate 28 (`g28-suit`) + Smoke + Screenshot
File: `tools/audit/run.mjs`, `tools/audit/analyze.py`, `test/smoke.mjs`.
- **Smoke:** `suitFrameAt(p, n)` clamp 0..n-1, monoton non-turun, endpoint 0 & n-1, tanpa NaN; manifest valid (jumlah/dimensi sesuai, file ada, total byte desktop ≤2.4 MB & mobile ≤0.8 MB, poster ada); `SWAP_POSE` valid (tanpa NaN/Infinity); scene suit/torso/tie tidak masuk import graph bundle runtime entry (cek output build).
- **Gate 28 (p375 & d1440):**
  - Beat 4 ada; sebelum scroll ke Coda: **0 request** `film/suit/*.webp` (performance resource entries); setelah scroll ke beat 4: frame terunduh, `data-coda-phase` berpindah `3d → swap → film → film-hold`.
  - Phase A: canvas 3D terlihat, canvas sequence tersembunyi; Phase B: canvas sequence terlihat, frame index bertambah (sampel q4 ≈ 0.25 & 0.7 → index & pixel canvas berbeda, diff > threshold), 3D tidak dirender (`window.__suit.state.paused3d === true` di Phase B/C).
  - **Match-cut check:** capture frame 3D terakhir sebelum swap & sequence frame 0 (downscale ke kanvas kecil) → mean abs diff di bawah ambang (mis. ≤ 12/255 setelah grade) — bukti transisi halus.
  - Caption: maksimal 1 terlihat, 0 overlap dengan heading/teks/CTA; kontras ≥4.5:1.
  - Reversible: scroll balik q4 < 0.05 → phase `3d`, canvas 3D terlihat, 0 error.
  - Reduced-motion: tanpa scrub, poster suit terlihat, teks beat 4 + CTA terbaca, 0 error, tidak mengunduh seluruh frame. Reduced-data (stub `navigator.connection = { saveData: true }`): poster saja, 0 request frame `film/suit/*.webp` (hanya poster), 0 error.
  - Regresi: g1–g27 + P3 tetap; 0 console error/external/overflow/overlap; runtime tris/mesh tidak bertambah dari §34 (scene suit tidak di runtime); `Replay from the top` & CTA tetap jalan.
- **Screenshot baru:** `d1440-coda-suit-3d.jpg` (akhir Phase A), `d1440-coda-suit-swap.jpg`, `d1440-coda-suit-tie-full.jpg` (mid film: tangan merapikan dasi, jam depan), `d1440-coda-suit-hero-full.jpg` (hold + CTA), `p375-coda-suit-tie-full.jpg`, `p375-coda-suit-hero-full.jpg`, `d1440-coda-suit-reduced.jpg` (poster statis). Retake `d1440-coda-3-full.jpg` & `p375-coda-3-full.jpg` bila berubah.

### 4. Kriteria Selesai
1. `npm run film:suit` deterministik menghasilkan 48/24 frame + poster + manifest sesuai budget; build + smoke + CI hijau 7 vp, `violations []`, g1–g28 + P3 lolos; 0 error/external/overflow; JS bundle entry tidak membengkak.
2. Visual Director: transisi 3D → sequence tidak terbaca sebagai cut (frame 0 cocok, grade/grain sama, wipe halus); adegan jas + dasi + Origin terasa fotografi editorial, bukan render; jam menghadap depan dan jelas di akhir; CTA Coda tenang di atas hero frame; mobile rapi.
3. Commit terpisah (`§36b suit capture scene & frames`, `§36b coda suit beat 4 + gate 28`), push, lapor run CI + artifact + URL preview. Update `PROGRESS.md`.

### 5. Langkah Terakhir (Wajib)
1. `npm run build && node test/smoke.mjs` hijau; restart preview `:4173`; `curl -sI http://127.0.0.1:4173/ | head -1` → 200.
2. `cloudflared tunnel --url http://localhost:4173 > /data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log 2>&1 &`, tunggu URL `https://*.trycloudflare.com`, laporkan URL publik baru.
3. Self-check Playwright MCP pada URL trycloudflare (atau fallback lokal/CI artifact bila 401): `browser_navigate` → `browser_console_messages` (0 error) → `browser_evaluate` (overflow, phase Coda, request suit frame) → `browser_close`.
4. Update `PROGRESS.md` + lapor Director: URL preview, commit, run CI, artifact, ringkasan `g28-suit` + budget frame + screenshot. Jangan sentuh `HERMES_TASK.md`.

---

## §37 Final Launch QA — Gate `g27-final`, Copy-Truth & Budget Report

> **Urutan eksekusi:** setelah §36 selesai & lulus, sebelum §38 (memverifikasi seluruh rute, model, metadata, dan aset final). Tidak ada fitur visual baru di sini — hanya pengaman rilis. Jangan sentuh `HERMES_TASK.md`. Jangan turunkan/melonggarkan gate g1–g28 + P3; gate ini menambah, bukan mengganti. Setelah §37 LULUS lanjut **§38 Commerce & Acquisition Layer** (dan gate `g27-final` tetap jalan di CI §38 untuk rute baru `/reserve` & `/for-brands`).
> Load skill: `awwwards-master-director`, `web-design-guidelines`, `better-accessibility`, `better-writing`, `performance-optimization`, `frontend-design`.

### 0. Tujuan & Batasan
- Menutup celah yang belum dicek gate mana pun sebelum rilis: **integritas tautan**, **struktur heading/landmark/accessible name**, **copy-truth** (semua angka & harga di DOM harus berasal dari `specs.js`/`DIMS`/`models.js`), dan **laporan budget** final. Tanpa dependency baru, tanpa request eksternal, tanpa mengubah copy/harga/urutan 5 model × 4 bab + Coda, tanpa backend/audio/analytics.

### 1. Integritas Tautan & Rute
File: `tools/audit/run.mjs`, `tools/audit/analyze.py`, `index.html`, `src/ui/router.js` (atau modul nav terkait).
- Kumpulkan semua anchor internal yang terlihat di tiap rute (`a[href^="/"]`, `a[href^="#"]`, `[data-link]`, `[data-nav]`) di semua view (Showcase, Studio, Atelier, Maison, Coda, 404, modal Compare/Dossier, footer, CTA finale §32, kartu §33).
- Untuk tiap `href` path internal: harus resolve ke rute yang dikenal (`/`, `/studio`, `/atelier`, `/maison`, `/lost` atau route yang memang ada di router) — **tidak boleh jatuh ke `lost` kecuali href memang `/lost` atau path tak dikenal yang sengaja diuji**. Tidak boleh ada `href="#"`, `href=""`, `href="javascript:"`, atau link yang `preventDefault` tanpa aksi.
- Untuk tiap `href="#id"`: elemen dengan `id` tersebut harus ada di DOM (kecuali anchor deep-link model yang valid via `?model=`).
- Klik-simulasi (atau `history`/router evaluate) untuk minimal 8 tautan kunci: nav utama 4 rute, footer `/maison`, CTA Studio dari Showcase, CTA Compare dari finale, Open-in-Studio dari Collection Index, dan link 404 → home; semuanya berakhir di view yang benar (`data-view`/`aria-current`) tanpa console error.
- Semua `href` eksternal (bila ada, mis. tidak ada) harus 0 — sama seperti gate `external`.

### 2. Heading, Landmark, Alt & Accessible Name
- Tiap view (`#showcase`, `#studio`, `#atelier`, `#maison`, `#lost`): **tepat satu `<h1>` terlihat** (h1 di view non-aktif boleh ada di DOM tetapi tidak boleh terhitung visible/accessible saat view lain aktif — cek `offsetParent`/`getClientRects`); tidak ada level heading yang melompat (mis. h1 → h3 tanpa h2 di antara heading yang terlihat pada view aktif); urutan heading masuk akal (h2 untuk bab/bagian, h3 untuk sub).
- Landmark: ada `<header>` (site-head), `<main>` (atau role main) membungkus konten view, `<footer>` (site-foot); minimal satu landmark utama; tidak ada landmark ganda tanpa nama pembeda; `nav` utama punya `aria-label`.
- Semua `<img>` punya `alt` (dekoratif `alt=""` + `aria-hidden="true"` boleh); semua ikon SVG dekoratif `aria-hidden="true"`; semua `<button>`/`<a>` punya accessible name (teks atau `aria-label`/`aria-labelledby`) — nama kosong = gagal; semua input/slider punya label terasosiasi (`<label for>` / `aria-label` / `aria-labelledby`); fokus terlihat di semua kontrol (`:focus-visible` outline tidak dihapus tanpa pengganti).
- `html[lang="en"]`, title per rute tidak kosong & unik, meta description per rute ada; `#sr-live` ada (`aria-live="polite"`), modal/dialog punya `role="dialog"`/`aria-modal` dan fokus terkelola (sudah dicek gate lain — pastikan tidak regresi).

### 3. Copy-Truth (DOM = Sumber Angka)
- Ambil `src/config/specs.js`, `src/config/models.js`, `DIMS` (dari `watch.js`/`shapes.js`): untuk **setiap model** (Origin, Depth, Orbit, Split, Veil), verifikasi angka yang tampil di DOM (Showcase bab detail, Studio panel spec, Compare 11 baris, Fit guide, Dossier, kartu Maison, JSON-LD Product, meta og) konsisten dengan sumber:
  - harga (`$3,400` dst. — persis sama di kartu/finale/Compare/Dossier/JSON-LD),
  - diameter case, ketebalan, lug-to-lug, water resistance, calibre (`M-01`..`M-05`), jewels, vph, power reserve, dan nama model/varian.
- Tidak boleh ada angka basi/placeholder (`undefined`, `NaN`, `[object Object]`, `{{`, `TODO`, `lorem`) di teks DOM yang terlihat pada semua view & modal.
- Teks disclaimer fiksi ("A fictional object" / "fictional" dsb.) tetap ada di footer/dossier/JSON-LD sesuai §31.
- Cek ejaan/konsistensi nama: "Meridian" wordmark, "Cal. M-0x", "Côtes de Genève" dsb. tidak terpotong/typo di UI (paling tidak tidak ada string rusak/encoding mojibake `Ã`, `â€`).

### 4. Budget Report Final
- Tambah blok `budget` di `report.json` hasil merge CI (dari build log + probe runtime):
  - total ukuran `dist/` (KB), `index-*.js` gzip (KB) + ambang gate g16, total CSS gzip (KB), total `dist/fonts/*` (KB), total `public/film/*` (KB, desktop & mobile) vs budget §36, jumlah file `dist/` .
  - runtime: `tris`, `meshes`, `textures`, draw calls per model (dari `window.__meridianStats()`), tier quality yang dipakai di d1440 & p375, FPS rata-rata kasar (opsional, informational).
  - tabel ringkas per model: `tris / meshes / textures / screws / gears / bridges / jewels`.
- Semua budget harus di bawah ambang yang sudah ditetapkan (§31b: tris ≤90k desktop / ≤48k mobile; §36: total frame ≤ budget desktop/mobile; g16: JS gzip di bawah ambang); bila ada yang melewati, gate gagal dengan pesan jelas (bukan warning).
- Tulis ringkasan manusiawi ke `PROGRESS.md` (bagian laporan Hermes) dan artifact CI (`budget.json` atau field di `report.json`).

### 5. Gate `g27-final` + Smoke
File: `tools/audit/run.mjs`, `tools/audit/analyze.py`, `test/smoke.mjs`.
- **Smoke (`test/smoke.mjs`):** parser/validator copy-truth (fungsi murni yang menerima data spec + teks DOM/string) untuk 5 model → mengembalikan daftar mismatch; test fixture: data benar → 0 mismatch, data dengan satu harga salah → 1 mismatch; link checker pure function untuk daftar href → daftar unresolved; budget aggregator menghitung total byte dari manifest file.
- **Gate 27 (`g27-final`) dijalankan di p375 & d1440 (dan probe ringan di semua 7 vp):**
  - `links`: `unresolvedInternal == []`, `hashTargetsMissing == []`, `external == 0`, `clickChecks >= 8` semua `ok`.
  - `headings`: `h1Visible == 1` per view aktif, `skippedLevels == []`, `landmarks` lengkap (`header/main/footer/nav[aria-label]`), `imgsMissingAlt == 0`, `unnamedControls == 0`, `unlabeledInputs == 0`.
  - `copyTruth`: `mismatches == []` untuk 5 model × semua field (harga, calibre, jewels, vph, reserve, water, diameter, thickness, lug-to-lug), `stalePlaceholders == []`.
  - `budget`: semua di bawah ambang (tris, JS gzip, frame film, font, CSS), field `budget` ada & terisi.
  - Regresi: 0 console error, 0 external, 0 overflow horizontal, 0 overlap, kontras tetap; screenshot `d1440-final-{showcase,studio,atelier,maison,coda}.jpg` + `p375-final-{showcase,studio,maison}.jpg` (retake bila ada perubahan visual sejak §36).
- **Jangan longgarkan gate lama:** `analyze.py` hanya boleh menambah; bila ada assertion lama yang gagal karena perubahan sah, perbaiki kode (bukan gate) dan catat di laporan.

### 6. Urutan Kerja & Laporan
1. Implementasi checker + probe `g27-final` (link, heading/landmark/alt/name, copy-truth, budget) — jangan ubah visual.
2. Perbaiki temuan nyata yang muncul (bila ada) tanpa mengubah copy/harga/urutan.
3. Build + smoke + CI hijau 7 vp, `violations []`, artifact memuat `budget` + screenshot final.
4. **Lapor ke Director:** URL preview (fresh trycloudflare), commit, run CI, artifact, ringkasan `g27-final` (jumlah link dicek, mismatch copy-truth 0, tabel budget), daftar screenshot, catatan deviasi. Update `PROGRESS.md`. Jangan sentuh `HERMES_TASK.md`.

### 7. Langkah Terakhir (Wajib)
1. `npm run build && node test/smoke.mjs` hijau; restart preview lokal `:4173`, `curl -sI http://127.0.0.1:4173/ | head -1` → 200.
2. `cloudflared tunnel --url http://localhost:4173 > /data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log 2>&1 &`, tunggu URL `https://*.trycloudflare.com`, laporkan URL publik yang baru (jangan pakai URL lama yang sudah mati).
3. Self-check Playwright MCP pada URL trycloudflare (atau fallback lokal/CI artifact bila 401): `browser_navigate` → `browser_console_messages` (0 error) → `browser_evaluate` (overflow, h1 per view, link count) → `browser_close`.
4. Update `PROGRESS.md` + lapor Director: URL preview, commit, run CI, artifact, ringkasan `g27-final` + tabel budget + screenshot final.

---

## §38 Commerce & Acquisition Layer — "Reserve" & "For Brands" (disetujui user, 2026-12-29)

> **Urutan eksekusi:** terakhir, setelah §37 LULUS. Jangan sentuh `HERMES_TASK.md`. Gate lama g1–g28 tidak boleh dilonggarkan; gate ini menambah (`g29-acquire`). Situs tetap **tanpa backend, tanpa payment gateway, tanpa script analytics jaringan, tanpa request eksternal** — semua aksi akuisisi memakai `mailto:` / clipboard lokal.
> **Design guardrails:** semua tombol/latar/kartu di kedua rute mengikuti **§39.12** (button tokens, teks solid `--accent-on`, hairline tanpa shadow, latar field+grain).
> Load skill: `awwwards-master-director`, `frontend-design`, `taste-copywriting`, `better-writing`, `better-accessibility`, `better-layout`, `better-ui`, `emil-design-eng`, `web-design-guidelines`.

### 0. Tujuan & Batasan
- Menyiapkan dua jalur monetisasi di situs yang sama: **B2C (`/reserve`)** — waitlist/pratinjau privat 5 model dengan brief yang dikirim lewat aplikasi email pengunjung, dan **B2B (`/for-brands`)** — penawaran lisensi/custom showroom untuk merek jam & agensi.
- Constraint keras: 0 request jaringan saat load maupun submit (kecuali user sendiri membuka `mailto:`), 0 anchor `http(s)` eksternal default, 0 dependency baru, 0 font/aset eksternal, copy English, tanpa payment/checkout fungsional (slot checkout disiapkan di config tapi default kosong), tidak mengubah copy/harga/urutan 5 model × 4 bab + Coda atau view yang sudah ada, tetap zero-input readable, reduced-motion & saveData aman, `hero/h1` lama tidak berubah.

### 1. Config Tunggal — `src/config/brand.js` (swap point)
- Ekspor `BRAND` (atau perluas `src/config/site.js`): `{ contactEmail: 'reserve@meridian.example', brandsEmail: 'reserve@meridian.example', bookingNote: 'Rate card on request', checkoutUrl: '' }`; `checkoutUrl` **default string kosong** — selama kosong tidak ada anchor/link checkout yang dirender (bila nanti diisi, itu titik integrasi payment provider dan gate `external` perlu pengecualian eksplisit di spec berikutnya).
- Semua alamat email, label CTA, dan URL dibaca dari config; jangan hardcode di view. Smoke mengecek tidak ada `http://`/`https://` di config default.

### 2. Rute, Shell & Entry Point
File: `src/router.js`, `src/config/site.js`, `src/styles/*.css`, `index.html`, `src/main.js` (+ modul baru `src/ui/reserve.js`, `src/ui/brands.js`, `src/core/attribution.js`, `src/core/funnel.js`).
- Tambah rute: `/reserve` → key `reserve` → `<section id="reserve" class="view view--reserve" data-view="reserve">`; `/for-brands` → key `brands` → `<section id="brands" class="view view--brands" data-view="brands">`. Daftarkan di `EXACT` router, `SITE.routes` (title/desc unik), tema (pakai token paper/field yang ada; tidak ada font/warna baru), dan `setMeta` (og/twitter title+desc per rute; `og:image` reuse `https://meridian.example/og.jpg` 1200×630 — tidak membuat aset OG baru).
- Tema visual: editorial seperti Atelier/Maison (paper field, hairline `--line`, display serif + mono label), layout desktop dua kolom, mobile satu kolom; animasi masuk halus (fade/4–8px translate, hormati reduced-motion & saveData); tidak ada scroll-jacking.
- **Entry point wajib (semua harus terlihat, target ≥44px, accessible name jelas):**
  - Footer nav (`.foot-links`): tambah `Reserve` (`href="/reserve"`) dan `For brands` (`href="/for-brands"`).
  - Collection Index overlay (`.index-pages`): tambah `RESERVE` dan `FOR BRANDS` di daftar halaman (desktop row & mobile list tetap rapi, overlay tetap scrollable; assertion g20 items/ticks/rows tidak berubah).
  - Finale CTA (`.finale-cta`): tambah link tersier `Reserve a private viewing` (`data-finale-reserve`, href `/reserve`), di bawah/ samping dua CTA yang ada; **jangan ubah** `data-finale-compare` dan `data-finale-studio` (text/href/selector tetap).
  - Studio order tray: tambah tombol/link `Reserve this configuration` (`data-tray-reserve`) di bawah aksi tray yang ada; membawa `?model=<selected>&case=…&dial=…&strap=…` sesuai konfigurasi aktif (bila tray kosong, tetap menuju `/reserve?model=<selected>` dengan varian aktif). Jangan mengubah perilaku tambah/hapus/compare tray yang sudah digate.
  - `/for-brands` saling menaut ke `/reserve` dan `/studio` (contoh nyata), `/reserve` menaut ke `/for-brands` di catatan kecil ("For watch brands").

### 3. `/reserve` — Copy & Perilaku (copy di bawah ini otoritatif; Hermes tidak mengarang klaim/harga)
- **Kicker:** `RESERVE — PRIVATE VIEWING`
- **H1:** `Begin with one watch.`
- **Lede:** `Tell us which MERIDIAN you have in mind and where you are. We will reply with availability, a private viewing, or a visit to the atelier — whichever suits the hour.`
- **Disclaimer kecil dekat form:** `No payment is taken on this site. A reservation is a conversation, not a transaction.`
- **Pemilih model (`fieldset` + `legend` "The five"):** 5 radio card berisi `01 Origin — from $2,850` dst. (harga dari `models.js`/`money()`, bukan hardcode), deskripsi satu baris dari data model/copy yang ada. Preselect dari query `?model=` (validasi terhadap 5 id) atau varian Studio (`case`, `dial`, `strap` — bila valid tampilkan ringkas: `Origin · steel case · ivory dial · cognac strap · $2,850`).
- **Form (label eksplisit, bukan placeholder-only):**
  - `Name` (wajib, 2–80 karakter)
  - `Email` (wajib, format email wajar)
  - `City` (wajib, 2–80 karakter)
  - `Preferred` (radio: `Private viewing`, `Atelier visit`, `Remote consultation`; default `Private viewing`)
  - `Message` (opsional, textarea, max 500, counter `0 / 500`)
- **Tombol:** primer `Open email draft` (`type="submit"`, submit form dicegah default, ≥44px); sekunder `Copy reservation brief` (clipboard, fallback bila clipboard gagal: teks brief terlihat di `<textarea readonly>` / `<pre>` agar bisa di-copy manual).
- **Validasi (client-side, tanpa jaringan):** submit kosong/invalid → error inline per field (`aria-invalid="true"`, `aria-describedby` ke id error), ringkasan error di live region `role="alert"`, fokus pindah ke field invalid pertama, tidak ada navigasi, funnel `reserve_validation_error` bertambah. Email invalid → 1 error. Valid → bangun `mailto:` dari config (`contactEmail`) dengan `subject` & `body` ter-encode rapi: model + varian + harga, name/city/preferred/message, attribution (utm/ref bila ada), tanpa newline mentah di URL. Set `window.location.href = mailto` (atau klik anchor tersembunyi) agar aplikasi email pengunjung terbuka; halaman tetap di `/reserve` dan menampilkan status live `Draft ready in your mail app. Nothing has been sent yet.` plus `brief preview` (teks yang sama) dan tombol Copy. Funnel `reserve_mailto_open` bertambah.
- **Attribution (`src/core/attribution.js`):** saat halaman pertama kali dibuka dengan `utm_source|utm_medium|utm_campaign|utm_content|utm_term` atau `ref`, simpan ke `sessionStorage` (`meridian:attribution`); tidak memakai cookie, tidak mengirim jaringan. Tampilkan baris kecil `Source: instagram · social · calibres` di ringkasan bila ada.
- **Funnel (`src/core/funnel.js`):** counter lokal (sessionStorage + memori) untuk `reserve_open`, `reserve_model_pick`, `reserve_validation_error`, `reserve_mailto_open`, `reserve_copy_brief`, `brands_cta`, `brands_copy_brief`; ekspos read-only lewat `window.__meridianStats().funnel = { counts, attribution }`. Tanpa network beacon.
- **Edge case:** query model tidak valid → fallback pilihan Origin tanpa error; `prefers-reduced-motion` → tanpa animasi; keyboard-only penuh (Tab, Space/Enter pilih radio, Enter submit); target sentuh ≥44px; teks error tidak hanya bergantung warna; `maxlength` + validasi panjang.

### 4. `/for-brands` — Copy & Perilaku (otoritatif)
- **Kicker:** `FOR BRANDS — THE SHOWROOM, LICENSED`
- **H1:** `Your watches deserve a room like this.`
- **Lede:** `MERIDIAN is a working demonstration of what a mechanical watch can feel like on the web: real-time 3D, horological detail, a scroll-driven film, and an audit that proves it. We license the experience to houses that care about craft.`
- **Proof strip (mono, 4 item):** `5 calibres` · `7 viewports audited` · `0 external assets` · `1 scroll, zero input`
- **Tiga penawaran (kartu editorial bernomor, bukan card rounded/shadow):**
  1. `01 — The Showroom License` · `The complete experience, adapted to your house: Showcase, Studio configurator, Atelier, Maison and film. One-time license, two rounds of brand customisation.` · CTA `Request the license brief`
  2. `02 — Bespoke Build` · `A new house, a new calibre, a new film. We design and engineer the experience around your collection, from movement detail to launch.` · CTA `Discuss a build`
  3. `03 — Care & Content` · `A monthly retainer for new models, seasonal films, performance audits and release QA.` · CTA `Ask about a retainer`
- **Proses (4 langkah):** `01 Conversation — a call about your house, collection and timeline.` / `02 Proposal — scope, rate card and a delivery plan.` / `03 Build — adaptation or bespoke engineering, reviewed in weekly rounds.` / `04 Launch — deploy, QA across seven viewports, and handover.`
- **What you get (list 6):** `Real-time 3D watch system with procedural materials` · `Horological detail: closed casebacks, movements, exploded signatures` · `Scroll-driven launch film pipeline` · `Configurator, compare and dossier` · `Accessibility and performance audit` · `Deploy to your own host`
- **CTA block:** `Book a call` (mailto ke `brandsEmail`, subject `For brands — intro call`, body berisi nama/email/perusahaan/budget range dari radio `Under $10k`, `$10k–$25k`, `$25k+`/pesan) + `Copy brief`. Form validasi sama seperti `/reserve` (nama, email, perusahaan opsional, budget radio, pesan opsional). Funnel `brands_cta` / `brands_copy_brief`.
- **Catatan kecil bawah:** `MERIDIAN is a fictional house; this page describes its design and engineering study.` dan tautan `See it as a client →` ke `/` serta `Reserve a private viewing` ke `/reserve`.
- Tidak ada harga jasa/angka rate di halaman (hanya `rate card on request`); tidak ada klaim testimonial/logos fiktif; angka proof strip harus tetap benar setelah §37.

### 5. Gate `g29-acquire` (p375 & d1440; probe ringan semua 7 vp) + Smoke + Screenshot
- **Smoke (`test/smoke.mjs`, fungsi murni):**
  - `validateReserve(fields)` → peta error: kosong → error name/email/city; email `a@b` valid, `a@` invalid; batas panjang; preferred valid.
  - `buildReserveMailto(state, brand)` → `mailto:` ke `brand.contactEmail`, subject/body ter-encode (spasi `%20`, newline `%0A`), memuat nama model, harga terformat, varian, nama/kota/preferred, attribution, tidak memuat URL `http` eksternal; input dengan karakter `&`, `?`, `#`, newline tidak merusak URL; `buildBrandsMailto` serupa (subject `For brands — intro call`, budget range).
  - `parseAttribution(search)` → hanya whitelist key, nilai di-trim/limit; `funnel.reduce(state, event)` immutable, event tak dikenal diabaikan; config default bebas URL eksternal.
- **Gate 29 (`g29-acquire`):**
  - **Rute & metadata:** `/reserve` & `/for-brands` resolve (bukan `lost`), masing-masing tepat 1 `h1` terlihat, title/desc unik, og/twitter title+desc terisi, og:image `og.jpg`; `external == 0`, console error 0, overflow horizontal 0, overlap ≤0.5%, kontras teks ≥4.5.
  - **Entry point:** footer punya 2 link baru; index overlay `.index-pages` memuat Reserve & For brands (desktop row & mobile); finale `data-finale-reserve` terlihat & inVp & ≥44px; klik dari finale → route `reserve`; dari Studio tray `data-tray-reserve` → `/reserve?model=<selected>` dan model terpilih sesuai; semua target ≥44px, accessible name tidak kosong, fokus terlihat.
  - **`/reserve` fungsional:** deep link `?model=split&case=steel&dial=…` → radio Split checked + ringkasan varian/harga benar (dari config); submit kosong → error ≥3, `aria-invalid`, fokus di field invalid pertama, route tetap `reserve`, `funnel.counts.reserve_validation_error` bertambah; email invalid → error email; isi valid + submit → `mailto` terdeteksi (cek href/URL yang dicoba via instrumentasi, bukan navigasi nyata) berisi `reserve@meridian.example`, model, harga, nama, kota, subject; status live muncul; `Copy reservation brief` → teks brief benar & status `Copied`; tidak ada request jaringan non-lokal selama seluruh alur (listener request); attribution `?utm_source=instagram&utm_medium=social&utm_campaign=calibres` tampil di brief & `__meridianStats().funnel.attribution`; `funnel.counts.reserve_mailto_open >= 1`.
  - **`/for-brands` fungsional:** 3 penawaran + 4 langkah + 6 item "what you get" ada di DOM; `Book a call` submit valid → `mailto` ke `brandsEmail` subject `For brands — intro call` + budget range; Copy brief; link ke `/reserve` dan `/` bekerja; funnel `brands_cta` bertambah.
  - **Regresi:** seluruh gate g1–g28 tetap hijau; g20 finale probe mengambil screenshot setelah transisi settle (retake `d1440-finale-collection-full.jpg` bersih bila belum); tidak ada perubahan copy/harga/urutan 5 model.
  - **Screenshot baru:** `d1440-acquire-reserve.jpg` (state awal, model terpilih), `d1440-acquire-reserve-valid.jpg` (setelah submit valid: status + brief preview), `d1440-acquire-brands.jpg`, `p375-acquire-reserve.jpg`, `p375-acquire-brands.jpg`.
- **Jangan longgarkan gate lama:** `analyze.py` hanya boleh menambah blok g29; assertion g1–g28 tidak diubah.

### 6. Urutan Kerja & Laporan
1. Config `brand.js` + `attribution.js` + `funnel.js` + unit smoke functions.
2. Rute `/reserve` & `/for-brands` (view, copy, layout, form, validasi, mailto, clipboard) + entry point footer/index/finale/tray.
3. Tambah probe `g29-acquire` + screenshot; build + smoke + CI.
4. **Lapor ke Director:** URL preview baru, commit, run CI, artifact, ringkasan g29 (state validasi, mailto yang terbentuk, funnel counts, entry point yang dicek), daftar screenshot, catatan deviasi; update `PROGRESS.md`. Jangan sentuh `HERMES_TASK.md`. Setelah §38 LULUS lanjut **§38b Content Production Pack** (bagian 8 di bawah): Hermes memproduksi kalender, copy, dan aset konten 4 minggu ke folder `marketing/`.

### 7. Langkah Terakhir (Wajib)
1. `npm run build && node test/smoke.mjs` hijau; restart preview lokal `:4173`, `curl -sI http://127.0.0.1:4173/ | head -1` → 200; cek `http://127.0.0.1:4173/reserve` & `/for-brands` → 200.
2. `cloudflared tunnel --url http://localhost:4173 > /data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log 2>&1 &`, tunggu URL `https://*.trycloudflare.com` baru (jangan pakai URL lama), laporkan URL publik tersebut.
3. Self-check Playwright MCP di URL trycloudflare (fallback lokal/CI artifact bila 401): `browser_navigate` ke `/reserve` → isi form valid → cek status & brief → `browser_console_messages` (0 error) → `browser_evaluate` (overflow, funnel, external 0) → ulangi cepat `/for-brands` → `browser_close`.
4. Update `PROGRESS.md` + lapor Director: URL preview, commit, run CI, artifact, ringkasan g29 + screenshot.

---

### 8. Content Production Pack — Hermes sebagai content engine (disetujui user, 2026-12-29)

> Setelah §38 LULUS. Semua produksi konten dikerjakan **Hermes** memakai scene/aset situs yang sudah ada. Tidak ada dependency runtime baru, tidak ada perubahan pada `dist/`/`public/`/scene runtime; output konten disimpan di folder terpisah `marketing/` (tidak ikut bundle). Tetap 0 aset eksternal (font memakai font OFL self-hosted situs, gambar/klip dirender dari situs).

- **Struktur output:**
  - `marketing/calendar.md` — kalender 4 minggu (§38 rencana): per minggu tema, tanggal, channel (IG/TikTok Reels/YouTube Shorts/LinkedIn/X/Pinterest/email), aset, caption final English, CTA + UTM (`?utm_source=…&utm_medium=…&utm_campaign=…`), KPI.
  - `marketing/copy/emails.md` — 8 email (2/minggu: waitlist story ×4 + B2B intro/follow-up ×4), subject + preheader + body + CTA `/reserve` atau mailto `For brands`.
  - `marketing/copy/captions.md` — caption per aset (English, plain, tanpa hype, alt-text untuk tiap visual, hashtag secukupnya).
  - `marketing/copy/b2b-outreach.md` — template cold email mikro-brand & agensi (≤120 kata + link demo + 1 pertanyaan).
  - `marketing/assets/w{1..4}/` — aset jadi: still 1080×1350 (feed), 1080×1920 (story/reel cover), 1920×1080 (LinkedIn/YouTube cover), klip vertikal 1080×1920 durasi 8–15 dtk (GIF/WebP atau MP4 bila ffmpeg tersedia di Termux; fallback WebP/GIF dengan Pillow), dan kartu tipografi editorial memakai font display/mono situs.
  - `marketing/manifest.json` — daftar aset (path, ukuran, dimensi, durasi, channel, minggu, caption key, utm, sumber scene/q bila dari 3D).
- **Script produksi (tidak masuk bundle):** `tools/content/` + entri `package.json`:
  - `npm run content:stills` — Playwright headless ke preview `:4173`: tangkap state 3D terbaik (horo macro dial/back 5 model, exploded per model §8b, lume Depth, split chrono/pushers, veil skeleton, Studio konfigurasi 2–3 varian, Coda film frame, `/reserve` & `/for-brands` UI) → crop/resize via Pillow ke ukuran sosial, tanpa elemen UI yang tidak perlu (sembunyikan kursor/hover, settle dulu sebelum capture).
  - `npm run content:clips` — urutan frame deterministik (playwright `screencast`/frame-by-frame pada q terpilih) → klip vertikal 8–15 dtk (loop mulus untuk exploded/lume/AR sweep/rotor/balance; potongan film §36/§36b di-cut dari frame yang ada, bukan render ulang scene).
  - `npm run content:cards` — kartu tipografi/quote/spesifikasi 5 model (harga/calibre/jewels/vph/reserve/water dari `specs.js`/`models.js` — tidak boleh hardcode beda) dengan layout editorial konsisten (paper/field, hairline, display serif + mono).
  - `npm run content:check` — validator murni (Node): manifest lengkap 4 minggu (tiap minggu ≥3 short post + 1 long-form + 2 email), semua file & dimensi/durasi ada dan dalam batas wajar (still ≤ 400 KB, klip ≤ 2 MB, total `marketing/assets` ≤ 40 MB), caption & alt ada, semua UTM valid, angka di kartu/teks = sumber config (0 mismatch), tidak ada URL eksternal selain kanal distribusi di `calendar.md`, dan `git status` tidak mengubah file runtime (`src/`, `public/`, `dist/`).
- **Peta minggu (sesuai §38):**
  - **W1 The Calibre:** 5 still exploded + 5 macro movement (carousel "One house, five ways"), 1 klip exploded Origin, 1 klip lume Depth, email #1 "Five ways to keep time", email #2 B2B intro; LinkedIn case study + Awwwards submission copy.
  - **W2 The Details:** klip AR crystal sweep, klip lume charge/decay, still strap stitch/buckle monogram + ulir mahkota, screen-recording Studio configurator → `/reserve?model=…`, carousel "The details you never see", email #3 "Inside the calibre", email #4 B2B follow-up.
  - **W3 On the Wrist:** 2 klip pendek potongan film wrist §36, 1 carousel edukasi "What a mechanical watch should do", still 5 model lineup, email #5 "On the wrist", email #6 B2B agensi.
  - **W4 The Suit:** teaser Coda §36b (klip 10–15 dtk), still hero The Suit + poster reduced-motion, carousel "For the hours that ask for a jacket", 1 long-form/thread behind-the-scenes pipeline (3D → match-cut film), email #7 last-call waitlist, email #8 B2B book a call.
- **Aturan konten:** English; jujur bahwa MERIDIAN adalah studi fiksi/desain saat memakai kanal publik (kecuali kanal B2B yang menjelaskan lisensi showroom); tidak ada klaim performa/jumlah unit/pabrik/testimonial fiktif; harga & spesifikasi selalu dari config; jangan memakai ulang URL trycloudflare lama (demo link di konten memakai URL preview aktif saat produksi atau domain kanonik).
- **Langkah Terakhir (Wajib) untuk §38b:** jalankan `npm run content:stills && npm run content:clips && npm run content:cards && npm run content:check` hijau; preview `:4173` + `cloudflared tunnel` baru; buka `marketing/calendar.md` + 2 sampel aset (1 still, 1 klip) secara visual; laporkan commit/artifact `content-pack` (upload folder `marketing/` sebagai artifact CI job `content`), jumlah aset per minggu, ukuran total, dan catat di `PROGRESS.md`. Jangan menyentuh `HERMES_TASK.md` dan jangan mengubah runtime situs. Setelah §38b LULUS lanjut **§39 Brand Objects & Owned Channels** (serial/sertifikat, share card, lume room, brand kit, The Journal, quick-nav, trust copy, opening).


## §39 Brand Objects & Owned Channels — Serial Edition, Share Card, Lume Room, Brand Kit, The Journal, Quick-nav, Trust Copy & Opening (disetujui user, 2026-12-29)

> **Urutan eksekusi:** terakhir, setelah §38b LULUS. Jangan sentuh `HERMES_TASK.md`. Gate lama g1–g29 + P3 tidak boleh dilonggarkan/diubah; gate ini menambah **`g30-brand`**. Tetap tanpa backend, tanpa payment gateway, tanpa script analytics jaringan, **0 request eksternal**, tanpa dependency baru, tanpa font/aset eksternal. Copy English. Jangan mengubah copy/harga/urutan 5 model × 4 bab + Coda, teks/selector gate lama (`data-finale-compare`, `data-finale-studio`, `data-index-*`, `data-reserve`, `data-brands`) dan struktur yang sudah diassert.
> Load skill: `awwwards-master-director`, `design`, `better-colors`, `better-typography`, `frontend-design`, `emil-design-eng`, `taste-copywriting`, `web-design-guidelines`, `better-accessibility`, `slides` (untuk print/brand kit).

### 0. Tujuan
- Menutup jarak antara "website bagus" dan "rumah jam yang layak dibeli": objek kepemilikan (edisi/serial/sertifikat), loop berbagi (kartu konfigurasi), momen visual (lume room), identitas fisik/digital (brand kit), mesin konten/SEO (The Journal), kenyamanan produk (quick-nav & trust copy), dan kesan pertama (opening).

### 1. Edisi, Serial & Sertifikat
File: `src/config/edition.js` (baru), `src/ui/dossier.js`, `src/styles/*.css`, `src/gl/models/*` (tekstur caseback §31b), `index.html` (§Dossier modal).
- `EDITION = { origin: 50, depth: 50, orbit: 50, split: 50, veil: 50 }`; fungsi murni `editionOf(id)` → angka; `serialOf(id, variant)` deterministik dari id + pilihan varian (hash stabil, bukan acak) → `No. 014 / 050` (3 digit padding, 1..edition). Ekspor untuk smoke & `window.__meridianStats().edition = { model, edition, serial }`.
- **Caseback §31b:** engraving caseback (Origin/Depth solid) dan retaining ring/rotor (Orbit/Split/Veil exhibition) memuat `MERIDIAN`, `EDITION OF 50`, dan `No. 0XX`; tanpa mesh baru di luar budget §31b (cukup tekstur engraving). Serial yang sama dipakai Dossier.
- **Dossier (`#dossier`)**: tiap baris item menampilkan edisi/serial di bawah nama (`Edition of 50 · No. 014 / 050`); tambah blok **Certificate of Origin & Fifty-Year Guarantee** (`[data-certificate]`) berisi wordmark, `Certificate of Origin`, model + calibre + varian, serial & edisi, `Date of reservation` (tanggal hari ini seperti dossier), garis tanda tangan `For MERIDIAN — Atelier`, dan disclaimer fiksi yang sudah ada. Tombol sekunder `Print certificate` (`data-certificate-print`) → `window.print()` dengan `@media print` yang hanya mencetak sertifikat (sembunyikan tabel dossier, tombol, dan chrome situs); `Print dossier` yang ada tetap mencetak dossier lengkap + sertifikat. Jangan hapus `data-dossier-print` / `data-dossier-sheet`.
- **Studio:** panel spec menampilkan `Edition of 50` dan `No. 014 / 050` untuk konfigurasi aktif (update saat varian berubah). **Jangan ubah** string `specs` / `price` di Collection Index overlay (g20 mencocokkan persis); Compare boleh menambah baris `Edition` hanya bila gate compare tetap hijau dan assertion diperbarui secara aditif.
- **`/reserve`:** brief & ringkasan menampilkan edisi/serial yang sama; `data-edition` tersedia untuk gate.

### 2. Shareable Configuration Card — Studio "Save card"
File: `src/ui/studio.js` (atau `src/ui/shareCard.js` baru), `src/gl/stage.js`/`worlds/studio.js` (capture frame), `index.html`.
- Tombol `Save configuration card` (`data-save-card`, ≥44px, accessible name) di dekat tombol share link Studio.
- Render ke `<canvas>` offscreen **1080×1350** (4:5): frame jam 3D aktif (capture aman dari stage — mis. `preserveDrawingBuffer` atau render-to-target saat capture; bukan screenshot halaman), latar field model/paper sesuai tema Studio, wordmark MERIDIAN, `num + name`, harga `money()` untuk konfigurasi aktif, label varian terpilih (`Steel · Bone · Honey`), garis `Edition of 50 · No. 014 / 050`, satu baris brand `Time, without the noise.`, dan URL deep-link (`/studio?model=…`) dalam mono kecil + disclaimer fiksi satu baris. Tidak ada data pribadi.
- Interaksi: klik → `document.fonts.ready` → gambar → `canvas.toBlob('image/png')` → unduh `meridian-{model}-{varian}.png` via `<a download>`; status live `Card saved`; funnel `share_card_save` bertambah. Tanpa jaringan, tanpa dependency. `prefers-reduced-motion` tidak berpengaruh (png statis). Mobile tetap berfungsi.
- Debug read-only: `window.__meridianStats().shareCard = { ready, w: 1080, h: 1350, model, price, edition, serial, bytes }` setelah render. Gate: file terunduh PNG 1080×1350, non-kosong (varians piksel di atas ambang), memuat area frame jam (lit pixels), debug terisi, funnel bertambah, 0 error/external.

### 3. Lume Room — "Turn off the lights"
File: `src/gl/worlds/*`, `src/ui/studio.js`, `src/story/showcase.js`, `src/styles/*.css`, `index.html`.
- Kontrol `Turn off the lights` (`data-lume-room`, `aria-pressed`) di toolbar Studio dan di bab Showcase `depth-3` & `veil-3` (di dalam area aktif yang sudah menerima pointer; jangan mengubah CTA finale). Toggle `html.lume-room`:
  - Field menjadi nyaris hitam (`#05070c`), chrome/HUD non-esensial memudar, key/ambient light diturunkan, emissive lume (indices, hands, lume pip Depth; skeleton Veil/Orbit) naik ke puncak (charge penuh), glow halus tanpa postprocessing berat (tetap 60fps; tidak menambah draw call signifikan).
  - Teks yang tersisa wajib kontras ≥4.5:1 di atas field gelap (kicker/model/exit button terang); tombol yang sama menjadi `Turn the lights on` / ikon × dengan `aria-label` jelas; `Escape` keluar dan mengembalikan fokus; tombol ≥44px. Kembali normal saat pindah rute; tidak disimpan permanen.
  - `prefers-reduced-motion`: tanpa pulsa/flare animasi (glow statis). `saveData`/low tier: tanpa partikel tambahan. Screenshot `d1440-brand-lume-room.jpg`, `p375-brand-lume-room.jpg`.

### 4. Brand Kit — Ikon, Packaging, Sertifikat & Brand Book
File: `public/brand/` (aset runtime kecil), `brand/` (folder root, tidak ikut bundle), `index.html` `<head>`, `package.json` script.
- **Ikon & metadata:** favicon SVG + PNG (16/32), `apple-touch-icon.png` 180×180, `icon-512.png`; semua dari mark wordmark MERIDIAN (hairline circle + M); dirujuk di `index.html` via path lokal (tanpa external); total ≤60 KB. Cek `favicon` lama tidak menunjuk eksternal.
- **Print kit (`brand/` di root repo, bukan `public/`):** halaman HTML mandiri + CSS print (tanpa dependency, memakai font OFL lokal lewat path relatif atau fallback serif sistem):

  | File | Isi wajib |
  |---|---|
  | `brand/box.html` | Box lid (MERIDIAN wordmark + hairline ring), box side (5 model names), box back (colophon fiksi, alamat atelier fiktif, "Edition of 50") — 3 panel, palette paper/ink/brass dari token situs |
  | `brand/certificate.html` | Sertifikat A5/A4 landscape: judul `Certificate of Origin & Fifty-Year Guarantee`, field model/calibre/variant/serial/edition/date, wordmark, signature line, disclaimer fiksi — sama strukturnya dengan `[data-certificate]` Dossier |
  | `brand/care-booklet.html` | 8 halaman (A5): Cover, `How it begins`, `Winding & setting`, `Water & gaskets`, `Magnetism`, `Service, every five to seven years`, `Strap care`, `Colophon` — copy final English 60–120 kata/halaman, sesuai fakta umum horologi + framing fiksi |
  | `brand/hangtag.html` + `brand/sticker.html` | Hangtag dua sisi (model/calibre/serial line) dan stiker bundar 60mm (mark + `Time, without the noise.`) |
  | `brand/brand-book.md` | Brand book ringkas: logo clearspace/min size, palet + token warna, tipografi (display/mono + peran), grid & spasi, motion token (durasi/easing dari CSS), voice & copy rules (plain, tanpa hype, klaim dari config), serta button/surface/background guardrails §39.12 |

  Tambah `brand/index.html` sebagai galeri preview semua item + `npm run brand:kit` (Playwright → `brand/out/*.pdf` via `page.pdf()`; bila Playwright gagal, tetap hasilkan screenshot JPEG). Upload `brand/` + PDF sebagai artifact CI `brand-kit` (job ringan).
- **Gate:** semua `<link rel="icon">` lokal 200, tidak ada `http` di `<head>`; screenshot `d1440-brand-box.jpg`, `d1440-brand-certificate.jpg` (dari `brand/certificate.html`), `d1440-brand-care-booklet.jpg`; tidak ada overflow teks di hasil print (cek via screenshot/evaluate).

### 5. The Journal — 3 Esai Editorial (`/journal`)
File: `src/config/journal.js` (atau `src/content/journal.js`), `index.html` view `#journal`, `src/router.js`, `src/styles/journal.css`, entry footer/index overlay.
- **Rute & view:** `/journal` (key `journal`, daftar 3 artikel) dan `/journal/:slug` (slug: `mechanical-time`, `caseback`, `care`) — satu view `data-view="journal"` yang merender daftar atau artikel sesuai path; resolveRoute menerima kedua pola; metadata title/desc unik per halaman (daftar & tiap artikel; og/twitter memakai `og.jpg`). Router harus tetap fallback ke `lost` untuk slug tak dikenal.
- **Daftar:** kicker `THE JOURNAL`, H1 `Notes from the bench.`, lede `Three essays on how a mechanical watch keeps time, why the back matters, and how to live with one for fifty years.`, 3 entri editorial (nomor, judul, dek, `7 min read`, `<time datetime="2026-…">`), CTA balik ke Showcase/Studio. Tautan footer `Journal` (`href="/journal"`) dan halaman di Collection Index overlay (`JOURNAL`), tambahkan juga di `/for-brands` daftar "What you get".
- **Artikel (masing-masing 500–800 kata English, tanpa link eksternal, tanpa klaim uji/awards fiktif, framing fiksi tetap jelas):**
  1. **`mechanical-time` — "How a Mechanical Watch Keeps Time"**: mainspring → gear train → escapement → balance & hairspring, beat/vph, reserve; kaitkan ke lima kalibre MERIDIAN (`M-01`…`M-05`) memakai data `specs.js` (jangan hardcode beda); 3–4 `<h2>`.
  2. **`caseback` — "The Caseback Is the Signature"**: arti caseback solid (Origin/Depth) vs exhibition (Orbit/Split/Veil), gasket, screw, engraving, serial/edition; 3–4 `<h2>`.
  3. **`care` — "Fifty Years, One Watch"**: perawatan umum yang jujur — servis 5–7 tahun, gasket & water resistance, magnet, winding, strap; tegaskan bukan janji garansi nyata (fiksi); 3–4 `<h2>`.
- **Layout:** editorial membaca zero-input (lebar baca 62–72ch, drop cap atau kicker, hairline, nomor bab), H1 tepat 1 per halaman, `<article>` + `<time>`, keyboard/scroll normal, reduced-motion statis, 0 overflow, kontras ≥4.5. Akhir artikel: `Continue` ke artikel berikut + CTA `Reserve a private viewing` (`/reserve`) dan `Open in Studio` (`/studio?model=…`). Screenshot `d1440-brand-journal.jpg`, `d1440-brand-journal-article.jpg`, `p375-brand-journal.jpg`.
- **Bundle:** konten statis; kenaikan JS gzip ≤ 10 KB; tetap 0 external.

### 6. Quick-nav & Keyboard Map
File: `src/ui/shortcuts.js` (baru), `src/main.js`, `src/story/showcase.js`, `index.html`, `src/styles/*.css`.
- **Shortcut aktif (satu sumber array `SHORTCUTS` untuk overlay & help):**
  - `1`–`5`: di Showcase (bukan view lain) lompat ke awal model Origin/Depth/Orbit/Split/Veil memakai `story.scrollToModel(i)`; hanya bila target bukan input/textarea/select/[contenteditable] dan tanpa modifier (Ctrl/Alt/Meta).
  - `?` (Shift+/) / tombol footer `Shortcuts` (`data-shortcuts-open`, ≥44px, di dekat Back to top): buka dialog `#shortcuts` (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`), daftar shortcut (1–5 model, ? help, Esc close, Tab focus, Arrow keys loupe, Space/Enter activate), fokus masuk, Esc menutup & fokus kembali ke pemicu; klik backdrop menutup.
  - `Escape`: menutup dialog/lume room/overlay yang sedang terbuka (jangan dobel dengan handler lama yang sudah menutup modal/index/loupe — pastikan tidak konflik).
  - Abaikan semua shortcut angka saat modal/overlay terbuka atau saat user mengetik di form Reserve/For brands; saat `?` di dalam input ketik biasa (bukan modifier) tetap mengetik `?`.
- **Rail progress:** indikator kecil `01 / 05` + label model di rail Showcase (elemen mono, `aria-hidden` atau teks jelas) yang mengikuti model aktif; tetap memenuhi target sentuh rail yang ada.
- **Gate:** di Showcase tekan `3` → model Orbit aktif (HUD `01 / 05` → `03 / 05`); buka `#shortcuts` via `?` dan tombol footer, Esc menutup & fokus kembali; di `/reserve` fokus ke input Email lalu ketik `3` dan `?` → tidak ada navigasi/lompatan model, nilai input benar; tidak ada console error. Screenshot `d1440-brand-shortcuts.jpg`.

### 7. Reserve Trust Copy
File: `index.html` (view reserve §38), `src/ui/reserve.js`, `src/styles/*.css`.
- Tambah blok sidebar `What happens next` (urutan bernomor, mono label):
  - `01 — Your mail app opens with a complete draft. Nothing is sent from this page.`
  - `02 — We reply within two working days.`
  - `03 — We confirm availability, a viewing slot or an atelier visit. No payment is taken here.`
- Baris kecil privasi: `No cookies, no tracking scripts. Your details stay in your mail app until you send them.`
- Tampilkan edisi/serial (`Edition of 50 · No. 014 / 050`) di ringkasan model, dan sertakan di brief mailto. Copy ini ditambahkan; jangan mengubah label/selector g29 yang sudah ada. Perbarui g29 (aditif) agar blok `What happens next` terlihat, ≥3 langkah, dan teks privasi ada; screenshot `d1440-acquire-reserve.jpg` ikut terbarui.

### 8. First-visit Brand Moment — "The Opening"
File: `src/ui/opening.js` (baru), `src/main.js`, `index.html`, `src/styles/*.css`.
- Hanya di `/` (bukan deep link `?model=`), sekali per sesi (`sessionStorage 'meridian:opened'`), durasi total ≤1.3 dtk, overlay `#brand-open` (`aria-hidden="true"`, `pointer-events:none` setelah 0.9 dtk): field `#0b0d0c` + hairline caseback circle/arc yang menggambar + wordmark MERIDIAN + tagline `Time, without the noise.`, lalu fade membuka hero. Hanya `transform`/`opacity` (tanpa layout shift, tanpa menunda boot/render di belakangnya; h1 tetap di DOM & accessible segera).
- **Skip total (tanpa overlay) bila:** `prefers-reduced-motion`, `saveData`, `data-quality="low"`, atau `sessionStorage` sudah menandai sesi; juga hilang seketika saat klik/keydown pertama. Bila JS gagal, overlay tidak ada.
- **Koordinasi §35 §2c:** bila `#boot` ditampilkan pada cold load, opening adalah kelanjutan exit `#boot` (bukan dua overlay berurutan; total boot + opening first-visit ≤ 2.2 dtk); bila `#boot` tidak tampil (ready <180ms), opening berdiri sendiri ≤1.3 dtk. Jika `#boot` exit sudah memuat wordmark/tagline, opening tidak mengulang wordmark dua kali — cukup menyambung dari frame exit.
- Gate: load pertama `/` (context bersih) → overlay ada (atau sudah menyatu dengan exit `#boot`), setelah ≤2.2 dtk (termasuk boot) terhapus dari DOM & hero terlihat; reload di sesi sama → overlay tidak muncul; konteks reduced-motion → tidak muncul; screenshot `d1440-brand-open.jpg` ditangkap deterministik (mis. `?boot=hold&opening=hold` atau timestamp ~350 ms); h1 terlihat setelah selesai; 0 error.

### 9. Gate `g30-brand` (p375 & d1440; regresi ringan 7 vp) + Smoke + Screenshot
- **Smoke (`test/smoke.mjs`, fungsi murni):** `editionOf/serialOf` (rentang 1..edition, format `No. 0NN / 050`, deterministik untuk input sama, beda varian boleh beda serial); `certificateFields(model, variant, date)` lengkap; `shareCardFilename(model, variant)` slug aman; `matchShortcut(eventLike, ctx)` → aksi/none (abaikan editable/modifier/modal); `countWords(text)` untuk artikel Journal 500–800; `journal` slug valid (`mechanical-time`, `caseback`, `care`) dan lainnya → null; `print kit` file list ada.
- **Gate 30 (`g30-brand`):**
  - **Edisi/sertifikat:** Dossier menampilkan `Edition of 50` + `No. 0NN / 050` untuk item tray, `[data-certificate]` ada dengan field lengkap, `Print certificate` memicu print (dicek via `beforeprint`/print CSS: di media print, tabel dossier & chrome `display:none`, sertifikat terlihat); Studio menampilkan edisi/serial; `/reserve` brief memuat edisi/serial; `__meridianStats().edition` terisi.
  - **Share card:** klik `[data-save-card]` → download PNG 1080×1350, bytes > 40 KB, `shareCard` debug `{w:1080,h:1350}` + lit pixels, funnel `share_card_save >= 1`; 0 error/external.
  - **Lume room:** toggle on/off di Studio (dan link/trigger di bab depth-3) → `html.lume-room` berubah, bg luminance < 0.02, `aria-pressed` benar, Esc menutup & fokus kembali, teks tersisa kontras ≥4.5 (evaluate), reduced-motion tanpa animasi; screenshot `d1440-brand-lume-room.jpg`, `p375-brand-lume-room.jpg`.
  - **Brand kit:** `<link rel="icon">` lokal resolve 200, tidak ada URL eksternal di head; file `brand/*.html` ada dan screenshot print `d1440-brand-box.jpg`, `d1440-brand-certificate.jpg`, `d1440-brand-care-booklet.jpg` ada; artifact `brand-kit` terunggah.
  - **Journal:** `/journal` + 3 slug render, masing-masing 1 `h1` terlihat, word count 500–800, meta title/desc unik, link footer/index ada, CTA ke `/reserve` & `/studio` bekerja, 0 overflow, 0 console error, 0 external; screenshot `d1440-brand-journal.jpg`, `d1440-brand-journal-article.jpg`, `p375-brand-journal.jpg`.
  - **Quick-nav:** `3` di Showcase → Orbit; `?` buka dialog & Esc tutup (fokus kembali ke pemicu); tombol footer `Shortcuts` buka; di `/reserve` input email menerima `3` & `?` tanpa navigasi; rail `01 / 05` berubah; screenshot `d1440-brand-shortcuts.jpg`.
  - **Trust copy & opening:** blok `What happens next` 3 langkah + privasi di `/reserve`; opening tampil sekali, hilang ≤1.6 dtk, tidak muncul saat reload/reduced/saveData/low; screenshot `d1440-brand-open.jpg`.
  - **Regresi & budget:** semua gate g1–g29 hijau; JS gzip tetap di bawah ambang g16 (kenaikan Journal ≤10 KB); tidak ada aset eksternal; `window.__meridianStats()` tetap read-only.
- **Jangan longgarkan gate lama:** `analyze.py` hanya menambah blok g30 (dan penyesuaian aditif g29 untuk trust copy); assertion g1–g29 tidak diubah.

### 10. Urutan Kerja & Laporan
1. `edition.js` + serial/certificate Dossier + studio panel + reserve brief + tekstur caseback (koordinasi dengan §31b).
2. Share card Studio + debug/funnel.
3. Lume room (Showcase depth-3/veil-3 + Studio).
4. Brand kit (`public/brand` ikon + `brand/` print kit + `brand:kit` + artifact).
5. Journal (3 esai + rute + footer/index/for-brands link).
6. Quick-nav/shortcuts + rail progress; trust copy Reserve; opening first-visit.
7. Probe `g30-brand` + screenshot + smoke; `npm run build && node test/smoke.mjs`; CI hijau; artifact `audit-v4` + `brand-kit`.
8. **Lapor ke Director:** URL preview baru, commit, run CI, artifact, ringkasan angka g30 (serial/edition, share card bytes, kontras lume room, word count Journal, hasil shortcut, opening timing), daftar screenshot + PDF brand kit, catatan deviasi; update `PROGRESS.md`. Jangan sentuh `HERMES_TASK.md`.

### 11. Langkah Terakhir (Wajib)
1. `npm run build && node test/smoke.mjs` hijau; cek `curl -sI http://127.0.0.1:4173/ | head -1` → 200, plus `/journal`, `/journal/caseback`, `/reserve`, `/for-brands`, `/studio` → 200; `npm run brand:kit` menghasilkan `brand/out/*.pdf` (atau screenshot).
2. Restart preview lokal `:4173`; `cloudflared tunnel --url http://localhost:4173 > /data/data/com.termux/files/usr/tmp/opencode/cf-tunnel.log 2>&1 &`, tunggu URL `https://*.trycloudflare.com` baru dan laporkan (jangan pakai URL lama).
3. Self-check Playwright MCP di URL trycloudflare (fallback lokal/CI artifact bila 401): `/` (opening sekali, reload tidak muncul), `/studio` (Save card terunduh + Lume room), `/journal/caseback` (artikel terbaca, word count), `/reserve` (trust copy + serial), shortcut `3` & `?`; `browser_console_messages` 0 error; `browser_evaluate` overflow 0 & external 0; `browser_close`.
4. Update `PROGRESS.md` + lapor Director: URL preview, commit, run CI, artifact audit + `brand-kit`, ringkasan g30, screenshot.

### 12. Design System Guardrails — Button, Surface & Background *(amandemen Director, 2026-12-29)*

**Keputusan: tidak ada rombakan visual.** Sistem "Modernist Gallery / Maison Archive" (field rata, hairline 1px, radius 0, serif display + mono, aksen brass) dipertahankan. **Dilarang menambah gradient dekoratif, glassmorphism, box-shadow tebal, atau card rounded.** Dikerjakan Hermes saat §35 (base tombol) dan wajib dipakai semua rute/komponen baru §38 & §39; dirangkum di `brand/brand-book.md` (§39.4).

1. **Token tombol tunggal** di `src/styles/base.css` (satu sumber): `--btn-h: 44px`; `--btn-h-lg: 48px` (hanya CTA utama); `--btn-px: 16px`; `--btn-radius: 0`; `--btn-font: var(--font-mono)`; font-size `0.68rem`; letter-spacing `0.1em`; uppercase. Base `.btn` = inline-flex, align center, gap 8px, border 1px solid transparent, min-height `var(--btn-h)`, padding `0 var(--btn-px)`, radius `var(--btn-radius)`, transisi state mengikuti §2d.
2. **Tiga varian + state konsisten:**
   - **Primary** (solid): `background: var(--accent); border-color: var(--accent); color: var(--accent-on)`; hover `background: var(--fg); border-color: var(--fg); color: var(--field)`; active `translateY(1px)` / `scale(.985)`.
   - **Secondary** (outline): transparent, `border-color: var(--line)` (`var(--accent)` untuk CTA finale), `color: var(--fg)`; hover `border-color: var(--fg)` + `color: var(--accent-text)`.
   - **Tertiary** (teks): transparent tanpa border, underline animated `scaleX` (pseudo-element), min-height 44px; hover `color: var(--accent-text)`.
   - **Disabled:** opacity `0.45`, `cursor: not-allowed`, tanpa transform.
   - **Wajib (bug kontras):** semua tombol solid memakai `color: var(--accent-on)` — **bukan** `var(--field)`/`var(--paper)`. `.finale-btn--solid` saat ini `color: var(--field)` di atas brass `#A67C3B` ≈ 3.2:1 (gagal 4.5 untuk teks 10.5px). Hover boleh `fg`/`field`. Gate: kontras teks tombol solid ≥4.5 di kelima tema (`origin`, `depth`, `orbit`, `split`, `veil`) + tema rute.
3. **Migrasi tanpa memecah selector gate:** `.btn-primary`, `.finale-btn`/`.finale-btn--solid`, `.tray-btn`, `.index-btn`, `.index-close`, `.studio-copy`, `.studio-tab`, `.studio-opt`, `.compare-pick`, `.studio-reset`, `.back-top`, `.arrow-link`, dan semua tombol §38/§39 mewarisi base + varian; **nama kelas lama tetap ada** (boleh alias CSS) agar `data-*`/selector gate lama tidak patah. Radius `0` untuk semua kontrol persegi (hapus campuran 2px di `.studio-copy`/`.studio-tab`); bulat hanya untuk swatch/dot (`border-radius: 50%`) dan rail pill mobile (`999px`).
4. **Hairline & surface:** kartu/daftar/panel memakai hairline `1px solid var(--line)` (border-top/bottom untuk list; border penuh untuk panel seperti `.studio-card`), **tanpa radius, tanpa box-shadow**. Modal tetap `--paper`. Halaman baru (`/reserve`, `/for-brands`, `/journal`, brand pages) wajib mengikuti pola yang sama — dilarang membuat card dengan shadow/rounded/gradient.
5. **Latar (background):** field rata dari tema + `.grain` existing (3.5%) adalah satu-satunya layer latar; **jangan** menambah gradient dekoratif, mesh, glow, atau glass. Ritme halaman editorial panjang (Maison, Journal, For-brands, Reserve) dicapai lewat tipografi & hairline: kicker/nomor bab, ghost numeral, rule antar-bagian, ruang kosong. Pengecualian yang sudah ada dan tetap boleh: scrim modal, gradient caption di atas media film §36/§36b (syarat kontras), dan wipe transisi.
6. **Gate & smoke (aditif):** `g25-motion`/`g30-brand` memeriksa: (a) teks tombol solid kontras ≥4.5 di 5 tema; (b) tidak ada `border-radius` ≠ 0px pada kontrol persegi (kecuali swatch/dot/rail pill); (c) tidak ada `box-shadow` pada card/list (kecuali ring fokus & dot); (d) semua tombol ≥44px; (e) `getComputedStyle` tombol primary di semua rute memakai `--accent-on` (bukan `--field`). Smoke: ekspor `BUTTON_TOKENS = { h: 44, hLg: 48, px: 16, radius: 0 }`, `buttonVariantClasses` → `primary|secondary|tertiary`, `isLegacyButtonClass(name)` → true untuk semua kelas lama; fixture `color: var(--field)` pada solid harus terdeteksi gagal. Screenshot lama yang memuat tombol (finale, studio, tray, index, acquire) diambil ulang setelah migrasi; tidak ada screenshot baru wajib.


---

## §28b Verdict Director (ronde 2) — BELUM LULUS (P0: leader Coda saling silang menembus jam, garis nyasar di beat 3)

**Basis audit:** commit `98a8371`, CI run `52122205744` (success), artifact `audit-v4` id `17981681511` (diunduh ulang): `points 345, overlapMax 0.05, minContrast 5.2, consoleErrors 0, external 0, violations []`; g1–g12 + P3 hijau.

**Yang sudah bagus (pertahankan):**
- Atelier at-02/03/04: label di margin bebas, leader elbow panjang (264–415px) mengarah ke part (`d1440-at-02/03/04-full.jpg`, `p375-at-04-full.jpg`) — rapi.
- Showcase origin-3: label pindah ke atas di luar movement, leader diagonal 356px, gapCopy 42px; mobile wrap 2 baris rapi (`d1440/p375-origin-3-full.jpg`). 4 model lain gapCopy ≥26px, leader 377–408px.
- Coda mobile (`p375-coda-0-full.jpg`): 2 label di bawah jam, di luar siluet, leader pendek vertikal ke part — bagus.
- Gate 12 tambahan berfungsi (elementFromPoint, jumlah, gapCopy, segmen); tidak ada callout bocor di beat 1/bottom/top/finale/back/studio/atelier.

**P0-a — Coda beat 0 desktop: semua leader saling silang & menembus jam (`d1440-coda-0-full.jpg`).**
Label ditempatkan di sisi yang berlawanan dengan anchor-nya: label kiri `CASE` (anchor di case band kanan, x≈955) & `CAL` (anchor gear kanan, x≈1016); label kanan `SAPPHIRE CRYSTAL` (anchor crystal ring kiri, x≈888) & `DIAL` (anchor dial kiri, x≈810). Akibatnya keempat garis melintang seluruh jam, saling bertumpuk/nyaris kollinear (`CASE` dan `DIAL` di y≈406/409 tampak seperti satu garis panjang menembus dial & case), dan panjang leader 281–427px. Perbaiki: **tentukan sisi label dari posisi anchor relatif pusat siluet** (anchor di kiri → label kiri, kanan → label kanan; hasil wajar: `DIAL` + `SAPPHIRE CRYSTAL` di kiri, `CASE` + `CAL` di kanan), leader jadi pendek (target ≤ ~200px desktop), tidak ada path yang menembus interior siluet jam (kecuali segmen pendek dari dot ke tepi part terdekat), dan **tidak ada dua leader yang berpotongan/bertumpuk**. Mobile biarkan pola sekarang (label di luar, leader pendek).
- Tambahan gate 12: (1) sisi label harus sama dengan sisi anchor relatif pusat siluet; (2) total panjang leader per callout ≤ 220px (desktop) / ≤ 140px (mobile); (3) tidak ada dua leader yang berpotongan (segment intersect test di data gate); (4) path leader tidak boleh memotong interior siluet jam.

**P0-b — Coda beat 3: garis leader nyasar tanpa label (`d1440-coda-3-full.jpg`).**
Terlihat dua garis horizontal panjang melintasi pergelangan/jam (y≈408 & y≈478) tanpa label — garis leader beat 0 yang masih dalam transisi fade-out saat screenshot diambil; di l1280/d1920/t768/p375 tidak tertangkap hanya karena timing. Ini akan terlihat nyata saat user scroll cepat dari beat 0 ke beat 1+. Perbaiki: saat callout nonaktif (pindah beat / keluar Coda / route lain), **sembunyikan garis leader secara instan** (jangan andalkan transition opacity; set `visibility:hidden`/`display:none` pada `.callout-line` yang nonaktif di tick yang sama, atau durasi fade-out 0) sehingga tidak pernah ada garis tanpa label. Tambahan gate 12: setelah beat 0 ditinggalkan (sampel di beat 3 / CTA), semua `.callout-line` harus `visibility:hidden`/`display:none` (bukan hanya `opacity===0`), dan screenshot `-full.jpg` Coda beat 3 diambil setelah memastikan lines hidden.

**Non-blocking:** pemilihan 2 label mobile (DIAL + CASE) berbeda dari contoh prioritas di spec (CASE + CAL) — boleh, tidak perlu diubah.

**Status:** §28b **BELUM LULUS** — perbaiki P0-a & P0-b + assertion gate 12, push, CI hijau 7 vp, lapor run/artifact/URL preview. §29 menunggu setelah ini lulus.

---

## Catatan Lintas-Batch untuk §29–§36 (Callout Layer, Siluet 3D, Z-index)

> **Berlaku untuk semua batch setelah §28b.** Baca sebelum mengerjakan §29, §30, §32, §33, §34, §35, §36. Jangan mengubah `HERMES_TASK.md`.

1. **Callout = satu sistem (`src/ui/callouts.js`).** Semua callout baru di §32 (exploded caseback `origin-3`, inspection camera per bab) dan §34 (micro-callout Coda beat 3) wajib memakai controller §28b — jangan buat label/leader manual. Konsekuensi yang harus dipatuhi:
   - Sisi label otomatis dari posisi anchor relatif pusat siluet (tidak boleh terbalik / leader melintang objek).
   - Leader elbow nyata, panjang ≤ 220px desktop / ≤ 140px mobile, tidak ada dua leader berpotongan, path tidak memotong interior siluet part.
   - Nonaktif = `visibility:hidden`/`display:none` instan di tick yang sama (bukan fade opacity) — tidak boleh ada garis/label nyasar di beat/bab/route lain, termasuk setelah scroll cepat.
   - Label di luar siluet objek dan berjarak clearance dari copy/HUD/rail/CTA; maks 1 callout per bab Showcase, maks 4/2 di Coda beat 0, maks 1 di Coda beat 3.
   - Gate 12 tetap berlaku untuk semua callout baru; jangan melonggarkan assertion-nya.

2. **Mesh latar wajib `userData.bg = true`.** Setiap mesh besar non-subjek yang ditambahkan di §30/§32/§34 (sky dome, moon backdrop, backdrop plane, dust/particle volume, field floor besar) harus ditandai `userData.bg = true` agar tidak masuk sampling siluet callout. Siluet = gabungan part subjek saja. Saat geometri detail §30 atau exploded §32 mengubah siluet/anchor, setel ulang anchor & prioritas label; gate 12 harus tetap hijau tanpa dilonggarkan.

3. **Z-index overlay.** Callout layer berada di `z-index: 6`. Overlay/modal baru — Loupe §29, Compare panel §31, Save card/dossier & dialog §33, inspection overlay §32, tray drawer — harus berada **di atas** callout (`z-index` lebih tinggi) dan memanggil `setActive(false)`/menyembunyikan callout view saat terbuka; saat ditutup, callout kembali hanya jika view & beat/bab masih aktif. Tidak boleh ada label menempel di atas loupe/dialog/compare.

4. **Route & overlay hygiene.** Saat pindah rute, membuka overlay, atau `document.hidden`, semua callout nonaktif (lines hidden instan) dan observer/rAF view dihentikan. Saat `prefers-reduced-motion`, callout static di bab/beat masing-masing tanpa animasi draw.

5. **Audit & screenshot.** Gate 12 menambah wait/settle di shard `p375`/`d1440`; gate 26 (§36) menambah wait preload frame. Jaga total waktu shard `d1440` tetap < 15 menit (timeout shard). Screenshot `-full.jpg` yang memuat callout harus diambil setelah callout settle & line nonaktif hidden. Perubahan full-page home karena §32/§36 bukan regresi.

6. **Tidak berubah:** copy, harga, rute, tray, deep link, workflow §28c (`audit-v4`, matrix 7 vp), budget mesh/triangle §30, dan gate g1–g12 + P3.

---

## §28b Verdict Director (ronde 3) — BELUM LULUS (P0: dot leader tidak menempel ke part yang benar; label CAL hilang + dot yatim di l1280/d1920)

**Basis audit:** commit `8bc0cd7`, CI run `52146291050` (success), artifact `audit-v4` id `17991243919` (diunduh ulang): `points 345, overlapMax 0.05, minContrast 4.85, consoleErrors 0, external 0, violations []`; g1–g12 + P3 hijau.

**Yang sudah beres (pertahankan):**
- Sisi label Coda desktop sudah benar (d1440: kiri `SAPPHIRE CRYSTAL` + `DIAL`, kanan `CASE` + `CAL`), tidak ada leader saling silang, panjang 71–170px.
- Leader nonaktif kini hidden instan: `d1440-coda-3-full.jpg` bersih tanpa garis sisa (P0-b ronde 2 selesai).
- `p375-coda-0-full.jpg` dan `t768-coda-0-full.jpg`: 2 label di luar jam, leader pendek tepat ke part (dial & case).
- Atelier at-02/03/04 & Showcase origin-3 + 4 model lain tidak berubah, tetap bagus.

**P0-a — Dot leader melayang / menempel ke part yang salah (d1440, l1280, d1920):**
Pemilihan dot "tepi part" + skor depth membuat ujung leader tidak lagi berada di part yang dinamai:
- `d1440-coda-0-full.jpg`: dot `SAPPHIRE CRYSTAL` (801,340) melayang ~55px di kiri ring crystal; dot `DIAL` (744,407) melayang di dekat jarum ~48px kiri dial; dot `CASE` (1068,409) menempel di ring paling kanan (caseback/bezel), bukan case band tengah; dot `CAL` (1121,480) menempel di ring kanan, bukan gear/movement (gear di ~985,470).
- `l1280-coda-0-full.jpg`: sama — dot SAPPHIRE & DIAL melayang di ruang kosong, dot CASE di ring kanan.
- `d1920-coda-0-full.jpg`: sama, plus dot `CAL` yatim di (1473,570) tanpa label/garis.
Perbaiki: **dot = proyeksi anchor asli pada part yang dinamai** (anchor di `calloutAnchors()` sudah benar di ronde sebelumnya: crystal ≈(888,385), dial ≈(810,408), case ≈(955,409), gear ≈(1016,476) pada d1440 — jangan digeser ke bbox edge part lain). Label tetap di sisi anchor (auto-side), leader elbow dari dot → keluar part → tepi label. Leader boleh melewati part exploded tetangga (memang harus menyeberang ring), jadi longgarkan aturan "tidak memotong setengah siluet berlawanan" menjadi: **tidak memotong seluruh interior jam** (boleh menyeberang maksimal 1 part tetangga / ≤ ~120px di dalam siluet). Naikkan batas panjang leader desktop menjadi **≤ 340px** (CASE dari dot 955 ke label kanan 1239 = ~285px, wajar), mobile tetap ≤ 140px. Tetap: tidak ada dua leader berpotongan, label di luar siluet, clearance copy/HUD.

**P0-b — l1280 & d1920: jumlah label Coda beat 0 tidak 4; ada dot yatim:**
- `l1280-coda-0-full.jpg` hanya 3 label (CAL tidak muncul), `d1920-coda-0-full.jpg` hanya 3 label (CAL tidak muncul) + dot yatim di (1473,570). Gate 12 hanya menguji p375 & d1440 sehingga lolos. Perbaiki: di semua viewport desktop ≥1024px (l1024, l1280, d1440, d1920) Coda beat 0 wajib 4 label terlihat; dot hanya digambar bila line/label aktif (tidak boleh ada dot yatim); tentukan breakpoint jelas (<1024px → 2 label mobile/tablet seperti t768/p375; ≥1024px → 4 label).

**Perkuat gate 12 (tambahan, jangan longgarkan yang lama):**
- Jalankan cek Coda beat 0 (DOM ringan) juga di **l1280 dan d1920** (atau minimal d1920 + l1280): jumlah label terlihat === 4, tidak ada dot yatim, semua label inside viewport, tidak overlap siluet.
- Assertion **dot di part**: setiap dot callout harus berada di dalam screen-bbox part yang dinamai (gunakan `part` box / anchor debug dari `calloutAnchors`; toleransi ±8px). `SAPPHIRE` → crystal, `DIAL` → dial, `CASE` → case band, `CAL` → movement/gear.
- Assertion leader tidak memotong seluruh interior siluet (boleh ≤120px di dalam / maks 1 part tetangga) dan panjang ≤340px desktop / ≤140px mobile; tidak ada leader berpotongan.
- Screenshot `d1440/l1280/d1920-coda-0-full.jpg` harus menunjukkan 4 label dengan dot di part masing-masing.

**Status:** §28b **BELUM LULUS (ronde 3)** — perbaiki P0-a & P0-b + gate, push, CI hijau 7 vp, lapor run/artifact/URL preview. §29 menunggu setelah ini lulus.

---

## §28b Verdict Director (ronde 4) — LULUS

**Basis audit:** commit `ec25569` (HEAD, live preview `https://creative-expanding-naturally-carlo.trycloudflare.com` → 200, aset `index-ClIo2-Wu.js` = `dist/` lokal), CI run `52167242590` (success, head `ec25569`), artifact `audit-v4` run `52167242590` diunduh ulang: `points 352, overlapMax 0.05, minContrast 5.2, consoleErrors 0, external 0, violations []`; g1–g12 + P3 hijau 7 vp. (Playwright MCP Browserless Cloud membalas 401 — kuota free plan habis — jadi audit berbasis artifact CI + review kode/gate + screenshot, sama seperti ronde 2–3.)

**P0-a — dot di anchor part (SELESAI):**
Diverifikasi dari `coda0-probe` + crop 4× di keempat desktop (`d1440`, `l1280`, `d1920`, `l1024`): tiap leader kini mulai tepat di titik proyeksi `calloutAnchors()` part-nya sendiri — dial di muka dial, crystal di bidang crystal (over dial), case di ring case, cal di anchor movement (l1024: tepat di roda gigi yang terlihat; d1440/l1280/d1920: di rim kanan dial, titik anchor movement di belakang dial pada pose exploded). Tidak ada lagi dot melayang 48–55px di ruang kosong. Leader keluar ke arah luar part, panjang ≤ 330px desktop (d1440 maks 295, l1280 316, d1920 330, l1024 222; batas 340) dan ≤ 133px mobile (batas 140). Lintasan di dalam box part tetangga hanya 9–52px (start di dot yang memang berada di box tetangga pada tumpukan exploded) — tidak ada yang memotong interior jam.

**P0-b — 4 label di semua desktop (SELESAI):**
`coda0-probe` di 7 vp: `d1440/l1280/l1024/d1920 = 4 label aktif + 4 line aktif`, `p375/p412/t768 = 2 label (case+dial)`; breakpoint `<1024px → 2`, `≥1024px → 4` eksplisit. Tidak ada dot/leader yatim (`check_no_orphan_dots` lolos; semua line nonaktif `visibility:hidden`). `d1440/l1280/d1920/l1024-coda-0-full.jpg` menunjukkan 4 label, semua di luar siluet & viewport, tanpa dua leader berpotongan (`d1440`: kedua leader kiri paralel; `l1280`: label kiri wrap 2 baris 137px; `d1920`: DIAL/SAPPHIRE kiri, CASE/CAL kanan). `coda-3-full.jpg` bersih tanpa sisa leader.

**Gate 12 (diperkuat, lolos):** coda-beat0 probe jalan di 7 vp; assertion dot-in-part-box ±8px, side map, leader ≤340/140, ≤1 part tetangga ≤120px, outward, no-cross, no-orphan-dot, label di luar siluet + in-viewport semua hijau. Pengecualian neighbor-box yang memuat dot (commit `ec25569`) diterima — box part exploded saling tumpang tindih dan angka mentah lintasan tetap 9–52px.

**Regresi:** tidak ada — `origin-3`, 4 model Showcase lain, `at-02/03/04`, Studio, Atelier, tray, 404 tidak berubah; `violations []`.

**Status:** §28b **LULUS**. Lanjut ke **§29 Experience Pack — Live Horology, Watchmaker's Loupe & Deep Links** (spesifikasi di `HERMES_TASK.md` §29), lalu §30 → §30a → §31 → §32 → §33 → §34 → §35 → §36. Wajib ikuti "Catatan Lintas-Batch untuk §29–§36" (callout satu sistem, `userData.bg`, z-index overlay, route/overlay hygiene, audit/screenshot, tidak melonggarkan gate).

---

## Verdict Director — §29 Experience Pack + §30 Detail Pass + §30a Dimension Model (ronde 1) — BELUM LULUS

**Basis audit:** HEAD `0ef12fe`, CI run `52253438929` (success 11/11), artifact `audit-v4` id `18034246020`: `points 360, overlapMax 0.05%, minContrast 5.26, consoleErrors 0, external 0, violations []`; g1–g16 + P3 hijau 7 vp. Gate teknis yang lolos: `g13` live time tick + Split Start/Stop/freeze/Reset + kontrol 44px; `g14` loupe on/off/drag/Arrow/Esc + transition 0s; `g15` deep link `?model=orbit&case=rose&dial=green&strap=cognac` restore/reload/copy link; `g16` 5 model 107–126 mesh, 39.150–43.612 tris, 16–19 tekstur, JS main gzip 137 kB; `dims ok` 5 model. **Catatan: `p1.lit > 500` di g14 tidak membuktikan isi lensa (lihat P0-2).**

**Yang sudah beres (pertahankan):**
- Detail §30 terbaca nyata di macro: guilloché/clous dial, applied indices + lume, faceted hands, domed crystal, crown teeth, strap stitching, perlage + column wheel + ruby jewels di Split `split-3`, billet brushing + engraving `316L` di `at-02`. Model Origin/Depth/Split/Veil di Studio terlihat jauh lebih meyakinkan (p375-craft-origin juga bagus).
- `DIMS` single source + `blueprintSVG` (`src/ui/blueprint.js`) ada dan dipasang di Atelier ch01 (`[data-blueprint="origin"]`).
- Coda beat 0 sampel `0.14` (`d1440-coda-0-full.jpg`) 4 label rapi; `d1440-coda-3-full.jpg` bersih; model Live/Split/deep-link berfungsi.

**P0-1 — HUD Studio menimpa kicker di desktop (semua shot 1440).**
`.studio-hud` (`.studio-live`: `LOCAL TIME · 10:09:37 · 6 BEATS/S`) duduk di kiri-atas `.studio-viewer` (fixed, `top:14px; left:var(--pad-x)`), persis di atas `.hero .kicker` (`THE STUDIO — 360° · MATERIALS · SPECS`) → teks tumpang-tindih tidak terbaca di `d1440-studio-loupe-full.jpg`, `d1440-studio-split-full.jpg`, dan semua `d1440-craft-*.jpg`. Di p375 bersih (HUD di posisi lain). Perbaiki: pindahkan live readout ke area bebas (mis. sejajar tombol Loupe di kanan-atas viewer, atau kiri-bawah di atas hint), tidak boleh intersect `.hero` (kicker/title/sub), `.studio-side`, atau kontrol chrono. Tambah assertion gate 13: bbox `.studio-live` dan `.hero--studio` tidak beririsan (dan tidak overlap `.studio-side`), di d1440 & p375.

**P0-2 — Watchmaker's Loupe hitam total (fitur inti tidak berfungsi visual).**
`d1440-studio-loupe-full.jpg` & `p375-studio-loupe-full.jpg`: lensa bulat solid `#0b0a08` hanya berisi badge `CASE` dan tag `2.5×`; tidak ada jam ter-magnify sama sekali. Penyebab paling mungkin: `loupe.js draw()` men-`drawImage` kanvas WebGL yang transparan (tanpa latar field) di atas fill gelap, posisi default lensa di titik yang bukan jam, dan/atau buffer sudah ter-clear sebelum terbaca. Perbaiki:
- Lensa wajib menampilkan area jam ter-magnify 2.5× dengan latar field/warna halaman (bukan hitam), default center di atas dial/part (mis. proyeksi pusat watch), ikut pointer/drag/Arrow, dan tetap update saat watch berputar.
- Perkuat gate `g14`: selain rect/pressed/pix-diff, assert lensa berisi konten jam (mis. ≥15% piksel berbeda dari field/fill dan bukan satu warna dominan >75%, variance/entropy minimal; atau bandingkan crop screenshot lensa dengan 2.5× area sumber). Screenshot `d1440-studio-loupe-full.jpg` & `p375-studio-loupe-full.jpg` harus jelas menunjukkan detail jam di dalam lensa.

**P0-3 — Studio Orbit: teks gelap di atas latar malam (kontras gagal).**
`d1440-craft-orbit.jpg`: dome/starfield Orbit mengisi seluruh viewport (bukan hanya stage) sehingga background halaman navy, sementara heading `Make it yours.`, body copy, dan hint `DRAG TO TURN` tetap `#12110E` → kontras ±1.2:1, tidak terbaca. Perbaiki: saat model Orbit aktif di Studio terapkan `THEMES.orbit` ke CSS vars root (`--field:#0A0D1C`, `--fg:#ECEAE2`, `--fg-dim`, `--accent`) dan body/canvas bg, kembalikan tema studio untuk model lain; atau batasi star dome ke area stage saja. Pastikan semua kontrol (tab, panel opsi, CTA, Loupe, chrono, tabs, tanda `aria-pressed`) tetap ≥4.5:1. Tambah gate kontras Studio per model (minimal Orbit) dan screenshot `craft-orbit` harus terbaca.

**P0-4 — Callout Coda hilang saat sway (scroll ~0.16).**
`d1440-craft-coda.jpg` (diambil di progress Coda ≈0.16, beat 0 masih aktif) hanya menampilkan **1 label** (`CASE · 316L STEEL`); `DIAL`, `CAL`, `SAPPHIRE CRYSTAL` hilang, padahal jam sudah berotasi/sway dari pose beat-0 0.14. Label di-hide oleh occlusion-hysteresis / `no-slot` saat anchor bergeser. Perbaiki: di sepanjang beat 0 Coda (semua fase sway) 4 label desktop harus tetap muncul dan mengikuti anchor (update slot, jangan hide karena occlusion di pose exploded); gate 12 harus memeriksa minimal 3 sampel progress di beat 0 (mis. 0.14, 0.15, 0.16 atau ±sway) dan mewajibkan 4 label + 4 line aktif di semua sampel desktop. Screenshot `d1440-craft-coda.jpg` harus menunjukkan 4 label.

**P1 (non-blocking, mohon sekalian):**
- Blueprint §30a belum ada bukti visual di artefak (tidak ada `d1440-at-01-full.jpg`); tambahkan screenshot full Atelier ch01 yang memperlihatkan gambar blueprint + teksnya.
- Ukuran `d1440-craft-*.jpg` 2044×1656 (tidak sama dengan viewport 1440×900); samakan clip/skala atau dokumentasikan.

**Status:** §29 + §30 + §30a **BELUM LULUS (ronde 1)** — perbaiki P0-1..P0-4 + gate (g12, g13, g14, kontras Studio), push, CI hijau 7 vp, lapor run/artifact/URL preview. §31 menunggu setelah ini lulus.

---

## Verdict Director — §29 Experience Pack + §30 Detail Pass + §30a Dimension Model (ronde 2) — LULUS

**Basis audit:** HEAD `cecd6fc`, CI run `52293950361` (success 13/13: prepare, audit ×7 vp, audit-b d1440/p375, audit-new d1440/p375, merge), artifact `audit-v4` id `18050975423` diunduh ulang & diverifikasi: `points 367, overlapMax 0.05, minContrast 5.05, consoleErrors 0, external 0, violations []`. (Playwright MCP Browserless Cloud tetap 401 — audit berbasis artifact CI + review kode/gate + verifikasi visual screenshot, sama seperti ronde sebelumnya.)

**P0-1 — HUD Studio vs kicker (SELESAI):**
`d1440-studio-loupe-full.jpg`: kicker `THE STUDIO — 360° · MATERIALS · SPECS` bersih tanpa tumpang-tindih; live readout pindah ke klaster kanan-atas sejajar tombol Loupe. g13 bbox: d1440 live {l 619.2, r 855.2} vs kicker {l 57.6, r 325.6} → overlap 0; p375 live (t 269.3–282.7) vs kicker (t 70–85.9) → overlap 0; `sw==cw` semua vp.

**P0-2 — Loupe (SELESAI):**
`d1440-studio-loupe-full.jpg`: lensa menampilkan strap + dial ter-magnify 2.5× dengan latar field krem (bukan hitam), chip `STRAP`, pill `2.5×`. `p375-studio-loupe-full.jpg`: lensa menampilkan dial ter-magnify, chip `DIAL`. g14: d1440 `part STRAP` pix1 {dom 0.084, edge 0.060}; p375 `part DIAL` {dom 0.419, edge 0.024}; drag, Arrow, Esc, reduced semuanya lolos. (Catatan non-blocking: `pix2` d1440 dom 0.941 diambil setelah lensa di-drag ke area kosong — bukan kondisi default; screenshot default sudah membuktikan konten.)

**P0-3 — Orbit kontras (SELESAI):**
`d1440-craft-orbit.jpg`: halaman Orbit pakai tema malam — kicker emas, heading/body/hint krem di navy, kontras terbaca jelas; star dome jadi latar yang disengaja. g13 probe tema: bodyBg rgb(10,13,28), bgLum 0.004, kontras title 16.03 / kicker 12.26 / sub 6.91 / live 6.91 / tool 16.03 / opt 16.03 / price 16.03 (semua ≥4.5). Model lain tetap tema terang (corner craft-origin/depth/split/veil = rgb 237,233,224) — `applyStudioAccent` hanya menukar tema untuk Orbit. Kontrol (tab, panel, CTA, Loupe) tetap kontras.

**P0-4 — Callout Coda beat 0 (SELESAI):**
`d1440-craft-coda.jpg` (2880×1800) menunjukkan 4 callout lengkap: SAPPHIRE CRYSTAL, DIAL · GRAND FEU ENAMEL, CASE · 316L STEEL, CAL. M-01 · 21 JEWELS — leader line elbow, label di luar siluet, tidak overlap. g12 `coda-beat0-samples` 4 progress (0.10/0.14/0.16/0.19): 4 label di semua desktop (d1440/d1920/l1280/l1024) dan 2 label di mobile (p375/p412/t768), semua sampel. Penyebab lama (lompatan dingin 0→0.16 sebelum beat aktif) diperbaiki dengan warm jump.

**P1 (SELESAI):**
- Blueprint §30a terbukti visual: `d1440-at-01-full.jpg` menampilkan gambar teknik 42.0 mm / 12.5 thin + sketsa berdimensi (Ø42.0, 12.5, 10.4, 22.0 lug) di Atelier ch01 "It begins as a line."; shot `{vp}-at-01-full.jpg` ada di 7 vp.
- Shot craft-coda/craft-at02 kini 2880×1800 (= 2× window 1440×900). Sisa `d1440-craft-{origin,depth,orbit,split,veil}.jpg` masih 2044×1656 — **non-blocking**, boleh diseragamkan di batch berikutnya.

**Regresi:** tidak ada — g1–g16 + P3 hijau 7 vp, `violations []`, 0 error/external/overflow, kontras min 5.05, font loaded. Sharding baru (gates 9–12 di job `audit-b`) membuat d1440 tidak timeout — diterima.

**Status:** §29 + §30 + §30a **LULUS (ronde 2)**. Lanjut ke **§31 Sellable & Launch Pack** (spesifikasi di `HERMES_TASK.md` §31), lalu §32 → §33 → §34 → §35 (sudah diamandemen subsection 2a "Transition Score") → §36. Wajib ikuti "Catatan Lintas-Batch untuk §29–§36".

**Re-audit ulang (Director, 2026-12-28):** verdict LULUS di atas **dikonfirmasi ulang** dari artifact yang sama (`audit-v4` id `18050975423`, run `52293950361`, head `cecd6fc`, 13/13 job): gate lengkap (d1440 17 / p375 18 / vp lain 2 probe coda), analyzer hanya menambah assertion (tidak ada yang dihapus/dilonggarkan), kode fix P0-1..P0-4 diverifikasi di commit `861c16f`, screenshot `p375-studio-full.jpg` & `d1440-at-01-full.jpg` bersih. Tidak ada perubahan.**Catatan:** §31 masih WIP di working tree (belum di-commit, belum ada run CI) — belum diaudit.

---

## Audit Director — §31 Sellable & Launch Pack (ronde 0) — BELUM SELESAI / BUILD GAGAL

**Basis audit (2026-12-29 01:xx):** `git fetch` → `origin/main` tetap `cecd6fc` (§30 ronde 2). Tidak ada commit baru, tidak ada branch/stash, CI run terakhir tetap `52293950361` (success, §30 ronde 2). Working tree hanya berisi WIP §31 belum di-commit (mtime 28 Des 23:16–23:24) — **tidak ada artifact baru untuk diaudit.**

**Build gagal (4 error, `vite build`):**
1. `src/config/dims.js:12` — `export const DIMS = {` terhapus (diff hanya menyisakan komentar) → `PARSE_ERROR Expected a semicolon…`.
2. `src/ui/compare.js:2–3` — baris `import { COMPARE_ROWS, specEntry } from '../config/specs.js';` dobel → `COMPARE_ROWS` & `specEntry` already declared.
3. `src/ui/studio.js:10` — `import { initDossier } from './dossier.js'` padahal `src/ui/dossier.js` tidak ada di repo.
4. `src/ui/studio.js:21` — `const fit = …;  const dossier = initDossier(…)` dua statement/ekspresi hasil edit terputus.

**Gap terhadap spec §31 (belum dikerjakan):**
- Pod A: Compare masih tabel inline di `/compare` (bukan dialog `role="dialog"` maks 3 model + `Open in Studio` + `Clear` + `Close` + focus trap); Fit guide masih input mm + "Check" (bukan slider 13–21 cm + readout `WRIST 17 CM · 42 MM CASE · BALANCED` + kategori/bar); Dossier hanya download `.txt` ("Download spec sheet"), belum dialog/print view `@media print` + `window.print()` + tombol `Print dossier` di tray.
- Pod B: `/maison` belum ada (`src/router.js` hanya menambah `/compare`), belum ada view Colophon, link footer, metadata (`og.jpg` 1200×630, og/twitter tags, canonical, JSON-LD Organization+ItemList 5 Product), `robots.txt`, `sitemap.xml`, `site.webmanifest`, `apple-touch-icon.png`.
- Pod C: `quality.js` hanya fungsi pemilih tier statis; belum ada `html[data-quality]` runtime + FPS hysteresis + pause/resume; belum ada shortcut `1–5`/`←→`/`?` dialog, `#sr-live`, `@media (prefers-contrast: more)`/`forced-colors`, uji zoom 720×450.
- Gate & bukti: belum ada `g17-sell`, `g18-story`, `g19-resilience` di `tools/audit/*`, belum ada shard CI baru, belum ada screenshot `compare-full`, `studio-fit-full`, `maison-full`, `dossier-print`, belum ada smoke `specs.js`.

**Status:** §31 **BELUM LULUS / belum dapat diaudit** (bukan ronde perbaikan — pekerjaan belum selesai). Hermes: pulihkan & selesaikan working tree sesuai spec §31 di atas, pastikan `npm run build && node test/smoke.mjs` hijau, lengkapi Pod A/B/C + gate g17–g19 + screenshot, commit terpisah per pod, push, CI hijau 7 vp `violations []`, lalu Langkah Terakhir (preview `:4173`, cloudflared tunnel, self-check Playwright MCP/fallback, `browser_close`, lapor URL + run + artifact + ringkasan, update `PROGRESS.md`). §32 tetap menunggu.

---

## Audit Keseluruhan Proyek (2026-12-29) — semua data validasi build CI + artifact asli, bukan WIP lokal

**Basis yang diverifikasi:** `origin/main = HEAD = cecd6fc` (28 Des 2026), CI run `52293950361` **13/13 success** (prepare, audit ×7 vp, audit-b d1440/p375, audit-new d1440/p375, merge), artifact `audit-v4` id `18050975423` (29.8 MB) **diunduh ulang & diverifikasi**: `points 367, overlapMax 0.05, minContrast 5.05, consoleErrors 0, external 0, violations []`. (Browserless Cloud Playwright MCP 401 kuota habis — audit berbasis artifact CI + review kode/gate + visual screenshot; protokol trycloudflare/tunnel siap untuk laporan Hermes.)

**Build + smoke di HEAD bersih (sandbox terpisah, working tree Hermes tidak disentuh):** `npm run build` ✓, `dist/` 1.34 MB / 22 file (404.html + index.html + 10 aset + fonts/favicon), `test/smoke.mjs` ✓ (meshes 106, tris 39.148, tex 9, portrait framing ok, callouts ok, horology ok, dims ok), `index-BddUtJNI.js` gzip **139 kB** (≤ baseline §30).

**Artifact 426 screenshot di 7 viewport (375×812, 412×915, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080):** coverage showcase 182 / atelier 98 / gate 45 / coda 35 / studio 7. minContrast per vp: d1440 14.0 / d1920 13.7 / l1024 14.09 / l1280 13.84 / p375 5.05 / p412 14.24 / t768 8.93 — semua ≥ 4.5:1. overlapMax per vp: d1440–l1280 0.0 / p375 0.05 / p412 0.0 / t768 0.03 — semua ≤ 0.5%. `has-gl` aktif tanpa `gl-lost` di WebGL shots; 0 URL eksternal saat runtime (hanya `w3.org/2000/svg` namespace di SVG); font self-hosted OFL ×5 dimuat (Archivo 2, BodoniModa 2, IBMPlexMono 2); dist hanya `http://` w3 namespace, tidak ada fetch/XHR/WS/audio/analytics.

**Rute & kontrol:** `/` Showcase, `/studio` (5 model: Origin/Depth/Orbit/Split/Veil; deep link `?model=...`), `/atelier` (7 bab), `/lost` fallback; title/meta/aria-current per rute; `dist/404.html` = shell. Studio gate g13 (tick 10:09:37→38 · 6 BEATS/S, Split Start/Stop/freeze/Reset, keyboard, kontrol 44 px), g14 (loupe on/off/drag/Arrow/Esc/reduced 0s + konten lensa dipastikan), g15 (deep link restore/reload/copy link 44 px tombol), g16 (5 model 107–126 mesh / 39.150–43.612 tris / 16–19 tekstur).

**Verdik per bagian (terbaru):**
- §1–§28c : **LULUS** (ronde 4 ci52167242590)
- §29+§30+§30a ronde 2 : **LULUS** (ci52293950361) — P0-1 HUD vs kicker, P0-2 loupe konten, P0-3 Orbit kontras, P0-4 Coda 4 label multi-sampel, P1 blueprint at-01 — semua diverifikasi dari artifact + kode fix commit `861c16f`.
- **§31 Sellable & Launch Pack : BELUM SELESAI / BUILD GAGAL** (audit ronde 0, belum ada commit/CI). Working tree rusak: `vite build` gagal 4 error (`dims.js` `DIMS` hilang, import `COMPARE_ROWS` dobel di `compare.js`, `studio.js` impor `./dossier.js` yang tidak ada, statement `fit/dossier` tergabung). Gap vs spec §31 belum dikerjakan: Compare dialog 3 model + Open in Studio + fokus trap, Fit slider 13–21 cm + readout/kategori, Print dossier dialog/@media print/`window.print()`, `/maison` + metadata launch (og.jpg 1200×630, JSON-LD 5 Product, robots/sitemap/webmanifest/apple-touch-icon), adaptive quality runtime + shortcuts 1–5/←→/? + `#sr-live` + contrast modes, gate g17–g19 + screenshot baru + smoke specs.
- §32 The Vitrine : **BLOCKED** (menunggu §31 LULUS)
- §33 Studio/Atelier/Maison Craft : **BLOCKED**
- §34 Wrist : **BLOCKED**
- §35 Motion (amandemen subsection 2a "Transition Score" tertulis) : **BLOCKED** (siap untuk Hermes setelah §34)
- §36 The Film : **BLOCKED** (frame dirender dari rig final §34; tidak boleh merubah rig §34/§35 tanpa re-render)

**Sarutan untuk Hermes (jika §31 belum selesai):** pulihkan `src/config/dims.js`, `src/ui/compare.js`, `src/ui/studio.js`, buat `src/ui/dossier.js`, lalu ikuti spesifikasi §31 seluruhnya + Langkah Terakhir (build+smoke, preview `:4173`, cloudflared tunnel, self-check trycloudflare + `browser_close`, lapor run/artifact/URL, update `PROGRESS.md`). Jangan sentuh `HERMES_TASK.md`.

---

## Audit Director — §31 Sellable & Launch Pack (ronde 1) — BELUM LULUS (3 P1 visual/print)

**Basis:** HEAD `7c15548`, CI run `52369610981` 13/13 success (job terpanjang `audit (d1440)` ±8m, semua <15m), artifact `audit-v4` id `18080723109` (30.3 MB) diunduh & diverifikasi: `points 373, overlapMax 0.05, minContrast 5.06, consoleErrors 0, external 0, violations []`. Build + smoke di sandbox HEAD bersih: `vite build` ✓ 639 ms (`index-*.js` gzip 144.4 kB), `test/smoke.mjs` ✓ (`specs/fit/quality ok`). Diff `cecd6fc..7c15548`: `analyze.py` hanya menambah assertion g17–g19 (0 baris dihapus), `run.mjs` hanya poll `pix1` lensa (tidak melonggarkan g14).

**Hijau & dipertahankan (jangan diubah):**
- g17–g19 ada di d1440 & p375; gate lama g1–g16 + P3 tetap lengkap; 7 vp artifact 432 JPG.
- Compare dialog: 3 kartu, 11 baris, 3 link Open in Studio, pick ke-4 disabled, hint "3 of 3 chosen", fokus masuk, Esc/tutup, `hasModal`, z45, Bodoni; `d1440/p375-compare-full.jpg` bersih & editorial.
- Fit guide: slider 13–21 cm, readout `WRIST 20 CM · 44 MM CASE · BALANCED`, verdict "DEPTH: LUGS SIT INSIDE THE WRIST.", ikut ganti model; `d1440-studio-fit-full.jpg` bersih.
- `/maison` route + footer link `aria-current`, 5 kartu kalibre dari `specs.js`, 4 langkah, colophon; metadata lengkap: `og.jpg` 1200×630 (52 KB), apple-touch 180, icon 192/512, manifest, robots, sitemap (4 URL), canonical/og/twitter per rute, JSON-LD Organization + ItemList + 5 Product (SKU M-01..M-05), theme-color per rute.
- Resilience: tier `medium` + `data-quality`, shortcut `3`→Orbit, `ArrowRight`→Split, `#sr-live` "03 Orbit selected"/"04 Split selected", `?` keys dialog 4 item + trap + Esc, forced-colors & prefers-contrast, zoom 200% overflow 0.
- Dossier fungsional: ref `MER-XXXX`, total, disclaimer, tombol Print 44 px, `window.print()` terpanggil 1×, `@media print` mengaktifkan sheet.

**P1-1 — Print dossier tidak bersih; `d1440-dossier-print.jpg` tidak menampilkan dossier.**
- Bukti visual: `d1440-dossier-print.jpg` (1440×900, media print) menampilkan sisa halaman Studio: kicker + "Make it yours." + sub, `LOCAL TIME · 6 BEATS/S`, tombol `LOUPE 2.5×`, 3 titik hotspot, dan "DRAG TO TURN · ARROW KEYS TO NUDGE" — jam hilang (canvas memang disembunyikan); **sheet dossier tidak terlihat sama sekali** di viewport (berada di bawah konten Studio karena `#dossier` ada setelah `.view` di DOM).
- Penyebab: `@media print` (`src/styles/pack.css:200`) hanya menyembunyikan `.site-head, .site-foot, .gl-stage, .stage, .hud, .studio-side, .tray-root, .index-overlay, .modal-scrim, .modal-close, .modal-head, .compare-tools, .dossier-print, #showcase-callouts` — tidak menyembunyikan `.view` / `.hero--studio` / `.studio-hud` / `.studio-hotspots` / `.studio-viewer-hint` / `.loupe` / `.studio-fit` / `.studio-card` / `.studio-chrono`. Gate g17 `paper` hanya mengecek 6 selector (`head/canvas/tray/side/dossier/sheet`) sehingga lolos.
- **Wajib fix:** di `@media print`, sembunyikan seluruh UI di luar `#dossier` (mis. `body > *:not(#dossier) { display: none !important; }` atau daftar lengkap termasuk `.view`, `.route-wipe`, `.site-shell`, dll. — pastikan `#dossier`, `.modal-box`, `[data-dossier-sheet]` tetap tampil dan mulai di halaman 1 paling atas). `d1440-dossier-print.jpg` wajib memperlihatkan sheet dossier (judul, ref, tabel item, disclaimer) — boleh `fullPage: true` atau setelah memastikan sheet di atas viewport. **Perkuat gate g17 `paper`:** assert `.hero--studio`, `.studio-hud`, `.studio-hotspots`, `.studio-viewer-hint`, `.loupe`, `.studio-fit`, `.studio-card`, `.studio-chrono`, `.route-wipe` = hidden, dan posisi atas `[data-dossier-sheet]` berada dalam halaman cetak pertama (`top < innerHeight`, `height > 0`).

**P1-2 — `p375-maison-full.jpg` tertimpa drawer tray yang (seharusnya) tertutup; panel tray `[hidden]` tetap ter-paint.**
- Bukti visual: screenshot fullPage p375 (375×4392) memperlihatkan panel "ORDER DRAWER — RESERVATION / Your tray. / CLOSE" persis di tengah halaman, menutupi heading "The five calibres" dan 2 kartu pertama (Origin/Depth). Ini bukan sekadar artefak: `.tray-panel { display:flex }` (`src/styles/studio.css:358`) meng-override UA `[hidden] { display:none }` (tidak ada aturan `.tray-panel[hidden]`), jadi panel yang `hidden` tetap di-layout & di-paint di luar layar via `transform: translateX(102%)/translateY(102%)`. Di viewport normal tak terlihat, tetapi di screenshot fullPage (dan berpotensi di print/zoom/AT tertentu) bocor.
- **Wajib fix:** tambahkan `.tray-panel[hidden] { display: none !important; }` (dan pastikan buka/tutup tetap beranimasi: `panel.hidden=false` → rAF `is-open`), lalu **retake `p375-maison-full.jpg`** sehingga seluruh halaman Maison (hero, "The five calibres" 5 kartu, How it is made, Colophon, footer) bersih tanpa drawer. Tambahkan assertion ringan di g18: pada `/maison` sebelum screenshot, `.tray-panel` terdeteksi `display:none` / tidak terlihat (`getClientRects().length === 0`).

**P1-3 — Maison desktop: grid 5 kalibre meninggalkan slab abu-abu besar di samping Veil.**
- Bukti visual: `d1440-maison-full.jpg` — baris ke-2 hanya berisi kartu Veil (kolom 1), sisa 3 kolom terisi warna `--line` (background grid) sebagai kotak abu-abu besar setinggi kartu. Terbaca seperti kartu hilang / placeholder, bukan editorial.
- Penyebab: `.maison-grid { grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); background: var(--line); gap: 1px; }` (`src/styles/pack.css:154`) → 4 kolom di 1440, 5 item menyisakan 3 sel kosong yang menampilkan background grid.
- **Wajib fix:** jadikan 5 kolom di desktop (mis. `repeat(5, minmax(0,1fr))` pada ≥1100px, atau turunkan `minmax` ke ±170px sehingga 5 kolom muat), ATAU hapus background grid dan pakai border/outline per kartu sehingga area kosong berwarna `--field`; pastikan breakpoint 768/1024/1280/1440/1920 rapi (tablet 2–3 kolom, ponsel 1 kolom) dan tanpa sel kosong berwarna. Retake `d1440/p375-maison-full.jpg`.

**P2 (non-blocking, rapikan bila sempat):**
- `src/ui/studio.js:169` masih merender tombol lama `Download spec sheet` (`data-dossier`, unduh `.txt`) di bawah Fit guide — duplikat konsep dengan Dossier cetak (§31). Boleh dihapus atau diganti menjadi pemicu Dossier/tray agar tidak ada dua "spec sheet" berbeda nama.
- Laporan Hermes §31 belum mencantumkan URL preview `https://*.trycloudflare.com` (Langkah Terakhir). Sertakan di laporan berikutnya.
- Carry-over §30 (non-blocking): 5 shot `d1440-craft-{origin,depth,orbit,split,veil}.jpg` masih 2044×1656.

**Verdict: §31 Sellable & Launch Pack — BELUM LULUS (ronde 1).** §32 The Vitrine tetap BLOCKED sampai tiga P1 di atas beres, CI hijau 7 vp `violations []`, screenshot wajib di-retake, dan laporan masuk.

---

## Audit Director — §31 ronde 2 (cek ulang setelah Hermes lapor "selesai") — TIDAK ADA PERUBAHAN, verdict tetap BELUM LULUS

**Basis cek (2026-12-29 09:08):**
- `git fetch` → `origin/main` = `HEAD` = `7c15548` (sama dengan ronde 1). Tidak ada commit/branch/stash/worktree baru; `git status` hanya ` M HERMES_TASK.md` (milik Director). Tidak ada file proyek yang berubah setelah audit ronde 1 (mtime terbaru: `pack.css` 03:10, `run.mjs` 03:32, `index.html` 02:01).
- CI: run terakhir tetap `52369610981` (`7c15548`, §31 ronde 1). Tidak ada run/artifact baru.
- `PROGRESS.md` tidak punya laporan baru setelah entri ronde 1 Director. Log Hermes: gateway restart 09:06, tidak ada sesi kerja §31 yang berjalan.
- Preview lokal `http://127.0.0.1:4173/` mati; tunnel `stones-survive-circuits-managed.trycloudflare.com` mati (`000`).

**Artinya:** P1-1 (print dossier kotor, `d1440-dossier-print.jpg` tanpa sheet), P1-2 (`p375-maison-full.jpg` tertimpa tray tertutup; `.tray-panel[hidden]` belum ada), P1-3 (slab abu-abu grid Maison di desktop) **belum diperbaiki sama sekali**. Verdict §31 tetap **BELUM LULUS (ronde 1)**; §32 tetap BLOCKED. Hermes: kerjakan perintah ronde 1 di atas (`HERMES_TASK.md` → "Audit Director — §31 Sellable & Launch Pack (ronde 1)"), commit, push, tunggu CI hijau + artifact, update `PROGRESS.md`, lapor URL preview.

---

## Audit Director — §31 Sellable & Launch Pack (ronde 2 / final) — LULUS

**Basis:** HEAD `5d1fa44`, CI run `52423359638` 13/13 success, artifact `audit-v4` id `18102454597` (30.39 MB) diunduh & diverifikasi: `points 373, overlapMax 0.05, minContrast 5.2, consoleErrors 0, external 0, violations []`. Build + smoke di sandbox HEAD bersih: `vite build` ✓ 1.05 s (`index-D1gEt-rF.js` 460.67 kB / gzip 144.41 kB), `test/smoke.mjs` ✓ (`specs/fit/quality ok`). Diff `7c15548..5d1fa44`: 4 file, +20/−2; `analyze.py` 0 baris dihapus, `run.mjs` 0 baris dihapus (hanya tambah probe `chrome`/`sheetTop`/`trayPanel`); CSS hanya aturan print baru + `.tray-panel[hidden]` + grid Maison 1/2/3/5 kolom.

**Verifikasi 3 P1 ronde 1:**
- **P1-1 SELESAI:** `@media print` kini `body:has(#dossier:not([hidden])) > *:not(#dossier) { display:none!important }`. Bukti visual `d1440-dossier-print.jpg`: hanya sheet dossier di kertas putih — wordmark MERIDIAN, "HORLOGERIE — DOSSIER OF RESERVATION", 29 DECEMBER 2026, REF MER-F2QU, tabel Piece/Options/Qty/Unit/Line (02 Depth · Cobalt · Abyss · Rubber Black · 1 · $3,400 · $3,400), Subtotal $3,400, disclaimer; tanpa sisa hero/HUD/loupe/hotspot/hint. g17 `paper` d1440: chrome 9/9 hidden, `sheetTop 0 < 900`, `sheetH 293.7`; p375: chrome 9/9 hidden, `sheetTop 0 < 812`, `sheetH 340.2`.
- **P1-2 SELESAI:** `.tray-panel[hidden] { display:none!important }` (`studio.css`). g18 d1440 & p375: `trayPanel: hidden`, cards 5, steps 4, overflow 0. Bukti visual `p375-maison-full.jpg` bersih: hero, "The five calibres" 5 kartu stack, How it is made, Colophon, footer — tanpa panel "Your tray.".
- **P1-3 SELESAI:** grid Maison 1/2/3/5 kolom (≥1200px = 5) + border per kartu, tanpa background grid. Bukti visual `d1440-maison-full.jpg`: 5 kartu Origin/Depth/Orbit/Split/Veil sejajar satu baris, tanpa sel/slab abu-abu; tipografi & link "SEE IT IN THE LIGHT →" rapi.

**Preview:** lokal `http://127.0.0.1:4173/` 200; publik `https://defensive-closing-cadillac-fundamental.trycloudflare.com/` 200 (`/`, `/maison` 200).

**P2 non-blocking (tidak menahan):** tombol lama `Download spec sheet` (`studio.js:169`) masih ada; 5 shot `d1440-craft-{origin,depth,orbit,split,veil}.jpg` masih 2044×1656; `d1440-dossier-print.jpg` hanya 1 item (cakupan cetak multi-item belum diuji visual, gate fungsional cukup).

**Verdict: §31 Sellable & Launch Pack — LULUS.** §32 Showcase "The Vitrine" siap dieksekusi Hermes. §33–§36 tetap berurutan setelah §32 lulus.

---

## Audit Director — §32 "The Vitrine" (ronde 1) — BELUM LULUS (2 P1: finale CTA mati karena pointer-events; Index tak bisa dibuka di desktop)

**Basis audit (2026-12-29 04:20 UTC):**
- HEAD `520adb8` (commit §32: `bbf7966` mechanical & lights, `edd6fcb` exploded & index/finale, `3eb523c` meta & ambient, `f5664e2`/`2944da2` fix rotor/coda, `8d2d3ed` gate 20 di shard baru, `520adb8` a11y live region).
- CI run `52446102359` **FAILED** — 10/13 sukses; `audit-new (d1440)` & `audit-new (p375)` gagal, `merge` gagal. Log job (via API): kedua job crash di `tools/audit/run.mjs:2304` → `locator.click: Timeout 30000ms exceeded` pada `[data-finale-compare]:visible` → `<div class="chapters">…</div> intercepts pointer events`. Artifact parsial: `18113811398` (new-d1440, 14 file), `18113241950` (new-p375, 4 file); **tidak ada `d1440-showcase-index-full.jpg` / `p375-showcase-index-full.jpg`, tidak ada report merge** karena probe berhenti di finale.
- Build + smoke sandbox HEAD bersih: `vite build` ✓ 1.07 s (`index-C7MJlaeB.js` 465.64 kB / gzip 146.03 kB); `node test/smoke.mjs` ✓ `specs/fit/quality ok`, `mechAt/specs ok`, `horology ok`.

**P1-A — CTA Finale mati untuk pointer/touch (Compare & Make it yours).**
- Bukti: screenshot `d1440-finale-collection-full.jpg` & `p375-finale-collection-full.jpg` memperlihatkan tombol `COMPARE THE COLLECTION` dan `MAKE IT YOURS`, tetapi `.chapter { pointer-events: none; }` (`src/styles/base.css:502`) diwarisi seluruh isi chapter, termasuk `.finale-cta` (`button[data-finale-compare]`, `a[data-finale-studio]`). Playwright hit-test mendapat `.chapters` (ancestor) → klik tidak pernah sampai; `run.mjs` crash sebelum seluruh assertion g20 (index, tick, compare, studio, meta, reduced) dijalankan. Pengguna juga tidak bisa klik kedua CTA di finale.
- Fix: aktifkan pointer hanya untuk CTA finale, mis. `.finale-cta { pointer-events: auto; }` (atau `.finale-btn { pointer-events: auto; }`) di `src/styles/showcase.css`; pastikan `.chapter` lain tetap `pointer-events:none` (tidak menghalangi drag/rail/hotspot). Verifikasi: klik `[data-finale-compare]` membuka dialog `#compare` (terlihat, 3 pick) lalu Esc menutup; klik `[data-finale-studio]` menuju `/studio` (atau keyboard Enter saat fokus); target ≥44px, fokus terlihat; tidak ada overflow.

**P1-B — Collection Index tidak bisa dibuka di desktop (`[data-open-index]` tersembunyi).**
- Bukti: `.index-btn { display: none; }` (`src/styles/base.css:340`) hanya ditampilkan di `@media (max-width: 899px)` (`base.css:658`); header desktop (`d1440-finale-collection-full.jpg`) hanya menampilkan `TRAY (0)` di kanan — tidak ada `INDEX`. Setelah P1-A diperbaiki, g20 akan gagal di `run.mjs:2314` (`[data-open-index]:visible` di d1440) dan pengguna desktop tidak punya jalan membuka Collection Index (spec §32.4).
- Fix: tampilkan tombol Index di semua lebar (mis. `.index-btn { display: inline-flex; }`, atau entry desktop lain yang tetap memenuhi selector `[data-open-index]`), pastikan header tetap rapi tanpa overflow/overlap di 1024/1280/1440/1920 (Tray + Index ≥44px, tidak menabrak nav). Beri overlay `#index-overlay` layout desktop yang disengaja (mis. max-width ~1200–1360px center atau grid 2 kolom; line length, row rapat, target ≥44px) — jangan sekadar list mobile yang melar penuh; wajib retake `d1440-showcase-index-full.jpg` dan `p375-showcase-index-full.jpg`.

**P2 (non-blocking, catat untuk §31b):**
- `d1440-origin-3-exploded-full.jpg`: movement exploded masih terasa seperti gear/bridge datar ditempel di atas pelat perlage; §31b akan membangun movement + caseback realistis — pertahankan API/anchor `origin-3` & `mechAt`.
- `d1440-depth-3-lume-full.jpg`: logo `MERIDIAN` di dial terlihat blur/ghost; rapikan tekstur dial di §31b.

**Yang belum bisa diverifikasi di ronde ini:** seluruh assertion g20 setelah finale (Collection Index items/ticks/active/aria-current/jump/Compare/Open in Studio/Esc, meta `?model=orbit` + `og-orbit.jpg`, reduced-motion) belum berjalan karena probe crash; tidak ada report.json merge. Juga belum ada laporan §32 di `PROGRESS.md` / URL preview baru.

**Verdict: §32 The Vitrine — BELUM LULUS (ronde 1).** Perbaiki P1-A & P1-B, `npm run build && node test/smoke.mjs`, commit + push, tunggu CI `52446102359` pengganti hijau 7 vp `violations []` dengan `d1440-showcase-index-full.jpg` + `p375-showcase-index-full.jpg` ada, lalu lapor run/artifact/URL preview + update `PROGRESS.md`. Setelah §32 LULUS: **§31b Horological Design Pass** (termasuk §7a Optical & Living) → §33 (dengan S5 touch + M5 og per rute) → §34 → §35 → §36 (dengan R1 reduced-data) → §36b The Suit → §37.

---

## Audit Director — §32 "The Vitrine" (ronde 2) — BELUM LULUS (P1-B belum dikerjakan + 2 bug fungsional baru dari g20)

**Basis audit (2026-12-29 04:37 UTC):**
- HEAD `28d278f` (`§32 vitrine: active chapter copy accepts taps`), diff `520adb8..28d278f` hanya `src/styles/showcase.css` +2 baris (`html.js .story .chapter.is-active .ch-text { pointer-events: auto; }`).
- CI run `52448624032` **FAILED** — 11/13 sukses; `audit-new (d1440)` gagal + `merge` gagal. Job `audit-new (d1440)` crash di `tools/audit/run.mjs:2314` → timeout 30 s `[data-open-index]:visible` (P1-B belum diperbaiki: `.index-btn { display: none; }` masih di `base.css:340`, hanya tampil di media ≤899px). Artifact: `audit-v4` id `18114942732` (31.1 MB), `audit-part-new-p375` `18114987156`, `audit-part-new-d1440` `18113914061`.
- Report merge partial (p375): `points 374, overlapMax 0.05, minContrast 5.05, consoleErrors 0, external 0`, **violations**: `p375 g20-vitrine: index Compare picked ['origin']`, `p375 g20-vitrine: reduced depth-3 pose depth-3 0.5`.
- Build + smoke sandbox HEAD (sebelumnya di `520adb8`): ✓; perubahan `28d278f` hanya CSS.

**P1-A — SELESAI (diverifikasi p375):** `.ch-text` aktif menerima pointer; `p375` audit-new lolos probe sampai akhir (finale Compare click, Esc, index, tick jump, Compare, Studio, meta, reduced). Screenshot `p375-finale-collection-full.jpg` dan `p375-showcase-index-full.jpg` bersih & editorial. Catatan minor: aturan `pointer-events:auto` saat ini diberikan ke seluruh `.ch-text` chapter aktif (bukan hanya `.finale-cta`); tidak memecahkan gate yang ada, tapi lebih aman/terarah bila dibatasi ke `.chapter--finale .finale-cta` (atau pertahankan bila sudah diverifikasi tidak menghalangi drag/canvas di 7 vp).

**P1-B — BELUM DIPERBAIKI (blocker utama desktop).** `.index-btn { display:none }` (`src/styles/base.css:340`) tetap menghilangkan tombol Index di desktop; `audit-new (d1440)` gagal di `run.mjs:2314`. Fix: tampilkan trigger Index di semua lebar + layout overlay desktop editorial (lihat ronde 1). Seluruh g20 d1440 (index items/ticks/jump/Compare/Studio/Esc, meta, reduced) belum terverifikasi karena crash di langkah ini.

**P1-C — Compare dari Collection Index memilih model yang salah (`['origin']` bukan `split`).**
- Bukti: violation `p375 g20-vitrine: index Compare picked ['origin']`. Saat `[data-index-compare="split"]` diklik setelah Compare sebelumnya pernah dibuka (picks lama `['origin']`), modal terbuka dengan pick lama; `compare.js` `el.__onOpen` hanya mengisi `picks = [getSelected()]` bila `picks.length === 0`; `main.js:49-53 onCompare` memanggil `setSelected(id)` lalu `compare.open(...)` tanpa meneruskan id ke compare.
- Fix: teruskan model yang diklik ke Compare — mis. `compare.open(trigger, { include: id })` (atau metode `add(id)`), sehingga saat dibuka dari Collection Index model tersebut ada di `picked` (bila picks penuh 3 dan id belum ada, ganti/prioritaskan id tersebut; bila sudah ada, tetap). Jangan merusak alur Compare §31 (finale/tray/studio, max 3, pick ke-4 disabled, Esc). Verifikasi `picked` memuat `split`; `cmpOpen === true`, index tertutup.

**P1-D — Reduced-motion `depth-3` membeku di q=0.5, bukan q=1 (lume 100%).**
- Bukti: violation `reduced depth-3 pose depth-3 0.5`; `src/gl/worlds/showcase.js:309`: `const mq = reduced ? (id === 'depth' && c === 3 ? 1 : 0.5) : k[c];` — `c` adalah indeks bab 0-based (depth-3 → `c === 2`), jadi kondisi tidak pernah true dan `mechAt(id, c+1, 0.5)` dipanggil untuk depth-3. Gate mensyaratkan reduced depth-3 pose `q === 1` (lume 100%, representatif), sedangkan depth-2 tetap `q=0.5` (bezel 30 klik) dan bab lain 0.5.
- Fix: pakai nomor bab 1-based (`c + 1 === 3` / `c === 2`) untuk depth-3 → `mq = 1`; pastikan `mech.q` yang dilaporkan = 1, lume 100%, dan reduced depth-2 bezel tetap 30.

**P2 (carry, non-blocking):** movement exploded `origin-3` masih datar & logo dial Depth blur → §31b; belum ada laporan §32 di `PROGRESS.md` / URL preview baru.

**Verdict: §32 The Vitrine — BELUM LULUS (ronde 2).** Perbaiki P1-B, P1-C, P1-D (plus rapikan pointer-events bila perlu), build + smoke, commit, push, CI hijau 7 vp `violations []` dengan `d1440-showcase-index-full.jpg` & `p375-showcase-index-full.jpg`, lalu lapor run/artifact/URL preview + update `PROGRESS.md`. Setelah LULUS baru **§31b** (termasuk §7a) → §33 (S5/M5) → §34 → §35 → §36 (R1) → §36b → §37.

---

## Audit Director — §32 "The Vitrine" (ronde 3) — LULUS

**Basis audit (2026-12-29 06:00 UTC):**
- HEAD `0458ee5` (`2d43216` reduced depth-3 + index Compare pre-pick, `8f41362` desktop Index + finale CTA pointer, `6db9f50`/`79be6d2`/`0458ee5` probe settle & callout silhouette). Diff `28d278f..0458ee5`: `showcase.js`, `main.js`, `base.css`, `showcase.css`, `callouts.js`, `compare.js`, `tools/audit/run.mjs` — **`analyze.py` tidak diubah**; perubahan run.mjs hanya wait/poll + `go()` lebih ketat (`active[0]===expect && |q-qExp|<0.06`), tidak ada assertion yang dilonggarkan.
- CI run `52455803924` **SUCCESS 13/13 job** (12 shard + merge), durasi 05:21:43Z→05:35:02Z (13m19s). Artifact: `audit-v4` `18118023158`, `audit-part-new-d1440` `18117616504`, `audit-part-new-p375` `18116794736`.
- Report merge: `points 375, overlapMax 0.05, minContrast 5.06, consoleErrors 0, external 0, violations []`.
- Build + smoke sebelumnya di sandbox: ✓ (`mechAt/specs ok`, `horology ok`). Preview Hermes `https://defensive-closing-cadillac-fundamental.trycloudflare.com` HTTP 200.

**P1 ronde 2 — semua beres:**
- **P1-B (Index desktop):** `.index-btn { display:inline-flex }` + layout desktop `@media (min-width:900px)` (overlay max-width 1180, pages row, model list 2 kolom). Data d1440: `index.open true, items 5, ticks 20, perItem [4,4,4,4,4], sw/cw 1440`. Screenshot `d1440-showcase-index-full.jpg` bersih & editorial (Showcase/Studio/Atelier row, grid 2 kolom Origin…Veil, tick 01–04, OPEN IN STUDIO/COMPARE, TRAY (0) bar). p375 index tetap mobile bersih.
- **P1-C (Compare dari Index):** `compare.open(t, pick)` pre-pick model; `index.compare = { cmpOpen true, indexHidden true, picked ["split"] }` di d1440 & p375. Esc menutup (`afterEsc.hidden true`), tick jump `split-3`/`CH 03 / 04`, Open in Studio `route studio, tab orbit, indexHidden true`.
- **P1-D (reduced depth-3):** `c === 2` → reduced depth-3 `q 1`, lume 1.6, dark 1; depth-2 tetap `q 0.5`, bezelClicks 30 di kedua sampel; origin-3 reduced `explode 0`, callout `op 1`, ambient false.
- **Finale CTA:** pointer-events dipersempit ke `.chapter--finale .finale-cta` (chapter lain tetap none); `Compare the collection` buka `#compare` (`hidden false`), Esc menutup (`true`), `Make it yours` → `/studio`; target 44px, inVp.
- **Gate 20 d1440 & p375 lengkap:** mechAt (depth2 bezel 12→50 klik/readout, depth3 lume/dark, orbit cam/moon, split chrono/pushers, veil skeleton), exploded `origin-3` `q 0.45 explode 0.61` callout `op 1 inVp` dan `q 0.98 explode 0`, meta `?model=orbit` (`Orbit — MERIDIAN`, desc model, `og-orbit.jpg` 1200×630, tw sama) & default `og.jpg`, semua screenshot §32.7 ada.

**P2 (non-blocking — wajib dirapikan saat §31b):**
1. **`d1440-finale-collection-full.jpg` tertangkap mid-crossfade:** dua heading (`One house. Five ways to keep time.` dan `Open the back and the argument ends.`) tampak tumpang-tindih ~50% opacity. Ini artefak timing probe: `evaluate` membaca `active: ["finale"]` sudah benar tetapi screenshot diambil <300ms kemudian saat chapter outgoing masih transisi fade-out (CSS 300ms) setelah Lenis settle. Data DOM & screenshot p375 bersih; bukan bug situs. Fix probe: sebelum screenshot finale, tunggu chapter non-aktif `opacity 0` (atau `waitForTimeout(400)` setelah `evaluate`) lalu retake `d1440-finale-collection-full.jpg` di run CI §31b.
2. Carry ke §31b: movement exploded `origin-3` masih datar; logo `MERIDIAN` dial Depth blur/ghost; `compareOpen.cards` 0 (analyze hanya butuh `hidden false`, opsional perbaiki selector hitung kartu).

**Verdict: §32 The Vitrine — LULUS (ronde 3).** Antrean berikutnya: **§31b Horological Design Pass — The Five Calibres** (termasuk **§7a Optical & Living Detail** dan **§8b Exploded Signature per Model**) → §33 (S5 touch + M5 og per rute) → §34 → §35 → §36 (R1 reduced-data) → §36b The Suit → §37 Final Launch QA.

---

## Audit Director — §31b Horological Design Pass: The Five Calibres (termasuk §7a, §8b, §7b) — LULUS

**Basis audit (2026-12-30):**
- HEAD `a2dc630` (14 commit §31b sejak `0458ee5`: caseback tertutup & calibre nyata, 5 signature exploded, §7a optical/living detail, §7b smudge + wear + grounding, penyempurnaan probe).
- CI run `52578480896` **SUCCESS 13/13 job** (prepare + 12 shard termasuk `audit-b` d1440/p375 + merge).
- Artifact `audit-v4` `18171496565`: **points 373, overlapMax 0.05, minContrast 5.2, consoleErrors 0, external 0, violations []**. Artifact `audit-part-new-d1440` (`18170178296`), `audit-part-new-p375` (`18168379894`), `audit-part-b-d1440`, `b-p375` diunduh & dicek langsung.
- `analyze.py` hanya **penambahan** (+120 baris, 0 baris dihapus); `run.mjs` 2 baris dihapus adalah pengetatan selector `.view--showcase .story .chapter.is-active` (sebelumnya bisa cocok dengan chapter Atelier). `test/smoke.mjs` +98 baris.

**§7a / §8b / §7b — terbukti di artifact:**
- **5 calibre berbeda** (d1440 & p375): `origin` solid back hand-wound (`hand-wound-gilt`, rotor false), `depth` solid back automatic (`auto-rotor-300m`, rotor berputar dengan scroll), `orbit` exhibition `moonphase` (explode `explode-moonphase`), `split` exhibition `column-wheel` (`explode-columnwheel`, `explode-pushers`), `veil` exhibition `openworked` (`explode-skeleton`, `explode-balance`, `explode-escapement`). `signature` & silhouette unik 5/5; `balanceAmp` naik mengikuti reserve (veil > origin + 0.15); semua caseback tertutup saat diam, terbuka hanya saat exploded untuk solid back.
- **Exploded 3D**: semua model `explode(0.10)=false`, `explode(0.45)=true` dengan offset nyata dan `explode(0.98)=false` + mech 0; screenshot `d1440-{depth,orbit,split,veil}-3-exploded-full.jpg` & `p375-orbit-3-exploded-full.jpg` diperiksa visual — stack caseback mengangkat dengan kedalaman, pushers/column wheel Split, moonphase Orbit, skeleton Veil terbaca.
- **§7b finish**: `watch.finish` `{smudge, edgeWear, scratches, grounding}` true semua model; tekstur = base+1 (16/19/19/18/17); crystal haze mean diff d1440 1.23–2.65/255 (batas 0.3–4) dengan texture tetap 1 map; caseback macro `grain.std` 6–90; contact shadow `op 0.218–0.28`, `ground.mean` 91–148 di d1440, finale `mean 29.3 op 0.218`; screenshot `d1440-grounding-origin.jpg`, `d1440-grounding-finale.jpg`, `d1440-smudge-on/off.png` ada dan diperiksa.
- **Smoke**: `finish §7b ok` (smudgeAlpha deterministik & ≤0.35, coverage 2–15%, scratchCount 1–40, groundShadowOpacity monoton ≤0.28 turun ≤0.05 saat explode >0.15, 20 material key, `setSmudge` toggle) + test calibre 5 signature.

**P2 (non-blocking, carry):**
1. Assertion haze hanya ditegakkan di d1440 (p375 noise hand-motion ~4.5/255); data p375 tetap terekam. Saat §35 §2f `?time=HH:MM:SS` tersedia, tambah assert p375 haze dengan waktu dibekukan.
2. Grounding per-model ditegakkan di d1440 + finale; p375 hanya sample `origin` (`mean 3.23`). Boleh ditambah sample p375 model lain saat §35.

**Verdict: §31b Horological Design Pass — LULUS (ronde 1).** Lanjut ke **§33 Studio, Atelier & Maison — Craft, Ownership & Living Colophon** (spesifikasi sudah ada di `HERMES_TASK.md` §33). Jangan regresi g20b/§7a/§8b/§7b; Studio caseback §33 memakai caseback tertutup §31b. Setelah §33: §34 → §35 (2a–2g + §39.12 guardrails) → §36 → §36b → §37 → §38 → §38b → §39.
