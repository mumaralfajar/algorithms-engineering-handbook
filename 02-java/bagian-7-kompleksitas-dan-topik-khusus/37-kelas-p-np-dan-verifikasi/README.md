# Modul 37 · Kelas P, NP, co-NP & verifikasi waktu polinomial

> **Track:** Java (Java 25 / Maven) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±3 jam
> **Prasyarat:** M22 (pencarian/backtracking), M25 (graf), logika proposisional, dan notasi kompleksitas.

Modul ini membangun fondasi formal teori kompleksitas komputasi: membedakan **decision problem** dari **optimization problem**, memformalkan kelas $\text{P}$, $\text{NP}$, dan $\text{co-NP}$ melalui mesin verifikasi waktu polinomial, serta mengimplementasikan **polynomial verifier** untuk Hamiltonian Cycle, Subset Sum, dan Boolean SAT.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengubah masalah optimasi menjadi versi keputusan yang ekuivalen secara polinomial.
2. Mendefinisikan kelas $\text{NP}$ secara formal menggunakan sertifikat berukuran polinomial dan algoritma verifier deterministik $V(x, c)$.
3. Membedakan antara **menemukan solusi** dan **memverifikasi sertifikat solusi** dalam waktu $O(n^k)$.
4. Mengimplementasikan verifier bebas-kesalahan untuk Hamiltonian Cycle $O(V)$, Subset Sum $O(|S|)$, dan CNF-SAT $O(\sum |C_j|)$ di Java 25.

---

## Fondasi teori & pembuktian

### 1. Decision problem vs optimization problem

Untuk mengklasifikasikan masalah ke dalam bahasa formal $L \subseteq \{0, 1\}^*$, masalah optimasi dikonversi menjadi pertanyaan Ya/Tidak dengan menyertakan parameter batas $k$:

- **Optimization (TSP):** Diberikan graf berbobot $G$, cari tur Hamiltonian dengan total bobot minimum.
- **Decision (TSP-DEC):** Diberikan graf berbobot $G$ dan batas $k$, apakah terdapat tur Hamiltonian dengan total bobot $\le k$?

Jika TSP-DEC dapat diselesaikan dalam waktu polinomial, maka nilai optimum TSP dapat ditemukan melalui binary search pada rentang bobot, sehingga $\text{P} = \text{NP}$ berdampak langsung pada masalah optimasi.

### 2. Formalisme kelas P, NP, dan co-NP

- **Kelas $\text{P}$:** Himpunan bahasa $L$ yang dapat diputuskan oleh algoritma deterministik dalam waktu $O(|x|^k)$ untuk suatu konstanta $k$.
- **Kelas $\text{NP}$ (Nondeterministic Polynomial Time):** Bahasa $L \in \text{NP}$ jika terdapat algoritma deterministik $V(x, c)$ (verifier) dan polinomial $p(\cdot)$ sedemikian sehingga:
  $$x \in L \iff \exists c \text{ dengan } |c| \le p(|x|) \text{ dan } V(x, c) = \text{true}$$
  dan $V(x, c)$ berjalan dalam waktu polinomial terhadap $|x|$.
- **Kelas $\text{co-NP}$:** Bahasa $L$ yang komplemennya $\overline{L} \in \text{NP}$ (artinya jawaban "Tidak" memiliki sertifikat pendek yang dapat diverifikasi cepat, misalnya contoh penyangkal pada tautologi).

```mermaid
flowchart TD
    Q1{"Apakah sertifikat solusi berukuran polinomial?"} -->|Tidak| R1["Di luar model verifier NP standar"]
    Q1 -->|Ya| Q2{"Apakah verifier V berjalan dalam O(n^k)?"}
    Q2 -->|Tidak| R2["Verifikasi terlalu mahal (bukan NP)"]
    Q2 -->|Ya| R3["Bahasa termasuk dalam kelas NP"]
```

### 3. Pembuktian verifier Hamiltonian Cycle $O(V)$

Diberikan matriks ketetanggaan $A \in \{0, 1\}^{V \times V}$ dan sertifikat $c = (v_0, v_1, \dots, v_{V-1})$:

