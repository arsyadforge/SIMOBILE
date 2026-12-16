<?php
// Memanggil koneksi.php untuk menghubungkan ke database mira_patas_db dan mengaktifkan header CORS
include 'koneksi.php';

// Mengekstrak seluruh data POST dari Angular menjadi variabel ($nama, $kategori, $stok, $hargaBeli, $harga, $gambar)
extract($_POST);

// Menyiapkan query INSERT menggunakan prepared statement untuk mencegah SQL Injection (Materi Week 9)
$stmt = $conn->prepare(
  "INSERT INTO produk (nama, kategori, stok, hargaBeli, harga, gambar) VALUES (?, ?, ?, ?, ?, ?)"
);

// Mengikat tipe dan nilai parameter: s = string (nama, kategori, gambar), i = integer (stok, hargaBeli, harga)
$stmt->bind_param("ssiiis", $nama, $kategori, $stok, $hargaBeli, $harga, $gambar);

// Menjalankan query dan mengembalikan respons JSON keberhasilan beserta ID produk baru
if ($stmt->execute()) {
  $arr = ["result" => "success", "id" => $conn->insert_id];
} else {
  $arr = ["result" => "error", "message" => "Gagal simpan data"];
}

echo json_encode($arr);

// Menutup statement dan koneksi database
$stmt->close();
$conn->close();
?>