import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { ClienteService } from './cliente.service';
import { Cliente, ClienteRequest, ClienteUpdateRequest } from '../models/cliente.model';

describe('ClienteService', () => {
  let service: ClienteService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}/clientes`;

  const cliente: Cliente = {
    clienteId: '1',
    nombre: 'Juan Perez',
    genero: 'Masculino',
    edad: 30,
    identificacion: '1234567890',
    direccion: 'Calle 1',
    telefono: '0999999999',
    estado: true,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ClienteService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ClienteService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('lista todos los clientes', () => {
    service.list().subscribe((result) => {
      expect(result).toEqual([cliente]);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush([cliente]);
  });

  it('busca clientes por parámetro de consulta', () => {
    service.search('Juan').subscribe((result) => {
      expect(result).toEqual([cliente]);
    });

    const req = httpMock.expectOne((r) => r.url === `${baseUrl}/search`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('query')).toBe('Juan');
    req.flush([cliente]);
  });

  it('obtiene un cliente por id', () => {
    service.get('1').subscribe((result) => {
      expect(result).toEqual(cliente);
    });

    const req = httpMock.expectOne(`${baseUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(cliente);
  });

  it('crea un cliente con POST', () => {
    const payload: ClienteRequest = {
      nombre: 'Juan Perez',
      genero: 'Masculino',
      edad: 30,
      identificacion: '1234567890',
      direccion: 'Calle 1',
      telefono: '0999999999',
      contrasena: 'secretpass',
    };

    service.create(payload).subscribe((result) => {
      expect(result).toEqual(cliente);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(cliente);
  });

  it('actualiza un cliente con PUT', () => {
    const payload: ClienteUpdateRequest = { ...cliente, contrasena: undefined };

    service.update('1', payload).subscribe((result) => {
      expect(result).toEqual(cliente);
    });

    const req = httpMock.expectOne(`${baseUrl}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush(cliente);
  });

  it('elimina un cliente con DELETE', () => {
    service.delete('1').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
