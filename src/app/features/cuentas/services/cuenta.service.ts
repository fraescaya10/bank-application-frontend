import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Cuenta, CuentaRequest, CuentaUpdateRequest } from '../models/cuenta.model';

@Injectable({ providedIn: 'root' })
export class CuentaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/cuentas`;

  list(): Observable<Cuenta[]> {
    return this.http.get<Cuenta[]>(this.baseUrl);
  }

  search(query: string): Observable<Cuenta[]> {
    const params = new HttpParams().set('query', query);
    return this.http.get<Cuenta[]>(`${this.baseUrl}/search`, { params });
  }

  get(numeroCuenta: string): Observable<Cuenta> {
    return this.http.get<Cuenta>(`${this.baseUrl}/${numeroCuenta}`);
  }

  create(payload: CuentaRequest): Observable<Cuenta> {
    return this.http.post<Cuenta>(this.baseUrl, payload);
  }

  update(numeroCuenta: string, payload: CuentaUpdateRequest): Observable<Cuenta> {
    return this.http.patch<Cuenta>(`${this.baseUrl}/${numeroCuenta}`, payload);
  }

  delete(numeroCuenta: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${numeroCuenta}`);
  }
}
