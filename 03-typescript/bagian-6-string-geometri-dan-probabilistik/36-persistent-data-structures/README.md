# Modul 36 · Persistent & immutable data structures

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±3 jam · **Status:** Selesai
> **Prasyarat:** M17 (segment tree/range query) dan rekursi pohon.

Di aplikasi TypeScript modern (state management, editor dokumen, undo/redo bercabang), immutability tidak harus dicapai dengan menyalin seluruh array lewat `[...arr]` yang berbiaya $\Theta(N)$. Melalui Path Copying dan Structural Sharing, Persistent Segment Tree dan Persistent Stack mempertahankan seluruh versi historis dalam $O(\log N)$ dan $O(1)$ per perubahan.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan `PersistentSegmentTree` dengan Path Copying pada arena array paralel (`sums`, `lefts`, `rights`).
2. Membuktikan kompleksitas ruang $O(N + Q \log N)$ saat membentuk versi bercabang dari state historis.
3. Menerapkan `PersistentStack<T>` dengan Structural Sharing untuk fitur undo/redo dan snapshot state yang efisien.

---

## Path Copying vs Shallow Copy `[...arr]`

| Pendekatan | Update / Push | Ruang per Versi | Kapan Dipakai |
|---|---|---|---|
| Shallow Copy `[...arr]` | $\Theta(N)$ | $\Theta(N)$ | Array kecil (< 100 elemen) |
| `PersistentStack<T>` | $O(1)$ | 1 node | Riwayat undo/redo LIFO bercabang |
| `PersistentSegmentTree` | $O(\log N)$ | $\Theta(\log N)$ simpul | Query rentang historis & time-travel |

```mermaid
flowchart TD
    UPD["update(baseVersion, index, val)"] --> LEAF{"Apakah simpul adalah daun?"}
    LEAF -- "Ya" --> NEWL["Alokasikan simpul daun baru"]
    LEAF -- "Tidak" --> DIR{"Apakah index <= mid?"}
    DIR -- "Ya" --> L["Salin simpul, ganti anak kiri, bagikan anak kanan lama"]
    DIR -- "Tidak" --> R["Salin simpul, bagikan anak kiri lama, ganti anak kanan"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Pustaka immutability JavaScript seperti Immer (structural sharing pada pohon objek) dan Redux DevTools (time-travel debugging) memakai prinsip structural sharing agar riwayat ratusan aksi tetap muat di memori browser.

> [!WARNING]
> **Jebakan:** Menggunakan `[...arr]` atau `structuredClone` di setiap aksi pengguna pada daftar berisi puluhan ribu item akan membebani Garbage Collector dan memicu jank frame UI. Gunakan structural sharing saat riwayat state perlu disimpan lintas versi.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/persistent.ts](kode/src/persistent.ts) dan diuji pada [kode/tests/persistent.test.ts](kode/tests/persistent.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Path Copying hanya menyalin $\lceil \log_2 N \rceil + 1$ simpul di sepanjang jalur dari akar ke daun.
- Structural Sharing menjaga versi lama tetap valid dan bebas mutasi tanpa menyalin subtree yang tidak berubah.

---

## Analisis, bukti, dan latihan

### Bukti dan analisis persistent segment tree

Pada update satu indeks, hanya satu jalur root-ke-leaf yang berubah; semua subpohon di luar jalur tetap valid dan dibagi bersama versi lama. Pohon biner seimbang memiliki tinggi $⌈\log_2 n⌉$, sehingga satu update membuat paling banyak $⌈\log_2 n⌉+1$ node baru dan membutuhkan $O(\log n)$ waktu. Query rentang kanonik mengunjungi $O(\log n)$ node untuk satu prefix/point, atau $O(\log n + k)$ node untuk dekomposisi rentang sesuai struktur.

Invariant versi: root versi v menunjuk representasi lengkap array setelah tepat serangkaian update versi tersebut; node yang dibagikan tidak dimutasi. Karena mutasi pada node bersama akan merusak semua versi, immutability adalah syarat kebenaran, bukan sekadar gaya.

## Latihan
1. Mulai `[1,2,3,4]`, buat versi baru dengan indeks 1 menjadi 9. Hitung jumlah range `[0,3]` pada kedua versi.
2. Berapa maksimum node baru untuk update satu elemen pada pohon dengan n=8 daun?
3. Mengapa update mutable in-place merusak makna versi lama?

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime version-sensitive:** strategi arena array mengandalkan perilaku array JS umum, bukan layout objek yang dijamin; periksa konsumsi memori via [Node.js v24 `process.memoryUsage()`](https://nodejs.org/docs/latest-v24.x/api/process.html#processmemoryusage) saat membandingkan representasi.

---

← [35 · Consistent hashing & arsitektur LSM-Tree](../35-consistent-hashing-dan-lsm-tree/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [37 · Kelas P, NP, co-NP & verifikasi waktu polinomial](../../bagian-7-kompleksitas-dan-topik-khusus/37-kelas-p-np-dan-verifikasi/README.md) →
