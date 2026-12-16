<?php
include 'koneksi.php';

extract($_POST);

$stmt = $conn->prepare(
  "INSERT INTO transaksi (cabang_id, user_id, tanggal, pelanggan_nama, pelanggan_telepon, total) VALUES (?, ?, NOW(), ?, ?, ?)"
);
$stmt->bind_param("iissi", $cabang_id, $user_id, $pelanggan_nama, $pelanggan_telepon, $total);

if ($stmt->execute()) {
  $transaksi_id = $conn->insert_id;
  $daftar_item = json_decode($items, true);

  if (is_array($daftar_item)) {
    $stmt_item = $conn->prepare(
      "INSERT INTO transaksi_item (transaksi_id, produk_id, nama, jumlah, harga) VALUES (?, ?, ?, ?, ?)"
    );
    $stmt_stok = $conn->prepare(
      "UPDATE produk SET stok = stok - ?, terjual = terjual + ? WHERE id = ?"
    );

    foreach ($daftar_item as $item) {
      $produk_id = (int)$item['id'];
      $nama      = $item['nama'];
      $jumlah    = (int)$item['jumlah'];
      $harga     = (int)$item['harga'];

      $stmt_item->bind_param("iisii", $transaksi_id, $produk_id, $nama, $jumlah, $harga);
      $stmt_item->execute();

      $stmt_stok->bind_param("iii", $jumlah, $jumlah, $produk_id);
      $stmt_stok->execute();
    }

    $stmt_item->close();
    $stmt_stok->close();
  }

  $arr = ["result" => "success", "id" => $transaksi_id];
} else {
  $arr = ["result" => "error", "message" => "Gagal menyimpan transaksi: " . $stmt->error];
}

echo json_encode($arr);
$stmt->close();
$conn->close();
?>