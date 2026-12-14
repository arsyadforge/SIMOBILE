import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class Keranjang {
    items: any[] = [];

    // nama key di localStorage untuk menyimpan isi keranjang
    KEY_KERANJANG: string = 'simobile_keranjang';

    constructor() {
        // Saat aplikasi dibuka, muat isi keranjang yang belum di-checkout
        this.muat();
    }

    // ===== LOCAL STORAGE =====

    // Simpan isi keranjang. localStorage hanya bisa menyimpan string,
    // jadi array diubah dulu menjadi teks JSON.
    simpan() {
        localStorage.setItem(this.KEY_KERANJANG, JSON.stringify(this.items));
    }

    // Baca isi keranjang. Teks JSON diubah kembali menjadi array.
    muat() {
        const data = localStorage.getItem(this.KEY_KERANJANG);
        if (data != null) {
            this.items = JSON.parse(data);
        }
    }

    // ===== PENGELOLAAN ISI KERANJANG =====

    tambahItem(p_id: number, p_nama: string, p_jumlah: number, p_harga: number) {
        for (let i = 0; i < this.items.length; i++) {
            if (this.items[i].id == p_id) {
                this.items[i].jumlah += p_jumlah;
                this.simpan();   // simpan SEBELUM return
                return;
            }
        }
        this.items.push({ id: p_id, nama: p_nama, jumlah: p_jumlah, harga: p_harga });
        this.simpan();
    }

    hapusItem(p_id: number) {
        for (let i = 0; i < this.items.length; i++) {
            if (this.items[i].id == p_id) {
                this.items.splice(i, 1);
                break;
            }
        }
        this.simpan();
    }

    getTotalHarga(): number {
        let total = 0;
        for (let i = 0; i < this.items.length; i++) {
            total += this.items[i].harga * this.items[i].jumlah;
        }
        return total;
    }

    // Dipanggil setelah checkout berhasil
    kosongkan() {
        this.items = [];
        localStorage.removeItem(this.KEY_KERANJANG);
    }
}