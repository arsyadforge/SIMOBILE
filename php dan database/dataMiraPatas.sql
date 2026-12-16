CREATE DATABASE IF NOT EXISTS mira_patas_db;
USE mira_patas_db;

CREATE TABLE `produk` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `kategori` varchar(50) NOT NULL DEFAULT 'Lainnya',
  `stok` int NOT NULL DEFAULT 0,
  `hargaBeli` int NOT NULL,
  `harga` int NOT NULL,
  `gambar` varchar(300) NOT NULL DEFAULT '',
  `terjual` int NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
);

INSERT INTO `produk` (`nama`,`kategori`,`stok`,`hargaBeli`,`harga`,`gambar`,`terjual`) VALUES
('Beras','Sembako',10,17000,20000,'assets/img/beras.jpg',14),
('Minyak','Sembako',15,15500,18000,'assets/img/minyak.jpg',32),
('Gula','Sembako',20,14500,17000,'assets/img/gula.jpg',21),
('Mie','Makanan Instan',30,2800,3500,'assets/img/mie.jpg',63),
('Teh','Minuman',12,6500,8000,'assets/img/teh.jpg',18),
('Kopi','Minuman',10,10000,12000,'assets/img/kopi.jpg',25),
('Tepung','Sembako',0,10000,12000,'assets/img/def.jpg',9),
('Jajan','Snack',0,3500,5000,'assets/img/def.jpg',11),
('Telur','Sembako',18,26000,30000,'assets/img/def.jpg',16),
('Sabun','Kebersihan',30,3000,4500,'assets/img/def.jpg',7);

CREATE TABLE `cabang` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `alamat` varchar(200) NOT NULL,
  `jamOperasional` varchar(50) NOT NULL,
  `lat` double NOT NULL,
  `lng` double NOT NULL,
  PRIMARY KEY (`id`)
);

INSERT INTO `cabang` (`nama`,`alamat`,`jamOperasional`,`lat`,`lng`) VALUES
('Toko Makmur Jaya - Pusat','Jl. Raya Kali Rungkut, Kali Rungkut, Kec. Rungkut, Surabaya, Jawa Timur 60293','07.00 - 21.00',-7.320733457798203, 112.76430872165767),
('Toko Makmur Jaya - Cabang 1','Jl. Tenggilis Mejoyo, Kali Rungkut, Kec. Rungkut, Surabaya, Jawa Timur 60293','07.00 - 21.00',-7.321198865962366, 112.76711861629231),
('Toko Makmur Jaya - Cabang 2','Jl. Tenggilis Mejoyo Blk. AN No.20, Kali Rungkut, Kec. Rungkut, Surabaya, Jawa Timur 60293','08.00 - 20.00',-7.319290402791418, 112.76694509414521);

CREATE TABLE `user` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `no_telepon` varchar(20) NOT NULL DEFAULT '',
  `role` enum('admin','kasir','pelanggan') NOT NULL DEFAULT 'kasir',
  `cabang_id` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_username` (`username`),
  UNIQUE KEY `uq_user_email` (`email`),
  KEY `fk_user_cabang` (`cabang_id`),
  CONSTRAINT `fk_user_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE SET NULL
);

INSERT INTO `user` (`nama`, `username`, `email`, `password`, `no_telepon`, `role`, `cabang_id`) VALUES
('Bu Marni', 'bumarni', 'marni@makmurjaya.com', 'bumarni123', '081234567801', 'owner', NULL),
('Kasir Pusat', 'kasir_pusat', 'kasir.pusat@makmurjaya.com', 'pusat123', '081234567802', 'kasir', 1),
('Kasir Cabang 1', 'kasir_cabang1', 'kasir.cbg1@makmurjaya.com', 'cabang111', '081234567803', 'kasir', 2),
('Kasir Cabang 2', 'kasir_cabang2', 'kasir.cbg2@makmurjaya.com', 'cabang222', '081234567804', 'kasir', 3),
('User1', 'user1', 'user1@gmail.com', 'user111', '081234567805', 'pelanggan', NULL),
('User2', 'user2', 'user2@gmail.com', 'user222', '081234567806', 'pelanggan', NULL);

CREATE TABLE `transaksi` (
  `id` int NOT NULL AUTO_INCREMENT,
  `cabang_id` int DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  `tanggal` datetime NOT NULL,
  `pelanggan_nama` varchar(100) NOT NULL DEFAULT 'Umum',
  `pelanggan_telepon` varchar(20) NOT NULL DEFAULT '',
  `total` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_transaksi_cabang` (`cabang_id`),
  KEY `fk_transaksi_user` (`user_id`),
  CONSTRAINT `fk_transaksi_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_transaksi_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE SET NULL
);

CREATE TABLE `transaksi_item` (
  `id` int NOT NULL AUTO_INCREMENT,
  `transaksi_id` int NOT NULL,
  `produk_id` int NOT NULL,
  `nama` varchar(100) NOT NULL,
  `jumlah` int NOT NULL,
  `harga` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_item_transaksi` (`transaksi_id`),
  KEY `fk_item_produk` (`produk_id`),
  CONSTRAINT `fk_item_transaksi` FOREIGN KEY (`transaksi_id`) REFERENCES `transaksi` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_item_produk` FOREIGN KEY (`produk_id`) REFERENCES `produk` (`id`) ON DELETE RESTRICT
);



INSERT INTO transaksi (id, cabang_id, user_id, tanggal, pelanggan_nama, pelanggan_telepon, total)
VALUES
(1, 1, 1, '2026-12-11 15:12:00', 'Budi Santoso', '081234567890', 33500),
(2, 2, 1, '2026-12-11 15:12:00', 'Siti Aminah', '089876543210', 38000),
(3, 3, 1, '2026-12-10 15:12:00', 'Andi Wijaya', '085612345678', 36000),
(4, 1, 1, '2026-12-11 15:12:00', 'Dewi Lestari', '081398765432', 20000);

INSERT INTO transaksi_item (transaksi_id, produk_id, nama, jumlah, harga)
VALUES
(1, 4, 'Mie', 5, 3500),
(1, 5, 'Teh', 2, 8000),
(2, 1, 'Beras', 1, 20000),
(2, 2, 'Minyak', 1, 18000),
(3, 6, 'Kopi', 3, 12000),
(4, 1, 'Beras', 1, 20000);