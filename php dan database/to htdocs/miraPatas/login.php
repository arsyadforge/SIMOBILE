<?php
// Memanggil koneksi.php agar variabel koneksi $conn dan header CORS aktif
include 'koneksi.php';

// Mengambil parameter POST dari Angular (atau JSON jika dikirim via raw JSON)
$input = json_decode(file_get_contents("php://input"), true);
$username = trim($_POST['username'] ?? $input['username'] ?? '');
$password = trim($_POST['password'] ?? $input['password'] ?? '');

if ($username === '' || $password === '') {
    echo json_encode(["result" => "error", "message" => "Username dan password wajib diisi"]);
    $conn->close();
    exit();
}

// Mengecek kecocokan username/email dan password dengan prepared statement
$stmt = $conn->prepare("
  SELECT u.id, u.nama, u.username, u.email, u.no_telepon, u.role, u.cabang_id, c.nama AS nama_cabang
  FROM user u
  LEFT JOIN cabang c ON u.cabang_id = c.id
  WHERE (u.username = ? OR u.email = ?) AND u.password = ?
  LIMIT 1
");
$stmt->bind_param("sss", $username, $username, $password);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();
    $row['id'] = (int) $row['id'];
    $row['cabang_id'] = $row['cabang_id'] !== null ? (int) $row['cabang_id'] : null;

    echo json_encode([
        "result" => "success",
        "fullname" => $row['nama'],
        "user" => $row
    ]);
} else {
    echo json_encode([
        "result" => "error",
        "message" => "Username atau password salah"
    ]);
}

$stmt->close();
$conn->close();
?>