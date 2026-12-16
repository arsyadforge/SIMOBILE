<?php
// Memanggil koneksi.php untuk menghubungkan ke database mira_patas_db dan mengaktifkan header CORS
include 'koneksi.php';

// Mengambil parameter 'id' dari request POST (Angular) atau GET (jika dites lewat URL)
extract($_POST);
if (!isset($id) && isset($_GET['id'])) {
  $id = $_GET['id'];
}
$id = (int)$id;

// Menyiapkan query DELETE menggunakan prepared statement untuk mencegah SQL Injection (Materi Week 9)
$stmt = $conn->prepare("DELETE FROM produk WHERE id=?");

// Mengikat tipe parameter i (integer) untuk nilai $id produk yang akan dihapus
$stmt->bind_param("i", $id);

// Menjalankan query DELETE dan menyiapkan respons JSON keberhasilan atau kegagalan
if ($stmt->execute()) {
  $arr = ["result" => "success"];
} else {
  $arr = ["result" => "error", "message" => "Gagal hapus data"];
}

// Mengirim respons JSON ke aplikasi Ionic Angular
echo json_encode($arr);

// Menutup statement dan koneksi database
$stmt->close();
$conn->close();
?>