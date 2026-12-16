import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {
  username: string = '';
  password: string = '';
  errorMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private authservice: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    // Jika di localStorage sudah ada user yang login, langsung arahkan ke dashboard
    if (this.authservice.isLoggedIn) {
      this.router.navigate(['/dashboard']);
    }
  }

  doLogin() {
    this.errorMessage = '';

    if (this.username.trim() === '' || this.password.trim() === '') {
      this.errorMessage = 'Username dan password wajib diisi';
      return;
    }

    this.isLoading = true;
    this.authservice.login(this.username, this.password).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        if (response.result === 'success') {
          this.username = '';
          this.password = '';
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMessage = response.message || 'Username atau password salah';
        }
        this.cdr.markForCheck();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = 'Gagal terhubung ke server. Periksa koneksi atau XAMPP.';
        console.log('Error login:', err);
        this.cdr.markForCheck();
        this.cdr.detectChanges();
      },
    });
  }
}