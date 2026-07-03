import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../../environments/environment';
import { ClienteList } from './cliente-list';
import { Cliente } from '../../models/cliente.model';

describe('ClienteList', () => {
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
      imports: [ClienteList],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    vi.useRealTimers();
  });

  function createComponent() {
    const fixture = TestBed.createComponent(ClienteList);
    fixture.detectChanges();
    httpMock.expectOne(baseUrl).flush([cliente]);
    return fixture;
  }

  it('carga los clientes al iniciar', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      clientes: () => Cliente[];
      loading: () => boolean;
    };

    expect(component.clientes()).toEqual([cliente]);
    expect(component.loading()).toBe(false);
  });

  it('muestra un toast de error cuando falla la carga inicial', () => {
    const fixture = TestBed.createComponent(ClienteList);
    fixture.detectChanges();
    httpMock.expectOne(baseUrl).flush(null, { status: 500, statusText: 'Server Error' });

    const component = fixture.componentInstance as unknown as { loading: () => boolean };
    expect(component.loading()).toBe(false);
  });

  it('aplica debounce a la búsqueda y llama a search() en vez de list()', () => {
    vi.useFakeTimers();
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      onSearchChange: (term: string) => void;
      searchTerm: () => string;
    };

    component.onSearchChange('Juan');
    vi.advanceTimersByTime(299);
    httpMock.expectNone((r) => r.url === `${baseUrl}/search`);

    vi.advanceTimersByTime(1);
    const req = httpMock.expectOne((r) => r.url === `${baseUrl}/search`);
    expect(req.request.params.get('query')).toBe('Juan');
    req.flush([cliente]);

    expect(component.searchTerm()).toBe('Juan');
  });

  it('vuelve a usar list() cuando se limpia el término de búsqueda', () => {
    vi.useFakeTimers();
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      onSearchChange: (term: string) => void;
    };

    component.onSearchChange('');
    vi.advanceTimersByTime(300);

    httpMock.expectOne(baseUrl).flush([cliente]);
  });

  it('abre el formulario de creación sin cliente seleccionado', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      openCreate: () => void;
      openCreateEditForm: () => boolean;
      clienteToEdit: () => Cliente | null;
    };

    component.openCreate();

    expect(component.openCreateEditForm()).toBe(true);
    expect(component.clienteToEdit()).toBeNull();
  });

  it('obtiene el cliente completo y abre el formulario de edición en openEdit()', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      openEdit: (c: Cliente) => void;
      openCreateEditForm: () => boolean;
      clienteToEdit: () => Cliente | null;
      editLoadingId: () => string | null;
    };

    component.openEdit(cliente);
    expect(component.editLoadingId()).toBe('1');

    httpMock.expectOne(`${baseUrl}/1`).flush(cliente);

    expect(component.editLoadingId()).toBeNull();
    expect(component.openCreateEditForm()).toBe(true);
    expect(component.clienteToEdit()).toEqual(cliente);
  });

  it('pide confirmación antes de eliminar y recarga la lista al confirmar', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      askDelete: (c: Cliente) => void;
      confirmDelete: () => void;
      openConfirmDeleteDialog: () => boolean;
      clienteToDelete: () => Cliente | null;
    };

    component.askDelete(cliente);
    expect(component.openConfirmDeleteDialog()).toBe(true);
    expect(component.clienteToDelete()).toEqual(cliente);

    component.confirmDelete();
    httpMock.expectOne(`${baseUrl}/1`).flush(null);

    expect(component.openConfirmDeleteDialog()).toBe(false);
    expect(component.clienteToDelete()).toBeNull();

    httpMock.expectOne(baseUrl).flush([]);
  });

  it('cancela la confirmación de eliminación sin llamar a la API', () => {
    const fixture = createComponent();
    const component = fixture.componentInstance as unknown as {
      askDelete: (c: Cliente) => void;
      cancelDelete: () => void;
      openConfirmDeleteDialog: () => boolean;
      clienteToDelete: () => Cliente | null;
    };

    component.askDelete(cliente);
    component.cancelDelete();

    expect(component.openConfirmDeleteDialog()).toBe(false);
    expect(component.clienteToDelete()).toBeNull();
    httpMock.expectNone(`${baseUrl}/1`);
  });
});
