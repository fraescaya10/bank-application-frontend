import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../../environments/environment';
import { CuentaFormDialog } from './cuenta-form-dialog';
import { Cuenta } from '../../models/cuenta.model';
import { Cliente } from '../../../clientes/models/cliente.model';

describe('CuentaFormDialog', () => {
  let httpMock: HttpTestingController;
  const cuentasUrl = `${environment.apiUrl}/cuentas`;
  const clientesUrl = `${environment.apiUrl}/clientes`;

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
      imports: [CuentaFormDialog],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function createComponent() {
    const fixture = TestBed.createComponent(CuentaFormDialog);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    httpMock.expectOne(clientesUrl).flush([cliente]);
    return fixture;
  }

  it('carga la lista de clientes una vez al abrirse', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as { clientes: () => Cliente[] };

    expect(component.clientes()).toEqual([cliente]);
  });

  it('deshabilita tipoCuenta, saldoInicial y clienteId en modo edición', () => {
    const fixture = createComponent();
    fixture.componentRef.setInput('cuenta', cuenta);
    fixture.detectChanges();

    const component = fixture.componentInstance as unknown as {
      form: {
        controls: {
          tipoCuenta: { disabled: boolean };
          saldoInicial: { disabled: boolean };
          clienteId: { disabled: boolean };
          limiteDiarioRetiro: { disabled: boolean };
        };
        getRawValue: () => Record<string, unknown>;
      };
      isEdit: boolean;
    };

    expect(component.isEdit).toBe(true);
    expect(component.form.controls.tipoCuenta.disabled).toBe(true);
    expect(component.form.controls.saldoInicial.disabled).toBe(true);
    expect(component.form.controls.clienteId.disabled).toBe(true);
    expect(component.form.controls.limiteDiarioRetiro.disabled).toBe(false);
    expect(component.form.getRawValue()).toMatchObject({ limiteDiarioRetiro: 1000 });
  });

  it('crea una cuenta con el payload completo', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      form: { patchValue: (v: Record<string, unknown>) => void };
      submit: () => void;
    };

    component.form.patchValue({
      tipoCuenta: 'CORRIENTE',
      saldoInicial: 500,
      limiteDiarioRetiro: 2000,
      clienteId: '1',
    });
    component.submit();

    const req = httpMock.expectOne(cuentasUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      tipoCuenta: 'CORRIENTE',
      saldoInicial: 500,
      clienteId: '1',
      limiteDiarioRetiro: 2000,
    });
    req.flush(cuenta);
  });

  it('actualiza una cuenta enviando solo limiteDiarioRetiro al enviar', () => {
    const fixture = createComponent();
    fixture.componentRef.setInput('cuenta', cuenta);
    fixture.detectChanges();

    const component = fixture.componentInstance as unknown as {
      form: { controls: { limiteDiarioRetiro: { setValue: (v: number) => void } } };
      submit: () => void;
    };
    component.form.controls.limiteDiarioRetiro.setValue(3000);
    component.submit();

    const req = httpMock.expectOne(`${cuentasUrl}/001`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ limiteDiarioRetiro: 3000 });
    req.flush(cuenta);
  });

  it('no envía un formulario inválido', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as { submit: () => void };

    component.submit();

    httpMock.expectNone(cuentasUrl);
  });
});
