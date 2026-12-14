import { Component } from '@angular/core';
import { AnimationController } from '@ionic/angular/lazy';
import { Auth } from './services/auth';
import { defineCustomElements } from '@ionic/pwa-elements/loader';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})

export class AppComponent {
  isDark: boolean = false;

  // nama key di localStorage untuk menyimpan pilihan tema
  private readonly KEY_TEMA = 'simobile_tema';

  constructor(public authservice: Auth, private animationCtrl: AnimationController) {
    // Saat aplikasi dibuka, baca pilihan tema terakhir dari localStorage
    this.muatTema();
    // Supaya Capacitor Camera punya tampilan kamera saat dijalankan di browser (Week 10)
    defineCustomElements(window);
  }

  // ===== TEMA (Local Storage) =====

  // Dipanggil dari ion-toggle lewat (ionChange)
  gantiTema() {
    this.isDark = !this.isDark;
    this.terapkanTema();
    this.simpanTema();
  }

  // Menerapkan class tema ke halaman
  terapkanTema() {
    document.documentElement.classList.toggle('ion-palette-dark', this.isDark);
    document.body.classList.toggle('dark', this.isDark);
  }

  // Simpan pilihan tema ke localStorage (localStorage hanya menyimpan string)
  simpanTema() {
    try {
      localStorage.setItem(this.KEY_TEMA, this.isDark ? 'gelap' : 'terang');
    } catch (e) {
      console.log('Gagal menyimpan tema:', e);
    }
  }

  // Baca pilihan tema dari localStorage
  muatTema() {
    try {
      this.isDark = localStorage.getItem(this.KEY_TEMA) == 'gelap';
    } catch (e) {
      this.isDark = false; // jika gagal dibaca, pakai tema terang
    }
    this.terapkanTema();
  }

  // ===== ANIMASI DI DRAWER =====
  spinDonut() {
    const spinner1 = document.querySelector('#donut-spinner1') as HTMLElement;
    const spinner2 = document.querySelector('#donut-spinner2') as HTMLElement;

    // lingkaran luar: searah jarum jam
    const animation1 = this.animationCtrl
      .create()
      .addElement(spinner1)
      .duration(1000)
      .easing('ease-out')
      .keyframes([
        { offset: 0, transform: 'rotate(0deg)' },
        { offset: 1, transform: 'rotate(360deg)' },
      ]);

    // lingkaran dalam: berlawanan jarum jam
    const animation2 = this.animationCtrl
      .create()
      .addElement(spinner2)
      .duration(1000)
      .easing('ease-out')
      .keyframes([
        { offset: 0, transform: 'rotate(0deg)' },
        { offset: 1, transform: 'rotate(-360deg)' },
      ]);

    animation1.play();
    animation2.play();
  }
}