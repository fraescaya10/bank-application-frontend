import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { EstadoCuenta, EstadoCuentaPdf } from '../models/reporte.model';

@Injectable({ providedIn: 'root' })
export class ReporteService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/reportes`;

  getEstadoCuenta(
    clienteId: string,
    fechaInicio: string,
    fechaFin: string,
  ): Observable<EstadoCuenta> {
    return this.http.get<EstadoCuenta>(this.baseUrl, {
      params: this.buildParams(clienteId, fechaInicio, fechaFin),
    });
  }

  getEstadoCuentaPdf(
    clienteId: string,
    fechaInicio: string,
    fechaFin: string,
  ): Observable<EstadoCuentaPdf> {
    return this.http.get<EstadoCuentaPdf>(`${this.baseUrl}/pdf`, {
      params: this.buildParams(clienteId, fechaInicio, fechaFin),
    });
  }

  private buildParams(clienteId: string, fechaInicio: string, fechaFin: string): HttpParams {
    return new HttpParams()
      .set('clienteId', clienteId)
      .set('fechaInicio', fechaInicio)
      .set('fechaFin', fechaFin);
  }
}
