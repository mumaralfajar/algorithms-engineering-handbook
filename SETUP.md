# Setup Lingkungan Kerja

Panduan ini menyiapkan toolchain lokal di **Windows 11 (PowerShell 7)** serta catatan singkat Linux/macOS untuk menjalankan seluruh modul kode di ketiga track (`01-csharp`, `02-java`, `03-typescript`) dan skrip verifikasi Markdown.

---

## 1. Prasyarat minimum per track

| Komponen | Versi Minimum | Verifikasi di Terminal |
|---|---|---|
| Git | 2.45+ | `git --version` |
| Node.js | 24 LTS (atau 26 di CI) | `node -v` |
| pnpm | 10.15.0 | `pnpm -v` |
| .NET SDK (Track C#) | .NET 10.0 | `dotnet --info` |
| JDK (Track Java) | Eclipse Temurin Java 25 | `java -version` |

---

## 2. Instalasi di Windows 11 (via `winget`)

Buka PowerShell sebagai user biasa:

```powershell
# 1. Git & Node.js 24 LTS
winget install Git.Git
winget install OpenJS.NodeJS.LTS

# 2. Aktifkan pnpm via Corepack
corepack enable
corepack prepare pnpm@10.15.0 --activate

# 3. .NET 10 SDK (untuk Track C#)
winget install Microsoft.DotNet.SDK.10

# 4. Eclipse Temurin JDK 25 (untuk Track Java)
winget install EclipseAdoptium.Temurin.25.JDK
```

Jika PowerShell memblokir skrip `pnpm`, jalankan sekali:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

---

## 3. Catatan Linux & macOS

- **Linux (Ubuntu/Debian):** Pasang `.NET 10 SDK` via paket `dotnet-sdk-10.0`, `Temurin JDK 25` via Adoptium apt repo, dan `Node.js` + `pnpm` via Corepack atau Volta/fnm.
- **macOS (Homebrew):** `brew install --cask dotnet-sdk temurin@25` dan `brew install node pnpm`.

---

## 4. Verifikasi repositori setelah clone

```powershell
git clone https://github.com/mumaralfajar/algorithms-engineering-handbook.git
Set-Location algorithms-engineering-handbook

# Verifikasi struktur silabus dan seluruh tautan Markdown
node scripts/generate-kerangka.mjs --check
node .github/scripts/verify-markdown.mjs
```

Jika Anda menyimpan workspace di Windows, hindari folder yang disinkronkan OneDrive agar file lock sinkronisasi tidak mengganggu `pnpm install` atau `mvnw`. Simpan di direktori lokal seperti `C:\Users\<user>\projects\`.

## 5. Menjalankan benchmark seluruh lab

Setiap track menyediakan runner yang mengukur seluruh 42 lab dengan ukuran input bertingkat. Jalankan dari root repositori setelah memasang toolchain track yang dipakai:

```powershell
node 01-csharp/scripts/run-benchmarks.mjs --output-dir artifacts/csharp
node 02-java/scripts/run-benchmarks.mjs --output-dir artifacts/java
node 03-typescript/scripts/run-benchmarks.mjs --output-dir artifacts/typescript
```

Runner menulis hasil terstruktur (termasuk ukuran input, durasi, dan doubling ratio) ke direktori output. Timing adalah data observasional, bukan ambang lulus/gagal; gunakan ukuran input, setup, warm-up, dan variasi run untuk menafsirkan hasil. GitHub Actions mengunggah hasil setiap track sebagai artifact workflow.
