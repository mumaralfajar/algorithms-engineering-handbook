# Solusi latihan P07

## 1. Banyak query keanggotaan

50 juta query terhadap 10 juta ID membuat hash set kandidat kuat pada ketiga
bahasa: `HashSet<int>` di C#, `HashSet<Integer>` di Java, dan `Set<number>`
di TypeScript. Biaya build ekspektasi $O(n)$, query ekspektasi $O(q)$ total,
dan memori $O(n)$; risiko memori tinggi khususnya pada representasi boxed.
Ukur peak heap, waktu build, throughput query, distribusi hit/miss, collision
atau perilaku nilai yang sebenarnya, serta $p_{99}$. Alternatif bitmap atau
array terindeks dapat dipertimbangkan bila domain ID rapat dan terbatas.

## 2. Metrik dan risiko p99

Metrik yang relevan antara lain throughput, median dan $p_{99}$ latency,
serta peak memory/allocations. Risiko yang perlu diuji: pause GC atau
alokasi sementara pada tail latency dan contention/false sharing atau
hot-key pada operasi paralel. Benchmark harus memakai distribusi beban
representatif, warm-up, dan pengulangan pada runtime produksi. Mengukur
$r$ request dengan pencatatan latency memerlukan setidaknya $O(r)$ kerja dan
penyimpanan sampel dapat berukuran $O(r)$.
