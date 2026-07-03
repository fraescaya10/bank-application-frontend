import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { errorInterceptor } from './error.interceptor';
import { ToastService } from '../../shared/ui/toast/toast.service';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let toastService: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    toastService = TestBed.inject(ToastService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('muestra un toast de conexión para errores de red (status 0)', () => {
    http.get('/api/clientes').subscribe({ error: () => undefined });

    httpMock.expectOne('/api/clientes').error(new ProgressEvent('error'), { status: 0 });

    expect(toastService.toasts()).toHaveLength(1);
    expect(toastService.toasts()[0].message).toContain('No se pudo conectar');
  });

  it('muestra un toast genérico de error del servidor para respuestas 5xx', () => {
    http.get('/api/clientes').subscribe({ error: () => undefined });

    httpMock.expectOne('/api/clientes').flush(null, { status: 500, statusText: 'Server Error' });

    expect(toastService.toasts()).toHaveLength(1);
    expect(toastService.toasts()[0].message).toContain('error en el servidor');
  });

  it('no muestra un toast para errores de negocio 4xx y los deja propagar', () => {
    let capturedStatus: number | undefined;

    http.get('/api/clientes').subscribe({
      error: (err) => {
        capturedStatus = err.status;
      },
    });

    httpMock
      .expectOne('/api/clientes')
      .flush({ message: 'Cliente no encontrado' }, { status: 404, statusText: 'Not Found' });

    expect(capturedStatus).toBe(404);
    expect(toastService.toasts()).toHaveLength(0);
  });
});
