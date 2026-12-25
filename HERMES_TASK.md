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