1. Periksa panjang sertifikat $|c| = V$.
2. Gunakan larik boolean `visited` berukuran $V$ untuk memastikan setiap simpul $v_i \in [0, V-1]$ muncul tepat satu kali.
3. Periksa eksistensi setiap sisi $(v_i, v_{(i+1) \bmod V})$ pada $A$.

Setiap iterasi melakukan operasi $O(1)$ sebanyak $V$ kali, sehingga kompleksitas waktu verifikasi adalah $\Theta(V)$ dengan ruang tambahan $\Theta(V)$.

> [!IMPORTANT]
> **Di dunia nyata:** Prinsip verifikasi cepat dibanding pencarian sulit adalah fondasi kriptografi modern, zero-knowledge proof, dan SAT/SMT solver yang memancarkan bukti (UNSAT proof / witness) agar hasil optimasi atau verifikasi hardware dapat diaudit secara independen.

> [!WARNING]
> **Jebakan:** Jangan menganggap $\text{NP}$ berarti "Non-Polynomial". $\text{NP}$ berarti **Nondeterministic Polynomial** (dapat diverifikasi dalam waktu polinomial). Setiap masalah di $\text{P}$ otomatis berada di $\text{NP}$ ($\text{P} \subseteq \text{NP}$).

---

## Implementasi & pengujian (Java 25)

Project mandiri modul ini berada di [kode/pom.xml](kode/pom.xml):

- [PolynomialVerifiers.java](kode/src/main/java/com/handbook/dsa/complexity/PolynomialVerifiers.java): `verifyHamiltonianCycle`, `verifySubsetSum` (menggunakan `Math.addExact` untuk mencegah silent overflow `long`), dan `verifySatAssignment`.
- [PolynomialVerifiersTest.java](kode/src/test/java/com/handbook/dsa/complexity/PolynomialVerifiersTest.java): pengujian sertifikat valid, simpul duplikat, sisi penutup hilang, indeks duplikat, dan klausa CNF tidak terpenuhi.

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Bukti dan analisis

**Verifier HC.** Sertifikat adalah urutan `V` simpul. `visited[v]` menolak indeks ilegal atau duplikat; setelah V posisi terverifikasi, ada V simpul berbeda dari himpunan berukuran V, jadi semuanya muncul. Pemeriksaan edge berurutan dan edge penutup memastikan urutan membentuk siklus. Dengan adjacency matrix tiap cek edge O(1), total waktu Θ(V), tambahan ruang Θ(V). Bila input graf berupa edge list, klaim itu berubah: pencarian edge mungkin perlu Θ(E); kompleksitas harus menyebut encoding input.

## Latihan

Untuk cycle `0,2,1,3` pada matriks adjacency empat simpul, tentukan keputusan verifier jika edge `3→0` hilang. Lalu buktikan soundness (sertifikat diterima mengimplikasikan cycle valid) dan completeness (cycle valid memiliki sertifikat yang diterima). Apa batas ukuran sertifikat dalam encoding biner?

**Praktik:** implementasikan verifier tanpa mencari solusi; uji panjang salah, duplikat, indeks di luar rentang, edge penutup, dan penjumlahan Subset Sum overflow.

**Rujukan Java:** [`Math.addExact`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Math.html#addExact(long,long)) mencegah verifier menerima hasil penjumlahan yang ter-wrap.

Jawaban formal: [solusi modul 37](solusi/README.md).

## Ringkasan

- NP didefinisikan melalui sertifikat polynomial-size dan verifier deterministik polynomial-time.
- Verifier harus sound dan complete; kompleksitas runtime bergantung pada encoding input.
- Overflow dan indeks ilegal harus ditolak eksplisit agar sertifikat tak valid tidak diterima.

---

← [36 · Persistent & immutable data structures](../../bagian-6-string-geometri-dan-probabilistik/36-persistent-data-structures/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [38 · NP-Completeness & reduksi polinomial formal](../38-np-completeness-dan-reduksi/README.md) →
