import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [ToastService] });
    service = TestBed.inject(ToastService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('agrega un toast de éxito', () => {
    service.success('Guardado.');

    expect(service.toasts()).toEqual([{ id: 1, type: 'success', message: 'Guardado.' }]);
  });

  it('agrega un toast informativo', () => {
    service.info('Aviso.');

    expect(service.toasts()[0]).toMatchObject({ type: 'info', message: 'Aviso.' });
  });

  it('agrega un toast de error', () => {
    service.error('Algo salió mal.');

    expect(service.toasts()[0]).toMatchObject({ type: 'error', message: 'Algo salió mal.' });
  });

  it('asigna ids incrementales a cada toast', () => {
    service.success('Uno');
    service.success('Dos');

    expect(service.toasts().map((t) => t.id)).toEqual([1, 2]);
  });

  it('descarta un toast por id', () => {
    service.success('Uno');
    const id = service.toasts()[0].id;

    service.dismiss(id);

    expect(service.toasts()).toEqual([]);
  });

  it('descarta automáticamente un toast después de 4 segundos', () => {
    vi.useFakeTimers();

    service.success('Uno');
    expect(service.toasts()).toHaveLength(1);

    vi.advanceTimersByTime(4000);

    expect(service.toasts()).toHaveLength(0);
  });

  it('fromHttpError usa el mensaje de la API cuando está presente', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: { message: 'Identificación inválida' },
    });

    service.fromHttpError(err, 'Fallback');

    expect(service.toasts()[0].message).toBe('Identificación inválida');
  });

  it('fromHttpError usa el mensaje por defecto cuando la API no envía mensaje', () => {
    const err = new HttpErrorResponse({ status: 404, error: null });

    service.fromHttpError(err, 'No se pudo cargar el cliente.');

    expect(service.toasts()[0].message).toBe('No se pudo cargar el cliente.');
  });

  it('fromHttpError no muestra nada en errores de red (status 0), lo maneja el interceptor', () => {
    const err = new HttpErrorResponse({ status: 0 });

    service.fromHttpError(err, 'Fallback');

    expect(service.toasts()).toEqual([]);
  });

  it('fromHttpError no muestra nada en errores 5xx, lo maneja el interceptor', () => {
    const err = new HttpErrorResponse({ status: 503 });

    service.fromHttpError(err, 'Fallback');

    expect(service.toasts()).toEqual([]);
  });
});
