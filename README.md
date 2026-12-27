# IntipAnggaran – Dashboard APBD 2024–2026 (Kelompok 2 UAS DW)

## Struktur Folder (Siap Run di VS Code)
- `index.html` — Halaman utama aplikasi web
- `styles.css` — Styling tema merah & coksu + mode gelap + pagination & tabel
- `data.js` — Dataset APBD 2024–2026 hasil ETL (34.260 record)
- `map-data.js` — Path SVG peta 38 provinsi Indonesia
- `app.js` — Logika filter, grafik interaktif, peta, komposisi APBD, dan pagination tabel
- `.vscode/settings.json` — Pengaturan Live Server VS Code

## Cara Menjalankan di VS Code
1. Buka folder `d:\IntipAnggaran_VSCode` di **VS Code** (`File → Open Folder...`).
2. Klik kanan `index.html` → pilih **Open with Live Server** (ekstensi Live Server), **atau** buka Terminal di VS Code (`Ctrl + ~`) dan jalankan:
   ```bash
   python -m http.server 8000
   ```
   lalu buka `http://localhost:8000` di browser.
