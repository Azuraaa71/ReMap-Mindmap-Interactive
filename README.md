# MindMap Interaktif

Aplikasi mindmap interaktif berbasis web dengan fitur ceklis progres belajar, tata letak otomatis, pencarian, ekspor (PNG/SVG/JSON), serta Asisten AI (Gemini API) dan konverter Teks ke Mindmap.

## Struktur Direktori

```text
mindmap-interaktif/
├── index.html          # Struktur halaman utama, panel asisten, & modal
├── css/
│   └── styles.css      # Gaya kustom kanvas, kartu node, & animasi
└── js/
    ├── config.js       # Palet warna & template bawaan
    ├── state.js        # State mindmap, riwayat undo/redo, penyimpanan lokal, & auto-layout
    ├── render.js       # Render kurva SVG, kartu node, ceklis, & bilah progres
    ├── assistant.js    # Panel Asisten AI (Gemini API) & konverter Teks ke Mindmap
    ├── export.js       # Ekspor SVG, PNG, JSON & impor JSON
    └── app.js          # Inisialisasi, pan/zoom kanvas, modal, & pintasan keyboard
```

## Cara Menjalankan & Deploy ke GitHub Pages

1. Buka `index.html` langsung di browser, atau unggah seluruh isi folder ini ke repositori GitHub Anda.
2. Untuk mengaktifkan **GitHub Pages**, buka **Settings -> Pages** di repositori GitHub, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
