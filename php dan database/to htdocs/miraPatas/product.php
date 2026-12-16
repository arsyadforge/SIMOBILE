<?php
// Memanggil koneksi.php agar variabel koneksi $conn dan header CORS aktif
include 'koneksi.php';

// Mengambil seluruh data dari tabel produk diurutkan berdasarkan id
$result = $conn->query("SELECT * FROM produk ORDER BY id");
$data = array();
if ($result->num_rows > 0) {
  while ($row = $result->fetch_assoc()) {
    // Mengonversi kolom angka dari string MySQL menjadi integer agar sesuai tipe number di TypeScript
    $row['id'] = (int)$row['id'];
    $row['stok'] = (int)$row['stok'];
    $row['hargaBeli'] = (int)$row['hargaBeli'];
    $row['harga'] = (int)$row['harga'];
    $row['terjual'] = (int)$row['terjual'];
    $data[] = $row;
  }
}
// Mengirim daftar produk dalam format JSON ke Angular
echo json_encode($data);
$conn->close();
?>