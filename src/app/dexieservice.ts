import { Injectable } from '@angular/core';
import Dexie from 'dexie';

// Bentuk data produk (sama dengan isi db.json)
export interface Produk {
    id: number;
    nama: string;
    kategori: string;
    stok: number;
    hargaBeli: number;
    harga: number;
    gambar: string;
    terjual: number;
    jumlah?: number; // hanya untuk tampilan (jumlah yang dipilih), TIDAK disimpan
}

// Tabel kecil untuk menyimpan info tambahan, mis. waktu sinkron terakhir
export interface MetaItem {
    kunci: string;
    nilai: any;
}

@Injectable({
    providedIn: 'root'
})
export class Dexieservice extends Dexie {
    produk: Dexie.Table<Produk, number>;
    meta: Dexie.Table<MetaItem, string>;

    constructor() {
        super('SimobileDB');
        this.version(1).stores({
            produk: 'id, nama, kategori', // id = primary key dari server (bukan auto increment)
            meta: 'kunci'
        });

        this.produk = this.table('produk');
        this.meta = this.table('meta');
    }

    // Buang field yang hanya dipakai tampilan sebelum disimpan
    private bersihkan(p: Produk): Produk {
        return {
            id: p.id,
            nama: p.nama,
            kategori: p.kategori,
            stok: p.stok,
            hargaBeli: p.hargaBeli,
            harga: p.harga,
            gambar: p.gambar,
            terjual: p.terjual
        };
    }

    // Ganti seluruh cache dengan data terbaru dari server
    async simpanSemuaProduk(daftar: Produk[]): Promise<void> {
        const data = daftar.map(p => this.bersihkan(p));
        await this.transaction('rw', this.produk, this.meta, async () => {
            await this.produk.clear();
            await this.produk.bulkPut(data);
            await this.meta.put({ kunci: 'terakhirSinkron', nilai: Date.now() });
        });
    }

    // Simpan / perbarui satu produk (dipakai setelah tambah atau ubah berhasil di server)
    async simpanProduk(p: Produk): Promise<void> {
        await this.transaction('rw', this.produk, this.meta, async () => {
            await this.produk.put(this.bersihkan(p));
            await this.meta.put({ kunci: 'terakhirSinkron', nilai: Date.now() });
        });
    }

    async hapusProduk(id: number): Promise<void> {
        await this.produk.delete(id);
    }

    async ambilSemuaProduk(): Promise<Produk[]> {
        return this.produk.orderBy('id').toArray();
    }

    async ambilTerakhirSinkron(): Promise<number | null> {
        const m = await this.meta.get('terakhirSinkron');
        return m ? m.nilai : null;
    }
}