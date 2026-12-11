import { Component, OnInit } from '@angular/core';
import { ProdukData } from '../../services/produk-data';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-form',
  templateUrl: './form.page.html',
  styleUrls: ['./form.page.scss'],
  standalone: false,
})
export class FormPage implements OnInit {
  produkForm!: FormGroup;
  id: number | null = null;
  isEdit: boolean = false;

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private produkService: ProdukData
  ) {}

  ngOnInit() {
    this.produkForm = this.formBuilder.group({
      nama: ['', Validators.required],
      kategori: ['Sembako', Validators.required],
      harga: [0, [Validators.required, Validators.min(1)]],
      hargaJual: [0, [Validators.required, Validators.min(1)]],
      stok: [0, [Validators.required, Validators.min(0)]],
      gambar: ['assets/img/def.jpg']
    });

    this.route.params.subscribe(params => {
      if (params['id']) {
        this.id = Number(params['id']);
        this.isEdit = true;

        // Mengambil detail produk dari product_detail.php sesuai pola PPT Week 9
        this.produkService.getProdukDetail(this.id).subscribe((product) => {
          if (product != null && product.id) {
            this.produkForm.patchValue({
              nama: product.nama,
              kategori: product.kategori,
              harga: Number(product.hargaBeli),
              hargaJual: Number(product.harga),
              stok: Number(product.stok),
              gambar: product.gambar
            });
          }
        });
      }
    });
  }

  submitProduk() {
    if (this.produkForm.invalid) {
      this.produkForm.markAllAsTouched();
      return;
    }

    const formData = this.produkForm.value;

    if (this.isEdit && this.id !== null) {
      this.produkService
        .ubahProduk(
          this.id,
          formData.nama,
          formData.kategori,
          formData.stok,
          formData.harga,
          formData.hargaJual,
          formData.gambar
        )
        .subscribe((res) => {
          if (res.result == 'success') {
            alert('Produk berhasil diedit!');
            this.router.navigate(['/produk']);
          } else {
            alert('Gagal mengedit produk: ' + res.message);
          }
        });
    } else {
      this.produkService
        .tambahProduk(
          formData.nama,
          formData.kategori,
          formData.stok,
          formData.harga,
          formData.hargaJual,
          formData.gambar
        )
        .subscribe((res) => {
          if (res.result == 'success') {
            alert('Produk berhasil ditambahkan!');
            this.router.navigate(['/produk']);
          } else {
            alert('Gagal menambah produk: ' + res.message);
          }
        });
    }
  }
}