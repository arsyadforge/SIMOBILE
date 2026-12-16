<?php
// Memanggil koneksi.php untuk menghubungkan ke database mira_patas_db dan mengaktifkan header CORS
include 'koneksi.php';

// Mengambil parameter 'id' dari URL (contoh: product_detail.php?id=1) dan mengubahnya ke integer
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

// Mengambil 1 baris data produk yang sesuai dengan id yang diminta
$result = $conn->query("SELECT * FROM produk WHERE id=$id");
$data = $result->fetch_assoc();

// Jika data produk ditemukan, ubah kolom angka dari string MySQL menjadi integer (sesuai tipe number di TypeScript)
if ($data) {
  $data['id'] = (int)$data['id'];
  $data['stok'] = (int)$data['stok'];
  $data['hargaBeli'] = (int)$data['hargaBeli'];
  $data['harga'] = (int)$data['harga'];
  $data['terjual'] = (int)$data['terjual'];
}

// Mengirim 1 objek JSON produk ke aplikasi Angular (atau null jika id tidak ditemukan)
echo json_encode($data);

// Menutup koneksi database
$conn->close();
?>