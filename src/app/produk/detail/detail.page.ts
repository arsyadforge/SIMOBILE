import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ProdukData } from '../../services/produk-data';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.page.html',
  styleUrls: ['./detail.page.scss'],
  standalone: false,
})
export class DetailPage implements OnInit {
  id: string = '';
  nama: string = '';
  kategori: string = '';
  stok: number = 0;
  hargaBeli: number = 0;
  hargaJual: number = 0;
  terjual: number = 0;
  gambar: string = 'assets/img/def.jpg';

  constructor(
    private route: ActivatedRoute,
    private produkService: ProdukData,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.id = params['id'];

      // Mengambil detail produk dari product_detail.php
      this.produkService.getProdukDetail(Number(this.id)).subscribe((product) => {
        if (product != null && product.id) {
          this.nama = product.nama;
          this.kategori = product.kategori;
          this.stok = Number(product.stok);
          this.hargaBeli = Number(product.hargaBeli);
          this.hargaJual = Number(product.harga);
          this.terjual = Number(product.terjual);
          this.gambar = product.gambar;
          this.cdr.detectChanges();
        }
      });
    });
  }
}