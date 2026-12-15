// Component, OnInit, OnDestroy = dasar halaman; ChangeDetectorRef = untuk markForCheck (materi Week 9, Angular zoneless)
import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
// Service API produk (Observable + subscribe, seperti materi Week 8)
import { ProdukApi } from '../services/produk-api';
// Service Dexie + interface Produk (materi Week 11)
import { Dexieservice, Produk } from '../services/dexieservice';
// Service keranjang (tidak berubah)
import { Keranjang } from '../services/keranjang';
// Controller animasi Ionic (tidak berubah)
import { AnimationController } from '@ionic/angular/lazy';

@Component({
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
  standalone: false,
})
export class ProdukPage implements OnInit, OnDestroy {
  // Seluruh produk
  products: Produk[] = [];
  // Produk dikelompokkan 3 per baris untuk grid
  productRows: Produk[][] = [];

  // Teks pencarian
  searchTerm: string = '';

  // true selama menunggu server -> menampilkan loading indicator
  loading: boolean = false;
  // Pesan error untuk pengguna (kosong = tidak ada error)
  errorMsg: string = '';
  // true bila daftar yang tampil berasal dari cache IndexedDB (mode offline)
  dariCache: boolean = false;
  // Status koneksi saat ini (nilai awal dari browser)
  online: boolean = navigator.onLine;

  // Dipanggil browser saat internet KEMBALI: ini sinkronisasi otomatis (ambil data terbaru lalu perbarui cache)
  private saatOnline = () => {
    // tandai online
    this.online = true;
    // muat ulang dari server; hasilnya otomatis disimpan ulang ke IndexedDB
    this.muatProduk();
    // beri tahu Angular agar layar diperbarui
    this.cdr.markForCheck();
  };

  // Dipanggil browser saat internet PUTUS
  private saatOffline = () => {
    // tandai offline
    this.online = false;
    // beri tahu Angular agar banner offline muncul
    this.cdr.markForCheck();
  };

  // Menyuntikkan semua service yang dibutuhkan
  constructor(
    private produkApi: ProdukApi,
    private dex: Dexieservice,
    private keranjangService: Keranjang,
    private animationCtrl: AnimationController,
    private cdr: ChangeDetectorRef
  ) { }

  // Dijalankan sekali saat halaman dibuat
  ngOnInit() {
    // Mendengarkan event koneksi kembali
    window.addEventListener('online', this.saatOnline);
    // Mendengarkan event koneksi putus
    window.addEventListener('offline', this.saatOffline);
  }

  // Dijalankan setiap halaman akan tampil (termasuk kembali dari form Tambah/Edit)
  ionViewWillEnter() {
    // Muat ulang agar hasil tambah/ubah ikut terbaca
    this.muatProduk();
  }

  // Dijalankan saat halaman dihancurkan
  ngOnDestroy() {
    // Lepas listener agar tidak menumpuk
    window.removeEventListener('online', this.saatOnline);
    window.removeEventListener('offline', this.saatOffline);
  }

  // Memuat produk dari server; bila gagal, pakai cache IndexedDB
  muatProduk() {
    // Nyalakan loading indicator
    this.loading = true;
    // Bersihkan error lama
    this.errorMsg = '';
    // Panggil API lalu subscribe (seperti pastaList().subscribe di materi)
    this.produkApi.produkList().subscribe({
      // Berhasil mendapat jawaban dari server
      next: (data: any) => {
        // product.php mengirim array; objek berarti server membalas error (mis. koneksi database gagal)
        if (!Array.isArray(data)) {
          // tampilkan pesan dari server
          this.errorMsg = data?.message || 'Server mengirim data yang tidak valid.';
          // matikan loading
          this.loading = false;
          // perbarui layar
          this.cdr.markForCheck();
          // berhenti
          return;
        }
        // Simpan data terbaru ke IndexedDB sebagai cache (materi Week 11)
        this.dex.simpanSemuaProduk(data);
        // Tampilkan data dari server
        this.tampilkan(data, false);
      },
      // Gagal (offline / server mati / timeout)
      error: () => {
        // Ambil cache terakhir dari IndexedDB
        this.dex.getAllProduk().then(cache => {
          // Ada cache -> tampilkan sebagai mode offline
          if (cache.length > 0) {
            this.tampilkan(cache, true);
          } else {
            // Tidak ada cache sama sekali -> pesan error yang jelas
            this.errorMsg = 'Tidak ada koneksi internet dan belum ada data produk tersimpan. Hubungkan ke internet lalu coba lagi.';
            // matikan loading
            this.loading = false;
            // perbarui layar
            this.cdr.markForCheck();
          }
        });
      }
    });
  }

