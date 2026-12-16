import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import * as L from 'leaflet';
import { Cabang, CabangService } from '../services/cabang-service';

@Component({
  selector: 'app-cabang',
  templateUrl: './cabang.page.html',
  styleUrls: ['./cabang.page.scss'],
  standalone: false,
})
export class CabangPage implements OnInit {
  daftarCabang: CabangService[] = [];
  isLoading: boolean = false;
  pesanError: string = '';

  map: any;
  markers: any[] = [];
  isInit = false;

  constructor(private cdr: ChangeDetectorRef, private cabangService: Cabang) { }

  ngOnInit() {
    this.muatCabang();
  }

  ionviewDidEnter() {
    if (this.isInit) {
      this.map.invalidateSize();
    }
  }

  muatCabang() {
    this.isLoading = true;
    this.pesanError = '';

    this.cabangService.loadCabang().subscribe(
      (data) => {
        this.daftarCabang = data;
        this.isLoading = false;

        if (!this.isInit) {
          this.initializeMap();
          this.isInit = true;
        }
        this.tambahMarker();
        this.cdr.markForCheck();
      },
      (error) => {
        // Pesan error jika server tidak bisa dihubungi
        this.isLoading = false;
        this.pesanError = 'Gagal memuat data cabang. Periksa koneksi internet atau server.';
        console.log('Error cabang:', error);
        this.cdr.markForCheck();
      }
    );
  }

  initializeMap() {
    // Membuat peta pada div id="map", titik tengah sementara di daerah toko
    this.map = L.map('map').setView([-7.3207, 112.7643], 16);

    const googleStreets = L.tileLayer(
      'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] }
    );
    googleStreets.addTo(this.map); //tampilkan map
  }

  tambahMarker() {
    // Hapus marker lama bila data dimuat ulang
    for (let i = 0; i < this.markers.length; i++) {
      this.markers[i].remove();
    }
    this.markers = [];

    const markerIcon = L.icon({
      iconUrl: 'assets/img/marker.svg',
      iconSize: [40, 50],
      iconAnchor: [20, 50],
      popupAnchor: [0, -50],
    });

    let titik: any[] = [];
    for (let i = 0; i < this.daftarCabang.length; i++) {
      const c = this.daftarCabang[i];
      const lat = Number(c.lat);
      const lng = Number(c.lng);

      const marker = L.marker([lat, lng], { icon: markerIcon });
      // Popup muncul saat marker diklik: nama, alamat, jam operasional
      marker.bindPopup(
        '<b>' + c.nama + '</b><br>' +
        c.alamat + '<br>' +
        'Jam operasional: ' + c.jamOperasional
      );
      marker.addTo(this.map);

      this.markers.push(marker);
      titik.push([lat, lng]);
    }

    // Sesuaikan tampilan peta agar semua cabang terlihat
    if (titik.length > 0) {
      this.map.fitBounds(titik, { padding: [40, 40] });
    }
  }

  fokusKe(index: number) {
    const c = this.daftarCabang[index];
    this.map.flyTo([Number(c.lat), Number(c.lng)], 17);
    this.markers[index].openPopup();
  }
}
