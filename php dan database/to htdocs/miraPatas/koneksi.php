<?php
// Mengizinkan aplikasi Ionic Angular (localhost:8100) mengakses API PHP ini lintas domain (CORS)
header("Access-Control-Allow-Origin: *");

// Mengizinkan semua jenis header HTTP dikirim dari client (Ionic) ke server PHP
header("Access-Control-Allow-Headers: *");

// Membuka koneksi ke server MySQL lokal (host: localhost, user: root, password kosong, database: mira_patas_db)
$conn = new mysqli("localhost", "root", "", "mira_patas_db");

// Mengecek apakah koneksi gagal; jika gagal, hentikan script dan kirim pesan error berformat JSON
if ($conn->connect_error) {
  die(json_encode(["result" => "error", "message" => "Koneksi database gagal"]));
}
?>