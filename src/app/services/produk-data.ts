import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProdukData {
  private apiUrl = 'http://localhost/miraPatas';
  products: any[] = [];

  constructor(private http: HttpClient) {
    this.loadProduk().subscribe((data) => {
      this.products = data;
    });
  }

  // 1. READ ALL (GET product.php)
  loadProduk(): Observable<any> {
    return this.http.get(`${this.apiUrl}/product.php`);
  }

  // 2. READ DETAIL (GET product_detail.php)
  getProdukDetail(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/product_detail.php?id=${id}`);
  }

  // 3. CREATE (POST product_tambah.php)
  tambahProduk(
    p_nama: string,
    p_kategori: string,
    p_stok: number,
    p_hargaBeli: number,
    p_harga: number,
    p_gambar: string
  ): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('nama', p_nama);
    body.set('kategori', p_kategori || 'Lainnya');
    body.set('stok', p_stok.toString());
    body.set('hargaBeli', p_hargaBeli.toString());
    body.set('harga', p_harga.toString());
    body.set('gambar', p_gambar || 'assets/img/def.jpg');

    return this.http.post(`${this.apiUrl}/product_tambah.php`, body.toString(), { headers });
  }

  // 4. UPDATE (POST product_ubah.php)
  ubahProduk(
    p_id: number,
    p_nama: string,
    p_kategori: string,
    p_stok: number,
    p_hargaBeli: number,
    p_harga: number,
    p_gambar: string
  ): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('id', p_id.toString());
    body.set('nama', p_nama);
    body.set('kategori', p_kategori || 'Lainnya');
    body.set('stok', p_stok.toString());
    body.set('hargaBeli', p_hargaBeli.toString());
    body.set('harga', p_harga.toString());
    body.set('gambar', p_gambar || 'assets/img/def.jpg');

    return this.http.post(`${this.apiUrl}/product_ubah.php`, body.toString(), { headers });
  }

  // 5. DELETE (POST product_delete.php)
  hapusProduk(p_id: number): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('id', p_id.toString());

    return this.http.post(`${this.apiUrl}/product_delete.php`, body.toString(), { headers });
  }

  // Method bantuan untuk Dashboard, Home, & Keranjang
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
    if (this.products.length == 0) return null;
    let terlaris = this.products[0];
    for (let i = 1; i < this.products.length; i++) {
      if (Number(this.products[i].terjual) > Number(terlaris.terjual)) {
        terlaris = this.products[i];
      }
    }
    return terlaris;
  }

  tambahTerjual(p_id: number, p_jumlah: number) {
    const produk = this.getProdukById(p_id);
    if (produk != null) {
      produk.terjual = Number(produk.terjual) + p_jumlah;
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