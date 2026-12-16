<?php
// Memanggil koneksi.php agar variabel koneksi $conn dan header CORS aktif
include 'koneksi.php';

// Mengambil seluruh data dari tabel cabang diurutkan berdasarkan id
$result = $conn->query("SELECT * FROM cabang ORDER BY id");
$data = array();
if ($result->num_rows > 0) {
  while ($row = $result->fetch_assoc()) {
    $row['id'] = (int)$row['id'];
    $row['lat'] = (float)$row['lat'];
    $row['lng'] = (float)$row['lng'];
    $data[] = $row;
  }
}
echo json_encode($data);
$conn->close();
?>