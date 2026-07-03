import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { CuentaService } from './cuenta.service';
import { Cuenta, CuentaRequest, CuentaUpdateRequest } from '../models/cuenta.model';

describe('CuentaService', () => {
  let service: CuentaService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}/cuentas`;

  const cuenta: Cuenta = {
    numeroCuenta: '001',
    tipoCuenta: 'AHORRO',
    saldoInicial: 100,
    saldo: 100,
    limiteDiarioRetiro: 1000,
    estado: true,
    clienteId: '1',
    clienteNombre: 'Juan Perez',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CuentaService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CuentaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('lista todas las cuentas', () => {
    service.list().subscribe((result) => {
      expect(result).toEqual([cuenta]);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush([cuenta]);
  });

  it('busca cuentas por parámetro de consulta', () => {
    service.search('001').subscribe((result) => {
      expect(result).toEqual([cuenta]);
    });

    const req = httpMock.expectOne((r) => r.url === `${baseUrl}/search`);
    expect(req.request.params.get('query')).toBe('001');
    req.flush([cuenta]);
  });

  it('obtiene una cuenta por número de cuenta', () => {
    service.get('001').subscribe((result) => {
      expect(result).toEqual(cuenta);
    });

    const req = httpMock.expectOne(`${baseUrl}/001`);
    expect(req.request.method).toBe('GET');
    req.flush(cuenta);
  });

  it('crea una cuenta con POST', () => {
    const payload: CuentaRequest = {
      tipoCuenta: 'AHORRO',
      saldoInicial: 100,
      limiteDiarioRetiro: 1000,
      clienteId: '1',
    };

    service.create(payload).subscribe((result) => {
      expect(result).toEqual(cuenta);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(cuenta);
  });

  it('actualiza una cuenta con PATCH', () => {
    const payload: CuentaUpdateRequest = { limiteDiarioRetiro: 500 };

    service.update('001', payload).subscribe((result) => {
      expect(result).toEqual(cuenta);
    });

    const req = httpMock.expectOne(`${baseUrl}/001`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual(payload);
    req.flush(cuenta);
  });

  it('elimina una cuenta con DELETE', () => {
    service.delete('001').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/001`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
