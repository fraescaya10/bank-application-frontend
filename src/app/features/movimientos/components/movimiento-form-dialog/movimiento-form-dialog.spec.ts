import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../../environments/environment';
import { MovimientoFormDialog } from './movimiento-form-dialog';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { Cuenta } from '../../../cuentas/models/cuenta.model';
import { Movimiento } from '../../models/movimiento.model';

describe('MovimientoFormDialog', () => {
  let httpMock: HttpTestingController;
  let toastService: ToastService;
  const movimientosUrl = `${environment.apiUrl}/movimientos`;
  const cuentasUrl = `${environment.apiUrl}/cuentas`;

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
      imports: [MovimientoFormDialog],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
    toastService = TestBed.inject(ToastService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function createComponent() {
    const fixture = TestBed.createComponent(MovimientoFormDialog);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    httpMock.expectOne(cuentasUrl).flush([cuenta]);
    return fixture;
  }

  it('carga la lista de cuentas al abrirse', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as { cuentas: () => Cuenta[] };

    expect(component.cuentas()).toEqual([cuenta]);
  });

  it('no envía un formulario inválido', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as { submit: () => void };

    component.submit();

    httpMock.expectNone(movimientosUrl);
  });

  it('rechaza un valor igual a cero sin llamar a la API', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      form: { patchValue: (v: Record<string, unknown>) => void };
      submit: () => void;
    };

    component.form.patchValue({ numeroCuenta: '001', valor: 0 });
    component.submit();

    httpMock.expectNone(movimientosUrl);
    expect(toastService.toasts()[0].message).toBe('El valor no puede ser cero.');
  });

  it('crea un movimiento con un valor válido', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      form: { patchValue: (v: Record<string, unknown>) => void };
      submit: () => void;
    };

    component.form.patchValue({ numeroCuenta: '001', valor: -50 });
    component.submit();

    const req = httpMock.expectOne(movimientosUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ numeroCuenta: '001', valor: -50 });
    req.flush(movimiento);
  });

  it('muestra un toast cuando la API rechaza el movimiento', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      form: { patchValue: (v: Record<string, unknown>) => void };
      submit: () => void;
      saving: boolean;
    };

    component.form.patchValue({ numeroCuenta: '001', valor: -5000 });
    component.submit();

    httpMock
      .expectOne(movimientosUrl)
      .flush({ message: 'Saldo no disponible' }, { status: 400, statusText: 'Bad Request' });

    expect(component.saving).toBe(false);
    expect(toastService.toasts()[0].message).toBe('Saldo no disponible');
  });
});
