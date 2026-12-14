import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ProdukData } from '../../services/produk-data';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

@Component({
  selector: 'app-form',
  templateUrl: './form.page.html',
  styleUrls: ['./form.page.scss'],
  standalone: false,
})
export class FormPage implements OnInit {
  // Form untuk input data produk
  produkForm!: FormGroup;
  id: number | null = null;
  isEdit: boolean = false;

  // Sesuaikan dengan nama file gambar default di folder src/assets/img/ ('def.jpg' atau 'default.jpg')
  private readonly defaultGambar: string = 'assets/img/def.jpg';

  // ===== KAMERA =====
  imageType: string = 'URL';    // sumber gambar: 'URL' atau 'Camera' (seperti slide Week 10)
  base64: any = '';             // foto hasil kamera/galeri (untuk preview & upload)
  pesanKamera: string = '';     // pesan jika kamera ditolak/dibatalkan/gagal
  isUploading: boolean = false; // loading indicator saat upload foto
  isSaving: boolean = false;    // loading indicator saat simpan produk ke API

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private produkService: ProdukData,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.produkForm = this.formBuilder.group({
      nama: ['', Validators.required],
      kategori: ['Sembako', Validators.required],
      harga: [0, [Validators.required, Validators.min(1)]],      // harga beli
      hargaJual: [0, [Validators.required, Validators.min(1)]],
      stok: [0, [Validators.required, Validators.min(0)]],
      gambar: [this.defaultGambar]
    });

    // Mengecek apakah URL mempunyai ID (mode edit)
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.id = Number(params['id']);
        this.isEdit = true;

        // Mengambil detail produk dari product_detail.php (bagian No. 3 CRUD API)
        this.produkService.getProdukDetail(this.id).subscribe(
          (product) => {
            if (product != null && product.id) {
              this.produkForm.patchValue({
                nama: product.nama,
                kategori: product.kategori,
                harga: Number(product.hargaBeli),
                hargaJual: Number(product.harga),
                stok: Number(product.stok),
                gambar: product.gambar || this.defaultGambar
              });
            }
            this.cdr.detectChanges();
          },
          (error) => {
            alert('Gagal memuat detail produk. Periksa koneksi internet atau server.');
            console.log('Error detail produk:', error);
            this.cdr.detectChanges();
          }
        );
      }
    });
  }

  // ===== AMBIL FOTO (Capacitor Camera, Week 10) =====
  // sumber: 'Camera' = kamera, 'Photos' = galeri
  async captureImage(sumber: string) {
    this.pesanKamera = '';

    // 1. Cek izin kamera lebih dulu (galeri tidak butuh izin kamera)
    if (sumber == 'Camera') {
      try {
        const izin = await Camera.checkPermissions();
        if (izin.camera == 'denied') {
          this.pesanKamera = 'Izin kamera ditolak. Aktifkan izin kamera di pengaturan browser/HP, atau gunakan tombol "Pilih dari Galeri".';
          this.cdr.detectChanges();
          return;
        }
      } catch (e) {
        // Sebagian browser tidak mendukung pengecekan izin, lanjut ke langkah berikutnya
      }
    }

    // 2. Buka kamera / galeri
    try {
      const image = await Camera.getPhoto({
        quality: 50,
        resultType: CameraResultType.Base64,
        source: sumber == 'Camera' ? CameraSource.Camera : CameraSource.Photos,
      });
      this.base64 = 'data:image/png;base64,' + image.base64String;
    } catch (err: any) {
      // 3. Tangani jika dibatalkan, izin ditolak, atau kamera tidak tersedia
      const pesan = String(err?.message ?? err).toLowerCase();
      if (pesan.includes('cancel')) {
        this.pesanKamera = 'Pengambilan foto dibatalkan.';
      } else if (pesan.includes('denied') || pesan.includes('permission')) {
        this.pesanKamera = 'Izin kamera ditolak. Aktifkan izin kamera di pengaturan browser/HP, atau gunakan tombol "Pilih dari Galeri".';
      } else {
        this.pesanKamera = 'Kamera tidak dapat dibuka. Coba pilih foto dari galeri.';
      }
      console.log('Error kamera:', err);
    }
    this.cdr.detectChanges();
  }

  // ===== SUBMIT =====
  submitProduk() {
    if (this.produkForm.invalid) {
      this.produkForm.markAllAsTouched();
      return;
    }

    if (this.imageType == 'Camera') {
      if (this.base64 == '') {
        this.pesanKamera = 'Silakan ambil atau pilih foto terlebih dahulu.';
        return;
      }
      // Seperti slide Week 10: URL gambar dibentuk dari nama produk, lalu foto di-upload
      const nama = this.produkForm.value.nama;
      const urlGambar = "http://localhost/miraPatas/images/" + nama + ".png";

      this.isUploading = true;
      this.produkService.uploadImage(nama, this.base64).subscribe(
        (response: any) => {
          this.isUploading = false;
          if (response.result === 'success') {
            alert("photo uploaded");
            this.produkForm.patchValue({ gambar: urlGambar });
            this.simpanProduk();
          } else {
            alert('Upload foto gagal: ' + response.error);
          }
          this.cdr.detectChanges();
        },
        (error) => {
          // Pesan error jika server tidak bisa dihubungi (diminta soal UAS)
          this.isUploading = false;
          alert('Upload foto gagal. Periksa koneksi internet atau server.');
          console.log('Error upload:', error);
          this.cdr.detectChanges();
        }
      );
    } else {
      this.simpanProduk();
    }
  }

  // ===== SIMPAN PRODUK KE API =====
  simpanProduk() {
    const f = this.produkForm.value;
    const gambar = f.gambar && f.gambar.trim() !== '' ? f.gambar : this.defaultGambar;

    this.isSaving = true;

    // Mode edit -> product_ubah.php, mode tambah -> product_tambah.php (method dari temanmu)
    const request = (this.isEdit && this.id !== null)
      ? this.produkService.ubahProduk(this.id, f.nama, f.kategori, f.stok, f.harga, f.hargaJual, gambar)
      : this.produkService.tambahProduk(f.nama, f.kategori, f.stok, f.harga, f.hargaJual, gambar);

    request.subscribe(
      (response: any) => {
        this.isSaving = false;
        if (response.result === 'success') {
          alert(this.isEdit ? 'Produk berhasil diedit!' : 'Produk berhasil ditambahkan!');
          this.router.navigate(['/produk']);
        } else {
          const prefix = this.isEdit ? 'Gagal mengedit produk: ' : 'Gagal menambah produk: ';
          alert(prefix + response.message);
        }
        this.cdr.detectChanges();
      },
      (error) => {
        // Pesan error jika server tidak bisa dihubungi (diminta soal UAS)
        this.isSaving = false;
        alert('Gagal menyimpan produk. Periksa koneksi internet atau server.');
        console.log('Error simpan produk:', error);
        this.cdr.detectChanges();
      }
    );
  }
}