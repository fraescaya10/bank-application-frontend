import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../../environments/environment';
import { ClienteFormDialog } from './cliente-form-dialog';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { Cliente } from '../../models/cliente.model';

describe('ClienteFormDialog', () => {
  let httpMock: HttpTestingController;
  let toastService: ToastService;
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
      imports: [ClienteFormDialog],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
    toastService = TestBed.inject(ToastService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function createComponent() {
    const fixture = TestBed.createComponent(ClienteFormDialog);
    fixture.detectChanges();
    return fixture;
  }

  it('requiere contraseña al crear un nuevo cliente', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      form: { controls: { contrasena: { valid: boolean } }; invalid: boolean };
    };

    expect(component.form.controls.contrasena.valid).toBe(false);
    expect(component.form.invalid).toBe(true);
  });

  it('no requiere contraseña al editar un cliente existente', () => {
    const fixture = createComponent();
    fixture.componentRef.setInput('cliente', cliente);
    fixture.detectChanges();

    const component = fixture.componentInstance as unknown as {
      form: { controls: { contrasena: { valid: boolean; value: string } } };
      isEdit: boolean;
    };

    expect(component.isEdit).toBe(true);
    expect(component.form.controls.contrasena.valid).toBe(true);
    expect(component.form.controls.contrasena.value).toBe('');
  });

  it('rellena el formulario con los datos del cliente en modo edición', () => {
    const fixture = createComponent();
    fixture.componentRef.setInput('cliente', cliente);
    fixture.detectChanges();

    const component = fixture.componentInstance as unknown as {
      form: { getRawValue: () => Record<string, unknown> };
    };

    expect(component.form.getRawValue()).toMatchObject({
      nombre: 'Juan Perez',
      identificacion: '1234567890',
      direccion: 'Calle 1',
      telefono: '0999999999',
      estado: true,
    });
  });

  it('crea un cliente con los datos ingresados', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      form: { setValue: (v: Record<string, unknown>) => void };
      submit: () => void;
      saved: { subscribe: (cb: () => void) => void };
    };
    const savedSpy = vi.fn();
    component.saved.subscribe(savedSpy);

    component.form.setValue({
      nombre: 'Ana Lopez',
      genero: 'Femenino',
      edad: 25,
      identificacion: '0987654321',
      direccion: 'Calle 2',
      telefono: '0988888888',
      contrasena: 'password123',
      estado: true,
    });

    component.submit();

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.contrasena).toBe('password123');
    req.flush(cliente);

    expect(savedSpy).toHaveBeenCalled();
  });

  it('actualiza un cliente y omite la contraseña cuando queda en blanco', () => {
    const fixture = createComponent();
    fixture.componentRef.setInput('cliente', cliente);
    fixture.detectChanges();

    const component = fixture.componentInstance as unknown as { submit: () => void };
    component.submit();

    const req = httpMock.expectOne(`${baseUrl}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.contrasena).toBeUndefined();
    req.flush(cliente);
  });

  it('no envía un formulario inválido', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as { submit: () => void };

    component.submit();

    httpMock.expectNone(baseUrl);
  });

  it('muestra errores de campo y un toast cuando la API rechaza el envío', () => {
    const fixture = createComponent();
    fixture.componentRef.setInput('cliente', cliente);
    fixture.detectChanges();

    const component = fixture.componentInstance as unknown as {
      submit: () => void;
      fieldErrors: Record<string, string> | null;
      saving: boolean;
    };
    component.submit();

    httpMock.expectOne(`${baseUrl}/1`).flush(
      { message: 'Datos inválidos', fieldErrors: { identificacion: 'Ya existe' } },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(component.fieldErrors).toEqual({ identificacion: 'Ya existe' });
    expect(component.saving).toBe(false);
    expect(toastService.toasts()[0].message).toBe('Datos inválidos');
  });
});
