import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Keranjang } from '../services/keranjang';
import { ProdukData } from '../services/produk-data';
import { Transaksi } from '../services/transaksi';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-keranjang',
  templateUrl: './keranjang.page.html',
  styleUrls: ['./keranjang.page.scss'],
  standalone: false
})
export class KeranjangPage implements OnInit {
  cabangId: number = 1;
  pelangganNama: string = '';
  pelangganTelepon: string = '';

  constructor(
    public keranjangService: Keranjang,
    private produkService: ProdukData,
    private transaksiService: Transaksi,
    private authService: Auth,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {}

  ionViewWillEnter() {
    this.cdr.detectChanges();
  }

  prosesCheckout() {
    const items = this.keranjangService.items;

    if (items.length == 0) {
      alert('Keranjang belanja Anda masih kosong.');
      return;
    }

    let userId = 1;
    if (this.authService.currentUser != null && this.authService.currentUser.id) {
      userId = Number(this.authService.currentUser.id);
    }

    let itemTransaksi: any[] = [];
    for (let i = 0; i < items.length; i++) {
      itemTransaksi.push({
        id: items[i].id,
        nama: items[i].nama,
        jumlah: items[i].jumlah,
        harga: items[i].harga
      });
    }

    const totalBelanja = this.keranjangService.getTotalHarga();

    this.transaksiService
      .tambahTransaksi(
        this.cabangId,
        userId,
        this.pelangganNama,
        this.pelangganTelepon,
        itemTransaksi,
        totalBelanja
      )
      .subscribe((res) => {
        if (res.result == 'success') {
          for (let i = 0; i < items.length; i++) {
            this.produkService.tambahTerjual(items[i].id, items[i].jumlah);
          }
          this.keranjangService.kosongkan();
          this.pelangganNama = '';
          this.pelangganTelepon = '';

          this.transaksiService.loadTransaksi().subscribe((data) => {
            this.transaksiService.daftarTransaksi = data;
          });

          this.cdr.detectChanges();
          alert('Checkout Berhasil! Data telah masuk ke database.');
        } else {
          alert('Gagal menyimpan transaksi: ' + res.message);
        }
      });
  }
}