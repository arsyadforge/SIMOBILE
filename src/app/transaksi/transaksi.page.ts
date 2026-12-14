import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Transaksi } from '../services/transaksi';

@Component({
  selector: 'app-transaksi',
  templateUrl: './transaksi.page.html',
  styleUrls: ['./transaksi.page.scss'],
  standalone: false
})
export class TransaksiPage implements OnInit {
  riwayat: any[] = [];

  constructor(
    private transaksiService: Transaksi,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.muatData();
  }

  ionViewWillEnter() {
    this.muatData();
  }

  muatData() {
    this.transaksiService.loadTransaksi().subscribe((data) => {
      this.riwayat = data;
      this.transaksiService.daftarTransaksi = data;
      this.cdr.detectChanges();
    });
  }
}