  // Menampilkan daftar produk di layar (dipakai untuk data server maupun cache)
  tampilkan(data: Produk[], dariCache: boolean) {
    // Simpan daftar
    this.products = data;
    // Catat sumber data
    this.dariCache = dariCache;
    // Beri nilai awal jumlah = 0 untuk tombol +/-
    for (let i = 0; i < this.products.length; i++) {
      // hanya bila belum diisi
      if (this.products[i].jumlah === undefined) {
        // jumlah awal 0
        this.products[i].jumlah = 0;
      }
    }
    // Kelompokkan 3 per baris
    this.productRows = this.chunkArray(this.products, 3);
    // Matikan loading
    this.loading = false;
    // Beri tahu Angular agar layar diperbarui (wajib pada Angular zoneless)
    this.cdr.markForCheck();
  }

  // Memecah array menjadi potongan berukuran chunkSize (untuk grid 3 kolom)
  chunkArray(arr: Produk[], chunkSize: number): Produk[][] {
    // wadah hasil
    const result: Produk[][] = [];
    // loncat sebesar chunkSize
    for (let i = 0; i < arr.length; i += chunkSize) {
      // ambil satu potongan
      result.push(arr.slice(i, i + chunkSize));
    }
    // kembalikan semua baris
    return result;
  }

  // Menambah jumlah (maksimal sebesar stok)
  tambahJumlah(product: Produk) {
    // jumlah tak boleh melebihi stok
    if ((product.jumlah ?? 0) < product.stok) {
      // naikkan 1
      product.jumlah = (product.jumlah ?? 0) + 1;
    }
  }

  // Mengurangi jumlah (minimal 0)
  kurangJumlah(product: Produk) {
    // jumlah tak boleh negatif
    if ((product.jumlah ?? 0) > 0) {
      // turunkan 1
      product.jumlah = (product.jumlah ?? 0) - 1;
    }
  }

  // Memasukkan produk ke keranjang
  simpanKeKeranjang(product: Produk) {
    // jumlah wajib > 0
    if ((product.jumlah ?? 0) <= 0) {
      // beri peringatan
      alert('Jumlah produk harus lebih dari 0.');
      // hentikan
      return;
    }

    // harga yang dikirim = harga jual
    this.keranjangService.tambahItem(product.id, product.nama, product.jumlah!, product.harga);

    // animasi kartu
    this.animasiMasukKeranjang(product.id);

    // stok di layar berkurang (pengurangan stok permanen ke server dikerjakan saat checkout)
    product.stok -= product.jumlah!;
    // reset jumlah
    product.jumlah = 0;
  }

  // Filter pencarian berdasarkan nama
  filterProducts() {
    // kata kunci huruf kecil tanpa spasi pinggir
    const keyword = this.searchTerm.toLowerCase().trim();

    // saring produk yang namanya memuat kata kunci
    const filtered = this.products.filter(product =>
      product.nama.toLowerCase().includes(keyword)
    );

    // Memecah hasil filter ke dalam baris grid
    this.productRows = this.chunkArray(filtered, 3);
  }

  // Animasi kartu saat masuk keranjang (tidak berubah)
  animasiMasukKeranjang(p_id: number) {
    // cari elemen kartu berdasarkan id
    const kartu = document.querySelector('#produk-' + p_id) as HTMLElement;

    // buat animasi membesar lalu kembali
    const animation = this.animationCtrl
      .create()
      .addElement(kartu)
      .duration(500)
      .easing('ease-in-out')
      .keyframes([
        { offset: 0, transform: 'scale(1)', opacity: '1' },
        { offset: 0.5, transform: 'scale(1.1)', opacity: '0.7' },
        { offset: 1, transform: 'scale(1)', opacity: '1' },
      ]);

    // jalankan
    animation.play();
  }
}