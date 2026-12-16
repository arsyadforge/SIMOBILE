<?php
// Memanggil file koneksi.php agar variabel $conn dapat digunakan
include "koneksi.php";

// Query utama (induk) untuk mengambil seluruh data transaksi diurutkan dari yang terbaru
$sql = "SELECT * FROM transaksi ORDER BY tanggal DESC";
$result = $conn->query($sql);

// Menyiapkan array kosong untuk menampung hasil akhir JSON
$data = array();

if ($result && $result->num_rows > 0) {
  // Melakukan perulangan untuk setiap baris data transaksi
  while ($row = $result->fetch_assoc()) {
    $trx_id = $row['id'];
    $user_id = $row['user_id'];
    $cabang_id = $row['cabang_id'];

    // 1. Membuat Nested Object 'pelanggan' di dalam objek transaksi
    $row['pelanggan'] = array(
      "nama" => $row['pelanggan_nama'],
      "telepon" => $row['pelanggan_telepon']
    );

    // 2. Mengambil data kasir dari tabel 'user' berdasarkan user_id menjadi Nested Object 'kasir'
    $kasir = null;
    if ($user_id) {
      $res_user = $conn->query("SELECT id, nama, username, role FROM user WHERE id = $user_id");
      if ($res_user && $res_user->num_rows > 0) {
        $kasir = $res_user->fetch_assoc();
      }
    }
    $row['kasir'] = $kasir;

    // 3. Mengambil data cabang dari tabel 'cabang' berdasarkan cabang_id menjadi Nested Object 'cabang'
    $cabang = null;
    if ($cabang_id) {
      $res_cabang = $conn->query("SELECT id, nama, alamat FROM cabang WHERE id = $cabang_id");
      if ($res_cabang && $res_cabang->num_rows > 0) {
        $cabang = $res_cabang->fetch_assoc();
      }
    }
    $row['cabang'] = $cabang;

    // 4. Query anak untuk mengambil daftar barang yang dibeli dari tabel 'transaksi_item'
    $sql_item = "SELECT * FROM transaksi_item WHERE transaksi_id = $trx_id";
    $res_item = $conn->query($sql_item);
    $items = array();
    if ($res_item && $res_item->num_rows > 0) {
      while ($row_item = $res_item->fetch_assoc()) {
        $items[] = $row_item;
      }
    }
    // Memasukkan array barang ke properti 'items' (Nested Array di dalam transaksi)
    $row['items'] = $items;

    // Menambahkan transaksi lengkap (beserta data bersarangnya) ke array utama $data
    $data[] = $row;
  }
}

// Mengubah array PHP menjadi teks format JSON agar bisa dibaca oleh Angular
echo json_encode($data);

// Menutup koneksi database setelah selesai
$conn->close();
?>