import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { MovimientoService } from './movimiento.service';
import { Movimiento, MovimientoRequest } from '../models/movimiento.model';

describe('MovimientoService', () => {
  let service: MovimientoService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}/movimientos`;

  const movimiento: Movimiento = {
    id: 1,
    fecha: '2026-07-01T00:00:00Z',
    tipoMovimiento: 'CREDITO',
    valor: 100,
    saldo: 200,
    numeroCuenta: '001',
    tipoCuenta: 'AHORRO',
    clienteNombre: 'Juan Perez',
    movimientoOrigenId: null,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MovimientoService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MovimientoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('lista todos los movimientos cuando no se indica número de cuenta', () => {
    service.list().subscribe((result) => {
      expect(result).toEqual([movimiento]);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.keys().length).toBe(0);
    req.flush([movimiento]);
  });

  it('filtra movimientos por número de cuenta cuando se indica', () => {
    service.list('001').subscribe((result) => {
      expect(result).toEqual([movimiento]);
    });

    const req = httpMock.expectOne((r) => r.url === baseUrl);
    expect(req.request.params.get('numeroCuenta')).toBe('001');
    req.flush([movimiento]);
  });

  it('busca movimientos por parámetro de consulta', () => {
    service.search('001').subscribe((result) => {
      expect(result).toEqual([movimiento]);
    });

    const req = httpMock.expectOne((r) => r.url === `${baseUrl}/search`);
    expect(req.request.params.get('query')).toBe('001');
    req.flush([movimiento]);
  });

  it('obtiene un movimiento por id', () => {
    service.get(1).subscribe((result) => {
      expect(result).toEqual(movimiento);
    });

    const req = httpMock.expectOne(`${baseUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(movimiento);
  });

  it('crea un movimiento con POST', () => {
    const payload: MovimientoRequest = { numeroCuenta: '001', valor: 100 };

    service.create(payload).subscribe((result) => {
      expect(result).toEqual(movimiento);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(movimiento);
  });

  it('reversa un movimiento con POST a /reversar', () => {
    service.reversar(1).subscribe((result) => {
      expect(result).toEqual(movimiento);
    });

    const req = httpMock.expectOne(`${baseUrl}/1/reversar`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({});
    req.flush(movimiento);
  });
});
