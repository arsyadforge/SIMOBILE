// Injectable = menandai class sebagai service Angular (dibuat otomatis oleh ionic generate service)
import { Injectable } from '@angular/core';

// Dexie = library pembungkus IndexedDB
import Dexie from 'dexie';

// Interface produk: bentuknya sama dengan JSON dari product.php (ditaruh di luar class, seperti MyItem di materi)
export interface Produk {
  // id produk dari database MySQL
  id: number;
  // nama produk
  nama: string;
  // kategori produk
  kategori: string;
  // jumlah stok
  stok: number;
  // harga beli (modal)
  hargaBeli: number;
  // harga jual
  harga: number;
  // lokasi gambar produk
  gambar: string;
  // jumlah terjual
  terjual: number;
  // khusus tampilan: jumlah yang dipilih di halaman produk (tidak disimpan ke database)
  jumlah?: number;
}

// providedIn: 'root' = service dibuat satu kali dan dipakai semua halaman
@Injectable({
  providedIn: 'root'
})

// Class ini mewarisi Dexie sehingga langsung menjadi database IndexedDB
export class Dexieservice extends Dexie {
  // Tabel (object store) untuk cache produk; tipe isi = Produk, tipe primary key = number
  produkStore: Dexie.Table<Produk, number>;

  // Constructor: membuat database dan tabel
  constructor() {
    // Nama database IndexedDB yang akan terlihat di DevTools > Application > IndexedDB
    super('MiraPatasDatabase');

    // Skema versi 1: tabel produkStore, primary key 'id' (dari MySQL, bukan auto increment), index tambahan 'nama'
    this.version(1).stores({
      produkStore: 'id, nama',
    });
    
    // Mengambil referensi tabel lalu menyimpannya ke properti produkStore
    this.produkStore = this.table('produkStore');
  }

  // Menyimpan seluruh produk dari server ke cache (cache lama dihapus dulu agar sama persis dengan server)
  async simpanSemuaProduk(daftar: Produk[]): Promise<void> {
    // Salin hanya kolom database (properti 'jumlah' milik tampilan tidak ikut disimpan)
    const bersih: Produk[] = daftar.map(p => ({
      id: p.id, nama: p.nama, kategori: p.kategori, stok: p.stok,
      hargaBeli: p.hargaBeli, harga: p.harga, gambar: p.gambar, terjual: p.terjual
    }));
    // Hapus semua data cache lama
    await this.produkStore.clear();
    // Simpan semua data baru sekaligus
    await this.produkStore.bulkAdd(bersih);
  }

  // Mengambil semua produk dari cache (dipakai saat offline)
  async getAllProduk(): Promise<Produk[]> {
    // toArray() = ambil semua isi tabel sebagai array
    return this.produkStore.toArray();
  }

  // Mengambil satu produk dari cache berdasarkan id (dipakai form edit)
  async getProduk(id: number): Promise<Produk | undefined> {
    // get(id) = cari berdasarkan primary key
    return this.produkStore.get(id);
  }
}