# Solusi Modul 30

## Pembahasan latihan

1. Kirim 2 melalui s-a-t, 1 melalui s-a-b-t, dan 2 melalui s-b-t. Nilai flow=5; cut `{s}|{a,b,t}` berkapasitas 3+2=5, jadi optimal.
2. Reverse edge merepresentasikan pembatalan sebagian flow agar augmentasi berikutnya dapat mengubah pilihan jalur sebelumnya. Tanpanya algoritma dapat terjebak pada flow bukan maksimum.
3. *Unit network* mensyaratkan tiap vertex non-terminal memiliki tepat satu edge masuk atau tepat satu edge keluar; reduksi bipartite matching memiliki struktur ini dan batasnya Dinic $O(E\sqrt{V})$. Untuk graph umum yang hanya memiliki kapasitas edge satuan, batasnya $O(E\sqrt{E})$. Batas standard Dinic juga mengasumsikan current-arc pointer: pointer maju monoton dalam tiap fase level graph. Tanpanya DFS dapat mengulang scan edge buntu/jenuh; kebenaran hasil tidak serta-merta hilang, tetapi kedua analisis batas itu tidak otomatis berlaku dan tidak boleh diganti klaim eksponensial tanpa pembuktian.
