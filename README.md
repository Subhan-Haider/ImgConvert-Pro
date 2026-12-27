<div align="center">
  
# 🎨 ImgConvert Pro & 📄 Client-Side Media Suite

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![WebAssembly](https://img.shields.io/badge/WebAssembly-654FF0?style=for-the-badge&logo=webassembly&logoColor=white)](https://webassembly.org/)

**A powerful, premium local-first workspace for processing images, PDFs, video, and audio entirely inside the browser's virtualized sandbox.**
<br />
*No files are ever uploaded to a server—100% processing in client-side RAM memory with GPU-bound canvas acceleration.*

</div>

---

## 🔒 Local Sandbox Data-Flow Architecture

```mermaid
graph TD
    A[User Drag & Drop File] -->|Loaded in RAM| B[Browser Volatile Sandbox]
    B --> C{Execution Engines}
    C -->|WebAssembly Worker| D[Offline OCR Engine]
    C -->|pdf-lib Core| E[Page Merging / Annotator / Metadata Editor]
    C -->|HTML5 Canvas| F[Batch Image Convert / Quality Compress]
    C -->|FFmpeg WASM| H[Video & Audio Processing]
    D -->|Export Output| G[Trigger Native Direct Download]
    E -->|Export Output| G
    F -->|Export Output| G
    H -->|Export Output| G
    style B fill:#312e81,stroke:#6366f1,stroke-width:2px,color:#fff
    style G fill:#064e3b,stroke:#10b981,stroke-width:2px,color:#fff
```

---

## 🌟 Premium Features Directory

### 🖼️ Universal Batch Image Converter
* **Comprehensive Format Conversions:** Convert simultaneously between `PNG`, `JPG`, `JPEG`, `WEBP`, `AVIF`, `SVG`, `ICO`, `BMP`, `TIFF`, and `GIF`.
* **Lossless Quality Customizer:** Real-time visual compression sliders with calculated output byte indicators.
* **Canvas Border Padding:** Add aesthetic margins and custom backgrounds using color-pickers without stretching base layouts.
* **Pro Resizing & Aspect Lock:** Scale dimensions via custom pixels or default platforms proportions.
* **Transparency (Alpha Channels):** Preserve background transparenties or fill with custom highlights.
* **Instant ZIP Compilation:** Download entire batch operations instantly via local-first ZIP archives.

### 📄 Advanced PDF Tools Suite
* **Interactive PDF Annotator:** Draw, write, erase, highlight, and adjust stroke vectors on an interactive canvas with undo/redo stacks.
* **Visual Page Organizer:** Rearrange pages, delete pages, rotate single pages visually with an interactive zoom viewer.
* **WASM Offline OCR Engine:** Extract selectable text locally from flat scans using Tesseract Web Worker threads.
* **Calculated PDF Splitter:** Partition documents by specific ranges, extract custom individual lists, or split every N pages.
* **Precise Rotator & Cropper:** Align upside-down scans or crop layout margins dynamically.
* **Dynamic Watermarker:** Stamp custom opacity centered text or tiled repeating copyright patterns utilizing native embedded standard fonts.
* **Adaptive Page Numbers:** Stamp formatted labels (e.g., "Page 1 of 5", "1/5") across 4 distinct margin coordinates.
* **Metadata Editor:** Add or modify PDF indexing properties (Title, Author, Subject, Keywords, Creator, Producer).
* **Grayscale Black & White Converter:** Convert documents to grayscale locally to save ink and improve high-contrast readability.
* **Forms & Widget Flattener:** Flatten editable fields and visual annotations to lock down vector layouts.
* **Office-to-PDF Converter:** Convert documents, text files, and spreadsheets locally.
* **PDF to High-Res Images & Images to PDF:** Dynamic bi-directional conversion pipelines.

### 🎥 In-Browser Video Processing
* **WASM Video Format Conversion:** Convert MP4, WebM, AVI, MKV, MOV, and FLV formats completely offline.
* **Smart Compression:** Reduce video file sizes with adjustable quality sliders and resolution scaling.
* **GIF Creator:** Turn video clips into high-quality animated GIFs with custom framerate limits.

### 🎵 In-Browser Audio Processing
* **Audio Format Conversion:** Export to MP3, WAV, OGG, and FLAC using FFmpeg WASM.
* **Spectral Noise Removal:** Isolate and remove background hums and hisses with advanced frequency filters.
* **Noise Profiles:** Optimized multi-stage filtering for speech/podcasts or full-spectrum music.

---

## 🌐 Browser Support & Performance Matrix

| Browser | WebAssembly (WASM) | HTML5 Canvas GPU | Threading (Web Workers) | Recommended Limit |
| :--- | :---: | :---: | :---: | :---: |
| **Google Chrome** | 🟢 Native (Fast) | 🟢 Accelerated | 🟢 Multi-threaded | 100+ files / 500MB |
| **Mozilla Firefox** | 🟢 Native (Fast) | 🟢 Accelerated | 🟢 Multi-threaded | 80+ files / 400MB |
| **Apple Safari** | 🟢 Native (Stable) | 🟢 Accelerated | 🟢 Native Workers | 50+ files / 300MB |
| **Microsoft Edge** | 🟢 Native (Fast) | 🟢 Accelerated | 🟢 Multi-threaded | 100+ files / 500MB |
| **Brave Browser** | 🟢 Native (Fast) | 🟢 Accelerated | 🟢 Multi-threaded | 100+ files / 500MB |

---

## 📖 Local OCR Dictionary Catalog

Our WASM-powered Optical Character Recognition engine operates fully offline by loading optimized dictionary models directly inside browser threads. Supported language packs include:

* **English (`eng`)**
* **Spanish (`spa`)**
* **French (`fra`)**
* **German (`deu`)**
* **Italian (`ita`)**
* **Portuguese (`por`)**
* **Russian (`rus`)**
* **Chinese (`chi_sim` / `chi_tra`)**
* **Japanese (`jpn`)**
* **Korean (`kor`)**

---

## 🎨 Custom Design System & Design Tokens

ImgConvert Pro is styled utilizing a customized, highly premium Tailwind CSS layout containing glassmorphic utilities and dark-theme configurations:

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        surface: {
          50: '#f8fafc',
          900: '#0f172a',
          950: '#070a13' // Custom deep canvas base token
        },
        primary: {
          500: '#6366f1', // Vibrant Violet Indigo
          600: '#4f46e5'
        }
      }
    }
  }
}
```

---

## 📂 Visual Workspace Structure
```text
Image-Converter-website-main/
├── public/                 # Static assets, fonts, cmaps, and local locales
├── src/
│   ├── components/         # Reusable UI widgets (Navbar, Footer, Card, Button)
│   ├── layouts/            # Main site structure wrapper (MainLayout)
│   ├── pages/              # Main app view sandboxes
│   │   ├── Home.tsx        # Hero Router Landing page
│   │   ├── Converter.tsx   # Batch Image converting engine
│   │   ├── PdfTools.tsx    # PDF Suite & interactive editor
│   │   ├── VideoTools.tsx  # Video converter and GIF tools
│   │   ├── AudioTools.tsx  # Audio converter and Noise Removal tools
│   │   ├── Features.tsx    # Feature breakdown & compliance grids
│   │   ├── Blog.tsx        # Blog center & local CMS modal
│   │   └── About.tsx       # About page
│   ├── App.tsx             # Route registry
│   ├── index.css           # Global layout variables & typography
│   └── main.tsx            # React virtual DOM bootstrap
├── package.json            # System scripts & dependencies
├── tailwind.config.js      # Custom theme color tokens
└── vite.config.ts          # Vite bundler parameters
```

---

## 🚀 Running Locally

### Prerequisites
Install [Node.js](https://nodejs.org/) 20.19 or later in the 20.x series, or 22.12 or later, to run Vite 8.

### Installation
1. **Clone the repository:**
   ```bash
   git clone https://github.com/Subhan-Haider/ImgConvert-Pro.git
   cd ImgConvert-Pro
   ```

2. **Install node dependencies:**
   ```bash
   npm install
   ```

3. **Start the local hot-reload dev-server:**
   ```bash
   npm run dev
   ```
   *Vite defaults to `http://localhost:5173`. If that port is in use, open the URL printed in the terminal.*

4. **Build the web and desktop app:**
   ```bash
   npm run build
   ```
   *This command checks TypeScript, builds the web assets in `dist/`, and packages the Electron app in `release/`.*

---
**Version 2:** 
```bash
https://github.com/Subhan-Haider/imgco
```
---
## 📝 License & Copyright

**Copyright (c) 2026 Subhan Haider. All Rights Reserved.**

This is proprietary software. You may view and fork this repository for personal evaluation, but commercial use, unauthorized distribution, or creating a competing product from this source code is strictly prohibited. See the [LICENSE](LICENSE) file for more details.
