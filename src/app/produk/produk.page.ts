import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ProdukData } from '../services/produk-data';
import { Keranjang } from '../services/keranjang';
import { AnimationController } from '@ionic/angular/lazy';

@Component({
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
  standalone: false,
})
export class ProdukPage implements OnInit {
  products: any[] = [];
  productRows: any[][] = [];
  searchTerm: string = '';

  constructor(
    private produkService: ProdukData,
    private keranjangService: Keranjang,
    private animationCtrl: AnimationController,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.muatProduk();
  }

  ionViewWillEnter() {
    this.muatProduk();
    this.cdr.detectChanges();
  }

  muatProduk() {
    this.produkService.loadProduk().subscribe((data) => {
      this.products = data;
      this.produkService.products = data;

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
      this.cdr.detectChanges();
    });
  }

  hapusProduk(product: any) {
    if (confirm('Yakin ingin menghapus produk ' + product.nama + '?')) {
      this.produkService.hapusProduk(product.id).subscribe((res) => {
        if (res.result == 'success') {
          alert('Produk berhasil dihapus!');
          this.muatProduk();
        } else {
          alert('Gagal menghapus produk: ' + res.message);
        }
      });
    }
  }

  chunkArray(arr: any[], chunkSize: number): any[][] {
    const result: any[][] = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      result.push(arr.slice(i, i + chunkSize));
    }
    return result;
  }

  tambahJumlah(product: any) {
    if (product.jumlah < product.stok) {
      product.jumlah++;
    }
  }

  kurangJumlah(product: any) {
    if (product.jumlah > 0) {
      product.jumlah--;
    }
  }

  simpanKeKeranjang(product: any) {
    if (product.jumlah <= 0) {
      alert('Jumlah produk harus lebih dari 0.');
      return;
    }

    this.keranjangService.tambahItem(product.id, product.nama, product.jumlah, product.harga);
    this.animasiMasukKeranjang(product.id);

    product.stok -= product.jumlah;
    product.jumlah = 0;
  }

  filterProducts() {
    const keyword = this.searchTerm.toLowerCase().trim();
    const filtered: any[] = [];

    for (let i = 0; i < this.products.length; i++) {
      const namaProduk = this.products[i].nama.toLowerCase();
      if (namaProduk.indexOf(keyword) !== -1) {
        filtered.push(this.products[i]);
      }
    }

    this.productRows = this.chunkArray(filtered, 3);
  }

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