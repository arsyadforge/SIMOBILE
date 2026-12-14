import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProdukData {
  products = [
    { id: 1, nama: 'Beras', kategori: 'Sembako', stok: 10, hargaBeli: 17000, harga: 20000, gambar: 'assets/img/beras.jpg', terjual: 14 },
    { id: 2, nama: 'Minyak', kategori: 'Sembako', stok: 15, hargaBeli: 15500, harga: 18000, gambar: 'assets/img/minyak.jpg', terjual: 32 },
    { id: 3, nama: 'Gula', kategori: 'Sembako', stok: 20, hargaBeli: 14500, harga: 17000, gambar: 'assets/img/gula.jpg', terjual: 21 },
    { id: 4, nama: 'Mie', kategori: 'Makanan Instan', stok: 30, hargaBeli: 2800, harga: 3500, gambar: 'assets/img/mie.jpg', terjual: 63 },
    { id: 5, nama: 'Teh', kategori: 'Minuman', stok: 12, hargaBeli: 6500, harga: 8000, gambar: 'assets/img/teh.jpg', terjual: 18 },
    { id: 6, nama: 'Kopi', kategori: 'Minuman', stok: 10, hargaBeli: 10000, harga: 12000, gambar: 'assets/img/kopi.jpg', terjual: 25 },
    { id: 7, nama: 'Tepung', kategori: 'Sembako', stok: 0, hargaBeli: 10000, harga: 12000, gambar: 'assets/img/def.jpg', terjual: 9 },
    { id: 8, nama: 'Jajan', kategori: 'Snack', stok: 0, hargaBeli: 3500, harga: 5000, gambar: 'assets/img/def.jpg', terjual: 11 },
    { id: 9, nama: 'Telur', kategori: 'Sembako', stok: 18, hargaBeli: 26000, harga: 30000, gambar: 'assets/img/def.jpg', terjual: 16 },
    { id: 10, nama: 'Sabun', kategori: 'Kebersihan', stok: 30, hargaBeli: 3000, harga: 4500, gambar: 'assets/img/def.jpg', terjual: 7 },
  ];

  // Cara A (Week 8): HttpClient di-inject lewat constructor
  constructor(private http: HttpClient) { }

  getSemuaProduk(): any[] {
    return this.products;
  }

  getProdukById(id: number): any {
    for (let i = 0; i < this.products.length; i++) {
      if (this.products[i].id == id) return this.products[i];
    }
    return null;
  }

  getJumlahProduk(): number {
    return this.products.length;
  }

  getProdukTerlaris(): any {
    let terlaris = this.products[0];
    for (let i = 1; i < this.products.length; i++) {
      if (this.products[i].terjual > terlaris.terjual) {
        terlaris = this.products[i];
      }
    }
    return terlaris;
  }

  tambahProduk(p_nama: string, p_stok: number, p_hargaBeli: number, p_harga: number, p_gambar: string) {
    let idBaru = 1;
    for (let i = 0; i < this.products.length; i++) {
      if (this.products[i].id >= idBaru) {
        idBaru = this.products[i].id + 1;
      }
    }
    this.products.push({
      id: idBaru, nama: p_nama, kategori: 'Lainnya', stok: p_stok,
      hargaBeli: p_hargaBeli, harga: p_harga, gambar: p_gambar, terjual: 0
    });
  }

  ubahProduk(p_id: number, p_nama: string, p_stok: number, p_hargaBeli: number, p_harga: number) {
    const produk = this.getProdukById(p_id);
    if (produk != null) {
      produk.nama = p_nama;
      produk.stok = p_stok;
      produk.hargaBeli = p_hargaBeli;
      produk.harga = p_harga;
    }
  }

  tambahTerjual(p_id: number, p_jumlah: number) {
    const produk = this.getProdukById(p_id);
    if (produk != null) {
      produk.terjual += p_jumlah;
    }
  }

  // ==========================================================
  // FUNGSI BARU UNTUK API (No. 5 - Camera Handling)
  // ==========================================================

  // Upload foto produk (Week 10) -> upload_image.php
  uploadImage(p_name: string, p_base64: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('name', p_name.toString());
    body.set('base64', p_base64.toString());
    const urlEncodedData = body.toString();
    return this.http.post("http://localhost/miraPatas/upload_image.php", urlEncodedData, { headers });
  }

  // Tambah produk baru (pola Week 9) -> product_tambah.php
  simpanProdukBaru(p_nama: string, p_kategori: string, p_stok: number, p_hargaBeli: number, p_harga: number, p_gambar: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('nama', p_nama);
    body.set('kategori', p_kategori);
    body.set('stok', p_stok.toString());
    body.set('hargaBeli', p_hargaBeli.toString());
    body.set('harga', p_harga.toString());
    body.set('gambar', p_gambar);
    const urlEncodedData = body.toString();
    return this.http.post("http://localhost/miraPatas/product_tambah.php", urlEncodedData, { headers });
  }

  // Ubah produk (pola Week 9) -> product_ubah.php
  simpanPerubahanProduk(p_id: number, p_nama: string, p_kategori: string, p_stok: number, p_hargaBeli: number, p_harga: number, p_gambar: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('id', p_id.toString());
    body.set('nama', p_nama);
    body.set('kategori', p_kategori);
    body.set('stok', p_stok.toString());
    body.set('hargaBeli', p_hargaBeli.toString());
    body.set('harga', p_harga.toString());
    body.set('gambar', p_gambar);
    const urlEncodedData = body.toString();
    return this.http.post("http://localhost/miraPatas/product_ubah.php", urlEncodedData, { headers });
  }
}