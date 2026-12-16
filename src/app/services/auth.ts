import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class Auth {
    private apiUrl = 'http://localhost/miraPatas';

    isLoggedIn: boolean = false;
    currentUser: any = null;

    constructor(private http: HttpClient) {
        // Mengecek localStorage saat aplikasi pertama kali dibuka / di-refresh
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.isLoggedIn = true;
        }
    }

    login(p_username: string, p_password: string): Observable<any> {
        // Pola pengiriman POST form-urlencoded sesuai slide Week 9 & Week 10
        const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
        const body = new URLSearchParams();
        body.set('username', p_username);
        body.set('password', p_password);

        return this.http.post<any>(`${this.apiUrl}/login.php`, body.toString(), { headers }).pipe(
            tap((response) => {
                if (response.result === 'success' && response.user) {
                    this.currentUser = {
                        ...response.user,
                        name: response.user.nama, // alias agar halaman lama yang memakai .name tetap jalan
                    };
                    this.isLoggedIn = true;

                    // Simpan data user ke localStorage (objek lengkap + key individual seperti slide Week 10)
                    localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                    localStorage.setItem('app_username', this.currentUser.username);
                    localStorage.setItem('app_fullname', this.currentUser.nama);
                }
            })
        );
    }

    logout() {
        this.isLoggedIn = false;
        this.currentUser = null;

        // Hapus data sesi user dari localStorage
        localStorage.removeItem('currentUser');
        localStorage.removeItem('app_username');
        localStorage.removeItem('app_fullname');
    }
}