# Panduan Penulisan

Panduan ini mengikat seluruh penulis dan kontributor di **algorithms-engineering-handbook** agar gaya bahasa, istilah teknis, notasi matematis, serta struktur kode konsisten dari `F01` hingga `P08` dan lampiran.

---

## 1. Struktur baku modul

Setiap modul mengikuti [template modul](_template/README-modul.md) dengan urutan:
1. Judul dan metadata (`Track/Bagian`, `Estimasi`, `Prasyarat`). Cantumkan prasyarat yang benar-benar diperlukan; untuk modul awal, tulis `Tidak ada`.
2. **Tujuan pembelajaran** (3–5 poin terukur).
3. **Intuisi & formulasi masalah** (masalah matematis yang jelas: Input, Output, dan kendala).
4. **Analisis matematis & pembuktian formal** (loop invariant, batas asimtotik, relasi rekurensi, atau potential function).
5. **Visualisasi** (minimal 1 diagram Mermaid tanpa tag HTML `<br>`).
6. **Implementasi & verifikasi** (penjelasan keputusan struktur data, contoh inti, serta panduan menjalankan unit + invariant test dan benchmark runner track).
7. **Callout produksi/dunia nyata & jebakan** (`> [!IMPORTANT]` diawali `**Di dunia nyata:**` dan `> [!WARNING]` diawali `**Jebakan:**`).
8. **Latihan** (kombinasi soal pembuktian/analisis teori dan implementasi kode). Simpan solusi lengkap di folder `solusi/` dalam modul terkait, dengan tautan dari latihan; solusi harus menyertakan alasan kebenaran dan kompleksitas, bukan hanya kode.
9. **Ringkasan** dan tautan navigasi.

---

## 2. Bahasa, istilah, dan tipografi

1. **Bahasa Indonesia lugas, tanpa terjemahan paksa:** Gunakan istilah teknis bahasa Inggris yang lazim diucapkan engineer sehari-hari: `array`, `pointer`, `node`, `edge`, `tree`, `graph`, `heap`, `hash table`, `query`, `thread`, `cache`, `database`, `exception`, `interface`, `library`, `framework`, `server`.
2. **Daftar kata terlarang (wajib 0 kemunculan di teks prosa):**
   `antarmuka`, `pustaka`, `kerangka kerja`, `peladen`, `kueri`, `pengecualian` (untuk Exception), `utas`, `tembolok`, `basis data`, `perangkat tengah`, `injeksi ketergantungan`.
3. **Tanpa italic pada istilah bahasa Inggris:** Tulis tegak (`loop invariant`, `amortized`, `cache locality`, `worst case`), kecuali penekanan kata bahasa Indonesia bila benar-benar diperlukan.
4. **Imbuhan Indonesia + kata Inggris dipisah tanda hubung:** `di-hash`, `di-sort`, `di-balance`, `di-compile`, `di-benchmark`, `me-resize`.
5. **Backtick khusus kode:** Gunakan backtick hanya untuk identifier (`Span<T>`, `ArrayDeque`, `Int32Array`), perintah CLI (`dotnet test`), path file, dan konfigurasi. Jangan memberi backtick pada nama produk/bahasa/framework di prosa atau heading (tulis `C#`, `Java`, `TypeScript`, `PostgreSQL`, `Vitest` tanpa backtick).

---

## 3. Notasi matematika & LaTeX GitHub

Handbook ini mengaktifkan rendering matematika GitHub Flavored Markdown:

- **Inline math:** Gunakan `$...$` tanpa spasi menempel di dalam tanda dolar, misalnya: `$O(n \log n)$`, `$\Theta(V + E)$`, `$\alpha(n)$`.
- **Display math (persamaan terpisah):** Letakkan `$$` pada baris tersendiri di atas dan di bawah blok persamaan:

$$
T(n) = a\,T\!\left(\frac{n}{b}\right) + f(n), \quad a \ge 1, \; b > 1
$$

- **Literal dolar dalam prosa:** Escape dengan `\$` (contoh: biaya `\$100`) atau tulis di dalam backtick untuk variabel shell (`$PATH`).
- **Format baku pembuktian:**
  - **Loop Invariant** wajib memecah tiga tahap secara eksplisit: **Initialization**, **Maintenance**, dan **Termination**.
  - **Amortized Analysis** menyebutkan metode yang dipakai secara eksplisit: **Aggregate Method**, **Accounting Method** (biaya amortized $\hat{c}_i$), atau **Potential Method** ($\Phi(D_i)$ dengan syarat $\Phi(D_0) = 0$ dan $\Phi(D_i) \ge 0$).
  - **NP-Completeness** wajib membuktikan dua bagian: (1) keanggotaan $L \in \text{NP}$ (sertifikat + verifier polinomial), dan (2) reduksi polinomial $L' \le_P L$ dua arah (*if and only if*).
  - **Benchmark empiris** wajib menyatakan operasi yang diukur, distribusi/ukuran input, warm-up dan pengulangan yang digunakan, serta hasil mentah dan doubling ratio. Benchmark lintas lab dijalankan melalui runner track; simpan hasil CI sebagai artifact dan jangan menganggap timing tunggal sebagai bukti kompleksitas.
  - **Klaim teknis/runtime yang dapat berubah** harus ditautkan ke sumber primer atau dokumentasi resmi pada bagian yang relevan; cantumkan versi/runtime dan tanggal akses jika perilakunya versi-spesifik.

---

## 4. Aturan diagram Mermaid & file

- Jangan pernah memakai `<br>` atau `<br/>` di dalam label node Mermaid. Gunakan koma, titik dua, atau frasa singkat.
- Simpan seluruh file Markdown dan kode dalam UTF-8 tanpa BOM dengan line ending `LF` (kecuali script Windows `.ps1`/`.bat`).
- Jangan sertakan placeholder `TODO` atau `TBD` di luar blok kode yang sengaja menandai template latihan.

## 5. Status kelengkapan silabus

Label **Selesai** pada modul hanya diberikan bila pemeriksaan struktur menemukan tujuan belajar, metadata prasyarat, diagram, implementasi, latihan, ringkasan, kedua callout, tautan dan file solusi, serta materi analisis/pembuktian. Modul M25–M42 juga harus memiliki rujukan teknis inline. Kriteria ini adalah batas minimum struktural, bukan pengganti review atas kebenaran teori, mutu solusi, atau hasil test kode. Periksa laporan dengan `node .github/scripts/verify-curriculum-quality.mjs`; modul yang belum memenuhi syarat ditampilkan sebagai Draft di `SILABUS.md`.
