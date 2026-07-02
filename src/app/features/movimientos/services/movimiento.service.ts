import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Movimiento, MovimientoRequest } from '../models/movimiento.model';

@Injectable({ providedIn: 'root' })
export class MovimientoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/movimientos`;

  list(numeroCuenta?: string): Observable<Movimiento[]> {
    const params = numeroCuenta ? new HttpParams().set('numeroCuenta', numeroCuenta) : undefined;
    return this.http.get<Movimiento[]>(this.baseUrl, { params });
  }

  search(query: string): Observable<Movimiento[]> {
    const params = new HttpParams().set('query', query);
    return this.http.get<Movimiento[]>(`${this.baseUrl}/search`, { params });
  }

  get(id: number): Observable<Movimiento> {
    return this.http.get<Movimiento>(`${this.baseUrl}/${id}`);
  }

  create(payload: MovimientoRequest): Observable<Movimiento> {
    return this.http.post<Movimiento>(this.baseUrl, payload);
  }

  reversar(id: number): Observable<Movimiento> {
    return this.http.post<Movimiento>(`${this.baseUrl}/${id}/reversar`, {});
  }
}
