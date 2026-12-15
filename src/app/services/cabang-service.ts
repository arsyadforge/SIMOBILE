import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';

// Bentuk data cabang (sama dengan JSON dari cabang.php)
export interface CabangService {
  id: number;
  nama: string;
  alamat: string;
  jamOperasional: string;
  lat: number;
  lng: number;
}

@Injectable({
  providedIn: 'root'
})
export class Cabang {
  // Alamat dasar folder PHP (diambil dari environment)
  private base = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // Mengambil daftar cabang (GET cabang.php), gagal bila server tidak menjawab dalam 8 detik
  loadCabang(): Observable<any> {
    return this.http.get(this.base + '/cabang.php').pipe(timeout(8000));
  }
}