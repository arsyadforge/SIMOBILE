// Injectable = service Angular
import { Injectable } from '@angular/core';
// HttpClient = memanggil API; HttpHeaders = header request (materi Week 8 dan 9)
import { HttpClient, HttpHeaders } from '@angular/common/http';
// Observable = tipe data hasil pemanggilan API (materi Week 8)
import { Observable } from 'rxjs';
// timeout = gagalkan request bila server tidak menjawab (supaya tidak loading selamanya saat sinyal jelek)
import { timeout } from 'rxjs/operators';
// Alamat API disimpan di environment
import { environment } from '../../environments/environment';

// Service untuk memanggil web service produk (menggantikan ProdukData in-memory)
@Injectable({
  providedIn: 'root'
})

export class ProdukApi {
  // Alamat dasar folder PHP, mis. http://localhost/miraPatas
  private base = environment.apiUrl;

  // Menyuntikkan HttpClient lewat constructor (sama seperti Foodservice di materi)
  constructor(private http: HttpClient) { }

  // Mengambil daftar produk (GET product.php)
  produkList(): Observable<any> {
    // timeout 8 detik: lewat dari itu dianggap gagal
    return this.http.get(this.base + '/product.php').pipe(timeout(8000));
  }

  // Menambah produk (POST product_tambah.php) - parameter dikirim form-urlencoded seperti addPasta di materi
  tambahProduk(p_nama: string, p_kategori: string, p_stok: number, p_hargaBeli: number, p_harga: number, p_gambar: string): Observable<any> {
    // Header agar PHP bisa membaca lewat $_POST
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    // Body berisi parameter; nama parameter harus sama dengan yang dipakai PHP
    const body = new URLSearchParams();
    body.set('nama', p_nama);
    body.set('kategori', p_kategori);
    body.set('stok', p_stok.toString());
    body.set('hargaBeli', p_hargaBeli.toString());
    body.set('harga', p_harga.toString());
    body.set('gambar', p_gambar);
    // Ubah menjadi teks "nama=...&stok=..."
    const urlEncodedData = body.toString();
    // Kirim POST
    return this.http.post(this.base + '/product_tambah.php', urlEncodedData, { headers }).pipe(timeout(8000));
  }

  // Mengubah produk (POST product_ubah.php)
  ubahProduk(p_id: number, p_nama: string, p_kategori: string, p_stok: number, p_hargaBeli: number, p_harga: number, p_gambar: string): Observable<any> {
    // Header form-urlencoded
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    // Body parameter (id dipakai di klausa WHERE oleh PHP)
    const body = new URLSearchParams();
    body.set('id', p_id.toString());
    body.set('nama', p_nama);
    body.set('kategori', p_kategori);
    body.set('stok', p_stok.toString());
    body.set('hargaBeli', p_hargaBeli.toString());
    body.set('harga', p_harga.toString());
    body.set('gambar', p_gambar);
    // Kirim POST
    return this.http.post(this.base + '/product_ubah.php', body.toString(), { headers }).pipe(timeout(8000));
  }

  // Menghapus produk (POST product_delete.php)
  hapusProduk(p_id: number): Observable<any> {
    // Header form-urlencoded
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    // Body hanya berisi id
    const body = new URLSearchParams();
    body.set('id', p_id.toString());
    // Kirim POST
    return this.http.post(this.base + '/product_delete.php', body.toString(), { headers }).pipe(timeout(8000));
  }
}