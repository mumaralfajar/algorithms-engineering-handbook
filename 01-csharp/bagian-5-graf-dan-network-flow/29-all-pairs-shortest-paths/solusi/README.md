# Solusi Modul 29

## Pembahasan latihan

1. Jarak langsung 5, lewat 1 menjadi 4−2=2; nilai baru `dist[0,2]=2`.
2. Johnson lazimnya lebih sesuai untuk graf sparse (sekitar O(VE+V² log V) dengan heap), sedangkan Floyd–Warshall Θ(V³). Johnson mensyaratkan tidak ada siklus negatif; Bellman–Ford membangun potensial.
