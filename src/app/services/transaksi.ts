import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Transaksi {
  private baseUrl = 'http://localhost/miraPatas';
  daftarTransaksi: any[] = [];

  constructor(private http: HttpClient) {
    this.loadTransaksi().subscribe((data) => {
      this.daftarTransaksi = data;
    });
  }

  // READ: Sesuai pola dasar HttpClient GET di PPT Week 8/9
  loadTransaksi(): Observable<any> {
    return this.http.get(`${this.baseUrl}/transaksi.php`);
  }

  // CREATE: Sesuai pola dasar HttpClient POST + URLSearchParams di PPT Week 9
  tambahTransaksi(
    cabang_id: number,
    user_id: number,
    pelanggan_nama: string,
    pelanggan_telepon: string,
    items: any[],
    total: number
  ): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('cabang_id', cabang_id.toString());
    body.set('user_id', user_id.toString());
    body.set('pelanggan_nama', pelanggan_nama || 'Pelanggan Umum');
    body.set('pelanggan_telepon', pelanggan_telepon || '-');
    body.set('total', total.toString());
    body.set('items', JSON.stringify(items));

    return this.http.post(`${this.baseUrl}/transaksi_tambah.php`, body.toString(), { headers });
  }

  getSemuaTransaksi(): any[] {
    return this.daftarTransaksi;
  }

  getTransaksiById(id: number): any {
    for (let i = 0; i < this.daftarTransaksi.length; i++) {
      if (this.daftarTransaksi[i].id == id) return this.daftarTransaksi[i];
    }
    return null;
  }

  private sudahHariIni(tanggal: any): boolean {
    const tgl = new Date(tanggal);
    const hariIni = new Date();
    return tgl.getDate() == hariIni.getDate()
        && tgl.getMonth() == hariIni.getMonth()
        && tgl.getFullYear() == hariIni.getFullYear();
  }

  getJumlahTransaksiHariIni(): number {
    let jumlah = 0;
    for (let i = 0; i < this.daftarTransaksi.length; i++) {
      if (this.sudahHariIni(this.daftarTransaksi[i].tanggal)) jumlah++;
    }
    return jumlah;
  }

  getTotalPenjualanHariIni(): number {
    let total = 0;
    for (let i = 0; i < this.daftarTransaksi.length; i++) {
      if (this.sudahHariIni(this.daftarTransaksi[i].tanggal)) {
        total += Number(this.daftarTransaksi[i].total);
      }
    }
    return total;
  }
}