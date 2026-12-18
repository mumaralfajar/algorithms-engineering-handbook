# Solusi Modul 26

## Pembahasan latihan

1. Graf awal menghasilkan `[0,1,2,3]`. Setelah `3→1`, simpul 1,2,3 tersisa karena siklus `1→3→1`; Kahn tidak dapat mengeluarkan semuanya.
2. Root articulation iff punya ≥2 anak DFS. Non-root u articulation jika ada anak v dengan `low[v]≥tin[u]`, karena subtree v tidak dapat mencapai ancestor u tanpa melewati u.
