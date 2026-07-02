import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Cliente, ClienteRequest, ClienteUpdateRequest } from '../models/cliente.model';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/clientes`;

  list(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(this.baseUrl);
  }

  search(query: string): Observable<Cliente[]> {
    const params = new HttpParams().set('query', query);
    return this.http.get<Cliente[]>(`${this.baseUrl}/search`, { params });
  }

  get(clienteId: string): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.baseUrl}/${clienteId}`);
  }

  create(payload: ClienteRequest): Observable<Cliente> {
    return this.http.post<Cliente>(this.baseUrl, payload);
  }

  update(clienteId: string, payload: ClienteUpdateRequest): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.baseUrl}/${clienteId}`, payload);
  }

  delete(clienteId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${clienteId}`);
  }
}
