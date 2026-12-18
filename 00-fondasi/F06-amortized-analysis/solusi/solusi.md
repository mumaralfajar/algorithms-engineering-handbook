# Solusi latihan F06

## 1. Accounting untuk stack

Kenakan biaya amortized 2 pada `PUSH`: satu unit membayar push aktual dan satu
unit menjadi kredit pada item yang baru masuk. `POP` dan `MULTIPOP(k)`
menghabiskan satu kredit dari setiap item yang dikeluarkan; item hanya dapat
dikeluarkan sekali, sehingga kredit selalu tersedia. Biaya aktual push/pop
masing-masing satu, dan multipop mengeluarkan paling banyak item yang pernah
di-push. Untuk $n$ operasi, total biaya aktual paling banyak $O(n)$,
maka amortized per operasi $O(1)$. Menelusuri tiap item/operasi memberi
$O(n)$ total waktu untuk urutan itu.

## 2. Ekspansi dengan tambahan tetap

Dengan kapasitas bertambah 100, resize ke-$j$ menyalin kira-kira $100j$
elemen. Setelah $k=\Theta(n/100)$ resize, total salinan
$100(1+2+\cdots+k)=\Theta(k^2)=\Theta(n^2)$; dibagi $n$ operasi,
amortized `push` menjadi $\Theta(n)$, bukan $O(1)$. Menyalin semua elemen
tiap resize menghasilkan kerja kuadrat sepanjang $n$ push.

## 3. Histeresis quarter-shrink

Misalkan kapasitas $m$, jumlah item $q$, dan faktor isi $\alpha=q/m$.
Untuk `INSERT` tanpa ekspansi, jika kedua keadaan berada di bawah $1/2$,
$\Phi$ turun satu; jika melewati ambang $1/2$, nilainya berpindah dari
$m/2-q=1$ menjadi $2(q+1)-m=0$. Jika kedua keadaan di atas $1/2$, $\Phi$
naik dua. Maka biaya aktual satu ditambah perubahan potensial selalu
konstan. Untuk `DELETE` tanpa penyusutan, di atas $1/2$ potensial turun dua;
ketika melewati ke bawah $1/2$, potensial berpindah dari nol ke satu; dan
di bawah ambang potensial naik satu. Biaya amortized juga konstan. Tepat
setelah shrink, kapasitas menjadi $m/2$ dan jumlah item mendekati $m/4$,
sehingga faktor isi mendekati $1/2$. Untuk ekspansi berikutnya harus
menambah $\Theta(m)$ item; untuk shrink berikutnya harus menghapus
$\Theta(m)$ item. Jarak antarkerja resize ini membayar biaya salin
$\Theta(m)$, mencegah thrashing dan memberi $O(1)$ amortized per operasi.
Memeriksa perubahan potensial satu operasi adalah $O(1)$; penyalinan satu
resize sendiri tetap $\Theta(m)$.
