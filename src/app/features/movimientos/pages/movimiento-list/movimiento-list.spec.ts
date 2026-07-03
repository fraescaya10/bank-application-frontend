import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../../environments/environment';
import { MovimientoList } from './movimiento-list';
import { Movimiento } from '../../models/movimiento.model';

describe('MovimientoList', () => {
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
      imports: [MovimientoList],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    vi.useRealTimers();
  });

  function createComponent() {
    const fixture = TestBed.createComponent(MovimientoList);
    fixture.detectChanges();
    httpMock.expectOne(baseUrl).flush([movimiento]);
    return fixture;
  }

  it('carga los movimientos al iniciar', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      movimientos: () => Movimiento[];
      loading: () => boolean;
    };

    expect(component.movimientos()).toEqual([movimiento]);
    expect(component.loading()).toBe(false);
  });

  it('aplica debounce a la búsqueda y llama a search() en vez de list()', () => {
    vi.useFakeTimers();
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      onSearchChange: (term: string) => void;
    };

    component.onSearchChange('001');
    vi.advanceTimersByTime(299);
    httpMock.expectNone((r) => r.url === `${baseUrl}/search`);

    vi.advanceTimersByTime(1);
    const req = httpMock.expectOne((r) => r.url === `${baseUrl}/search`);
    expect(req.request.params.get('query')).toBe('001');
    req.flush([movimiento]);
  });

  it('abre el formulario de creación', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      openCreate: () => void;
      openCreateForm: () => boolean;
    };

    component.openCreate();

    expect(component.openCreateForm()).toBe(true);
  });

  it('pide confirmación antes de reversar y recarga la lista al confirmar', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      askReversar: (m: Movimiento) => void;
      confirmReversar: () => void;
      openConfirmReverseDialog: () => boolean;
      movimientoToReversar: () => Movimiento | null;
    };

    component.askReversar(movimiento);
    expect(component.openConfirmReverseDialog()).toBe(true);
    expect(component.movimientoToReversar()).toEqual(movimiento);

    component.confirmReversar();
    httpMock.expectOne(`${baseUrl}/1/reversar`).flush(movimiento);

    expect(component.openConfirmReverseDialog()).toBe(false);
    expect(component.movimientoToReversar()).toBeNull();

    httpMock.expectOne(baseUrl).flush([]);
  });

  it('cancela la confirmación de reversión sin llamar a la API', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      askReversar: (m: Movimiento) => void;
      cancelReversar: () => void;
      openConfirmReverseDialog: () => boolean;
    };

    component.askReversar(movimiento);
    component.cancelReversar();

    expect(component.openConfirmReverseDialog()).toBe(false);
    httpMock.expectNone(`${baseUrl}/1/reversar`);
  });

  it('muestra un toast de error y cierra el diálogo cuando falla la reversión', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      askReversar: (m: Movimiento) => void;
      confirmReversar: () => void;
      openConfirmReverseDialog: () => boolean;
    };

    component.askReversar(movimiento);
    component.confirmReversar();

    httpMock
      .expectOne(`${baseUrl}/1/reversar`)
      .flush({ message: 'No se puede reversar' }, { status: 400, statusText: 'Bad Request' });

    expect(component.openConfirmReverseDialog()).toBe(false);
  });
});
