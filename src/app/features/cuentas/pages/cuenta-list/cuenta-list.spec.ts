import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../../environments/environment';
import { CuentaList } from './cuenta-list';
import { Cuenta } from '../../models/cuenta.model';

describe('CuentaList', () => {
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
      imports: [CuentaList],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    vi.useRealTimers();
  });

  function createComponent() {
    const fixture = TestBed.createComponent(CuentaList);
    fixture.detectChanges();
    httpMock.expectOne(baseUrl).flush([cuenta]);
    return fixture;
  }

  it('carga las cuentas al iniciar', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      cuentas: () => Cuenta[];
      loading: () => boolean;
    };

    expect(component.cuentas()).toEqual([cuenta]);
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
    req.flush([cuenta]);
  });

  it('muestra un toast de error cuando falla la búsqueda', () => {
    vi.useFakeTimers();
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      onSearchChange: (term: string) => void;
      loading: () => boolean;
    };

    component.onSearchChange('001');
    vi.advanceTimersByTime(300);

    httpMock
      .expectOne((r) => r.url === `${baseUrl}/search`)
      .flush({ message: 'Error' }, { status: 400, statusText: 'Bad Request' });

    expect(component.loading()).toBe(false);
  });

  it('abre el formulario de creación sin cuenta seleccionada', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      openCreate: () => void;
      openCreateEditForm: () => boolean;
      cuentaToEdit: () => Cuenta | null;
    };

    component.openCreate();

    expect(component.openCreateEditForm()).toBe(true);
    expect(component.cuentaToEdit()).toBeNull();
  });

  it('obtiene la cuenta completa y abre el formulario de edición en openEdit()', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      openEdit: (c: Cuenta) => void;
      openCreateEditForm: () => boolean;
      cuentaToEdit: () => Cuenta | null;
      editLoadingId: () => string | null;
    };

    component.openEdit(cuenta);
    expect(component.editLoadingId()).toBe('001');

    httpMock.expectOne(`${baseUrl}/001`).flush(cuenta);

    expect(component.editLoadingId()).toBeNull();
    expect(component.openCreateEditForm()).toBe(true);
    expect(component.cuentaToEdit()).toEqual(cuenta);
  });

  it('pide confirmación antes de eliminar y recarga la lista al confirmar', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      askDelete: (c: Cuenta) => void;
      confirmDelete: () => void;
      openConfirmDeleteDialog: () => boolean;
      cuentaToDelete: () => Cuenta | null;
    };

    component.askDelete(cuenta);
    expect(component.openConfirmDeleteDialog()).toBe(true);
    expect(component.cuentaToDelete()).toEqual(cuenta);

    component.confirmDelete();
    httpMock.expectOne(`${baseUrl}/001`).flush(null);

    expect(component.openConfirmDeleteDialog()).toBe(false);
    expect(component.cuentaToDelete()).toBeNull();

    httpMock.expectOne(baseUrl).flush([]);
  });

  it('cancela la confirmación de eliminación sin llamar a la API', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      askDelete: (c: Cuenta) => void;
      cancelDelete: () => void;
      openConfirmDeleteDialog: () => boolean;
    };

    component.askDelete(cuenta);
    component.cancelDelete();

    expect(component.openConfirmDeleteDialog()).toBe(false);
    httpMock.expectNone(`${baseUrl}/001`);
  });
});
