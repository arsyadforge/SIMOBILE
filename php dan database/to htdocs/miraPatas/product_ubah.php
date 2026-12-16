<?php
// Memanggil koneksi.php untuk menghubungkan ke database mira_patas_db dan mengaktifkan header CORS
include 'koneksi.php';

// Mengekstrak seluruh data POST dari Angular menjadi variabel ($id, $nama, $kategori, $stok, $hargaBeli, $harga, $gambar)
extract($_POST);

// Menyiapkan query UPDATE menggunakan prepared statement untuk mencegah SQL Injection (Materi Week 9)
$stmt = $conn->prepare("UPDATE produk SET nama=?, kategori=?, stok=?, hargaBeli=?, harga=?, gambar=? WHERE id=?");

// Mengikat tipe dan nilai parameter: s = string (nama, kategori, gambar), i = integer (stok, hargaBeli, harga, id)
$stmt->bind_param("ssiiisi", $nama, $kategori, $stok, $hargaBeli, $harga, $gambar, $id);

// Menjalankan query UPDATE dan menyiapkan respons JSON keberhasilan atau kegagalan
if ($stmt->execute()) {
  $arr = ["result" => "success"];
} else {
  $arr = ["result" => "error", "message" => "Gagal ubah data"];
}

// Mengirim respons JSON ke aplikasi Ionic Angular
echo json_encode($arr);

// Menutup statement dan koneksi database
$stmt->close();
$conn->close();
?>