import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { ReporteService } from './reporte.service';
import { EstadoCuenta, EstadoCuentaPdf } from '../models/reporte.model';

describe('ReporteService', () => {
  let service: ReporteService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}/reportes`;

  const estadoCuenta: EstadoCuenta = {
    clienteId: '1',
    clienteNombre: 'Juan Perez',
    fechaInicio: '2026-07-01',
    fechaFin: '2026-07-31',
    cuentas: [],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ReporteService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ReporteService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('solicita el estado de cuenta con clienteId y rango de fechas', () => {
    service.getEstadoCuenta('1', '2026-07-01', '2026-07-31').subscribe((result) => {
      expect(result).toEqual(estadoCuenta);
    });

    const req = httpMock.expectOne((r) => r.url === baseUrl);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('clienteId')).toBe('1');
    expect(req.request.params.get('fechaInicio')).toBe('2026-07-01');
    expect(req.request.params.get('fechaFin')).toBe('2026-07-31');
    req.flush(estadoCuenta);
  });

  it('solicita el estado de cuenta en pdf con los mismos parámetros en la ruta /pdf', () => {
    const pdf: EstadoCuentaPdf = { nombreArchivo: 'estado.pdf', archivoBase64: 'AAAA' };

    service.getEstadoCuentaPdf('1', '2026-07-01', '2026-07-31').subscribe((result) => {
      expect(result).toEqual(pdf);
    });

    const req = httpMock.expectOne((r) => r.url === `${baseUrl}/pdf`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('clienteId')).toBe('1');
    expect(req.request.params.get('fechaInicio')).toBe('2026-07-01');
    expect(req.request.params.get('fechaFin')).toBe('2026-07-31');
    req.flush(pdf);
  });
});
