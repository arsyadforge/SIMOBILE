# SIMOBILE – Aplikasi Kasir Toko Makmur Jaya

Repository: https://github.com/arsyadforge/SIMOBILE

---

## Cara Instalasi

### Prasyarat
- Node.js dan npm
- Ionic CLI: `npm install -g @ionic/cli`
- XAMPP (Apache dan MySQL)
- Git

### 1. Clone dan install dependensi
```bash
git clone https://github.com/arsyadforge/SIMOBILE.git
cd SIMOBILE
npm install
```

### 2. Import database
1. Nyalakan **Apache** dan **MySQL** di XAMPP.
2. Buka phpMyAdmin (`http://localhost/phpmyadmin`), pilih tab **Import**.
3. Pilih file `backend/dataMiraPatas.sql`, lalu klik **Import**.
   File ini membuat database `mira_patas_db` beserta seluruh tabel dan datanya.

### 3. Pasang REST API (PHP)
1. Salin folder `backend/miraPatas` ke `C:\xampp\htdocs\` sehingga menjadi `C:\xampp\htdocs\miraPatas\`.
2. Pastikan folder `C:\xampp\htdocs\miraPatas\images\` ada (tempat foto produk disimpan).
3. Cek `koneksi.php`: host `localhost`, user `root`, password kosong, database `mira_patas_db`. Sesuaikan bila MySQL di komputermu berbeda.
4. Uji di browser: `http://localhost/miraPatas/product.php` harus menampilkan daftar produk dalam format JSON.

### 4. Atur alamat API
Alamat API ada di `src/environments/environment.ts`:
```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost/miraPatas'
};
```
Ubah bila nama folder atau alamat server berbeda.

---

## Cara Menjalankan Aplikasi

### Mode pengembangan
Pastikan Apache dan MySQL di XAMPP menyala, lalu jalankan:
```bash
ionic serve
```
Buka `http://localhost:8100` (atau alamat yang tampil di terminal) dan login dengan salah satu akun berikut:

| Username | Password | Peran |
|---|---|---|
| `bumarni` | `bumarni123` | owner |
| `kasir_pusat` | `pusat123` | kasir |
| `kasir_cabang1` | `cabang111` | kasir |
| `kasir_cabang2` | `cabang222` | kasir |
| `user1` | `user111` | pelanggan |
| `user2` | `user222` | pelanggan |

### Mode PWA (install ke home screen dan uji offline)
Service worker hanya aktif pada build produksi:
```bash
ionic build --prod
npm run serve:pwa
```
Buka `http://localhost:8080`, lalu pasang aplikasi lewat ikon *Install* di address bar.

Untuk menguji mode offline: buka halaman **Produk** sekali dalam keadaan online (agar cache terisi), lalu matikan internet atau Apache dan muat ulang halaman. Daftar produk terakhir tetap tampil, dan data diperbarui otomatis saat koneksi kembali.

---

## Daftar Fitur yang Berhasil Diimplementasikan

### Fitur UTS

| No | Fitur | Keterangan |
|---|---|---|
| 1 | Navigasi Tab + Drawer | 4 tab (Dashboard, Produk, Keranjang, Transaksi) dibungkus drawer berisi menu, toggle Mode Gelap, Profile, dan Peta Cabang. Logout ada di halaman Profile |
| 2 | Dashboard | Jumlah produk, jumlah dan total transaksi hari ini, serta produk terlaris |
| 3 | Pencarian real-time | Daftar produk langsung terfilter saat mengetik (`ngModel`), tanpa tombol submit |
| 4 | Detail produk via route parameter | `/produk/detail/:id` menampilkan stok, harga beli, dan harga jual |
| 5 | Property dan event binding | Tombol "Simpan ke Keranjang" otomatis nonaktif bila stok = 0; gambar default untuk produk tanpa foto |
| 6 | Tambah dan edit produk (Reactive Form) | Validasi nama wajib, harga lebih dari 0, stok tidak negatif, dengan pesan error per field |
| 7 | Angular Service | Data dikelola di service terpisah (`Auth`, `ProdukData`, `Keranjang`, `Transaksi`, `Cabang`, `Dexieservice`) |
| 8 | Custom theme dan Dark Mode | Palet warna kustom dan toggle gelap/terang |
| 9 | Animasi | Animasi donut di drawer dan animasi saat produk masuk keranjang |
| 10 | Keranjang dan checkout | Total belanja otomatis, pilihan cabang, isian data pelanggan, dan konfirmasi transaksi |
| 11 | Riwayat transaksi | Daftar transaksi lengkap dengan tanggal, cabang, pelanggan, kasir, dan barang yang dibeli |
| + | Data dummy | 10 produk dengan variasi kategori, harga, dan stok |

### Fitur UAS

| No | Fitur | Keterangan |
|---|---|---|
| 1 | Integrasi Web Service | Produk, transaksi, cabang, dan login diambil dari REST API PHP + MySQL |
| 2 | Nested JSON | Riwayat transaksi berisi objek `pelanggan`, `kasir`, `cabang`, dan array `items`, ditampilkan dengan interface TypeScript |
| 3 | CRUD produk via API | Tambah, ubah, dan hapus produk tersimpan ke database |
| 4 | Local Storage | Pilihan tema, isi keranjang yang belum di-checkout, dan sesi login tidak hilang saat aplikasi ditutup |
| 5 | Camera Handling | Foto produk dari kamera atau galeri, preview, upload ke server, serta pesan jelas bila izin kamera ditolak |
| 6 | IndexedDB mode offline | Cache produk (Dexie) agar daftar produk terakhir tetap tampil saat offline, dan diperbarui otomatis saat koneksi kembali |
| 7 | PWA | Manifest, ikon, dan service worker; aplikasi dapat di-install ke home screen |
| 8 | Peta cabang (Leaflet) | 3 marker cabang; klik marker menampilkan nama, alamat, dan jam operasional |
| + | Loading dan error | Indikator loading dan pesan error pada pemanggilan API |
