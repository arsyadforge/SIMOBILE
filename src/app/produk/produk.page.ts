import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ProdukData } from '../services/produk-data';
import { ProdukApi } from '../services/produk-api';
import { Dexieservice, Produk } from '../services/dexieservice';
import { Keranjang } from '../services/keranjang';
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

  // Dipanggil browser saat internet KEMBALI: sinkronisasi otomatis ke server & perbarui cache
  private saatOnline = () => {
    this.online = true;
    this.muatProduk();
    this.cdr.markForCheck();
  };

  // Dipanggil browser saat internet PUTUS
  private saatOffline = () => {
    this.online = false;
    this.cdr.markForCheck();
  };

  constructor(
    private produkService: ProdukData,
    private produkApi: ProdukApi,
    private dex: Dexieservice,
    private keranjangService: Keranjang,
    private animationCtrl: AnimationController,
    private cdr: ChangeDetectorRef
  ) {}

  // Dijalankan sekali saat halaman dibuat
  ngOnInit() {
    window.addEventListener('online', this.saatOnline);
    window.addEventListener('offline', this.saatOffline);
  }

  // Dijalankan setiap halaman akan tampil (termasuk kembali dari form Tambah/Edit)
  ionViewWillEnter() {
    this.muatProduk();
    this.cdr.detectChanges();
  }

  // Dijalankan saat halaman dihancurkan
  ngOnDestroy() {
    window.removeEventListener('online', this.saatOnline);
    window.removeEventListener('offline', this.saatOffline);
  }

  // Memuat produk dari server; bila gagal, pakai cache IndexedDB
  muatProduk() {
    this.loading = true;
    this.errorMsg = '';

    this.produkApi.produkList().subscribe({
      next: (data: any) => {
        if (!Array.isArray(data)) {
          this.errorMsg = data?.message || 'Server mengirim data yang tidak valid.';
          this.loading = false;
          this.cdr.markForCheck();
          return;
        }
        // Simpan data terbaru ke IndexedDB sebagai cache
        this.dex.simpanSemuaProduk(data);
        // Tampilkan data dari server
        this.tampilkan(data, false);
      },
      error: () => {
        // Ambil cache terakhir dari IndexedDB saat offline / server mati
        this.dex.getAllProduk().then((cache) => {
          if (cache.length > 0) {
            this.tampilkan(cache, true);
          } else {
            this.errorMsg =
              'Tidak ada koneksi internet dan belum ada data produk tersimpan. Hubungkan ke internet lalu coba lagi.';
            this.loading = false;
            this.cdr.markForCheck();
          }
        });
      },
    });
  }

  // Menampilkan daftar produk di layar (dipakai untuk data server maupun cache)
  tampilkan(data: Produk[], dariCache: boolean) {
    this.products = data;
    this.dariCache = dariCache;

    for (let i = 0; i < this.products.length; i++) {
      this.products[i].id = Number(this.products[i].id);
      this.products[i].stok = Number(this.products[i].stok);
      this.products[i].hargaBeli = Number(this.products[i].hargaBeli);
      this.products[i].harga = Number(this.products[i].harga);
      if (this.products[i].jumlah === undefined) {
        this.products[i].jumlah = 0;
      }
    }

    this.productRows = this.chunkArray(this.products, 3);
    this.loading = false;
    this.cdr.markForCheck();
    this.cdr.detectChanges();
  }

  // Menghapus produk ke server
  hapusProduk(product: Produk) {
    if (confirm('Yakin ingin menghapus produk ' + product.nama + '?')) {
      this.produkService.hapusProduk(product.id).subscribe({
        next: (res: any) => {
          if (res.result == 'success') {
            alert('Produk berhasil dihapus!');
            this.muatProduk();
          } else {
            alert('Gagal menghapus produk: ' + res.message);
          }
        },
        error: () => {
          alert('Gagal menghapus produk. Periksa koneksi internet atau server.');
        },
      });
    }
  }

  // Memecah array menjadi potongan berukuran chunkSize (untuk grid 3 kolom)
  chunkArray(arr: Produk[], chunkSize: number): Produk[][] {
    const result: Produk[][] = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      result.push(arr.slice(i, i + chunkSize));
    }
    return result;
  }

  // Menambah jumlah (maksimal sebesar stok)
  tambahJumlah(product: Produk) {
    if ((product.jumlah ?? 0) < product.stok) {
      product.jumlah = (product.jumlah ?? 0) + 1;
    }
  }

  // Mengurangi jumlah (minimal 0)
  kurangJumlah(product: Produk) {
    if ((product.jumlah ?? 0) > 0) {
      product.jumlah = (product.jumlah ?? 0) - 1;
    }
  }

  // Memasukkan produk ke keranjang
  simpanKeKeranjang(product: Produk) {
    if ((product.jumlah ?? 0) <= 0) {
      alert('Jumlah produk harus lebih dari 0.');
      return;
    }

    this.keranjangService.tambahItem(product.id, product.nama, product.jumlah!, product.harga);
    this.animasiMasukKeranjang(product.id);

    product.stok -= product.jumlah!;
    product.jumlah = 0;
  }

  // Filter pencarian berdasarkan nama
  filterProducts() {
    const keyword = this.searchTerm.toLowerCase().trim();
    const filtered = this.products.filter((product) =>
      product.nama.toLowerCase().includes(keyword)
    );

    this.productRows = this.chunkArray(filtered, 3);
  }

  // Animasi kartu saat masuk keranjang
  animasiMasukKeranjang(p_id: number) {
    const kartu = document.querySelector('#produk-' + p_id) as HTMLElement;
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

    animation.play();
  }
}