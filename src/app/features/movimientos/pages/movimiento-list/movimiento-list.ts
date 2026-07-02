import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { EMPTY, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { PageToolbar } from '../../../../shared/ui/page-toolbar/page-toolbar';
import { ConfirmDialog } from '../../../../shared/ui/confirm-dialog/confirm-dialog';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { MovimientoFormDialog } from '../../components/movimiento-form-dialog/movimiento-form-dialog';
import { MovimientoService } from '../../services/movimiento.service';
import { Movimiento } from '../../models/movimiento.model';

@Component({
  selector: 'app-movimiento-list',
  imports: [PageToolbar, ConfirmDialog, MovimientoFormDialog, DatePipe, CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './movimiento-list.html',
  styleUrl: './movimiento-list.scss',
})
export class MovimientoList implements OnInit {
  private readonly movimientoService = inject(MovimientoService);
  private readonly toastService = inject(ToastService);

  protected readonly movimientos = signal<Movimiento[]>([]);
  protected readonly loading = signal(false);
  protected readonly searchTerm = signal('');

  protected readonly openCreateForm = signal(false);

  protected readonly openConfirmReverseDialog = signal(false);
  protected readonly movimientoToReversar = signal<Movimiento | null>(null);

  private readonly searchRequested$ = new Subject<string>();

  constructor() {
    this.searchRequested$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => this.loading.set(true)),
        switchMap((term) => {
          const query = term.trim();
          const request$ = query
            ? this.movimientoService.search(query)
            : this.movimientoService.list();
          return request$.pipe(
            catchError((err: HttpErrorResponse) => {
              this.loading.set(false);
              this.toastService.fromHttpError(
                err,
                query ? 'No se pudo completar la búsqueda.' : 'No se pudieron cargar los movimientos.',
              );
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((movimientos) => {
        this.movimientos.set(movimientos);
        this.loading.set(false);
      });
  }

  ngOnInit(): void {
    this.loadMovimientos();
  }

  protected loadMovimientos(): void {
    this.loading.set(true);
    this.movimientoService.list().subscribe({
      next: (movimientos) => {
        this.movimientos.set(movimientos);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.toastService.fromHttpError(err, 'No se pudieron cargar los movimientos.');
      },
    });
  }

  protected onSearchChange(term: string): void {
    this.searchTerm.set(term);
    this.searchRequested$.next(term);
  }

  protected openCreate(): void {
    this.openCreateForm.set(true);
  }

  protected closeCreateForm(): void {
    this.openCreateForm.set(false);
  }

  protected onSaved(): void {
    this.openCreateForm.set(false);
    this.loadMovimientos();
  }

  protected askReversar(movimiento: Movimiento): void {
    this.movimientoToReversar.set(movimiento);
    this.openConfirmReverseDialog.set(true);
  }

  protected cancelReversar(): void {
    this.openConfirmReverseDialog.set(false);
    this.movimientoToReversar.set(null);
  }

  protected confirmReversar(): void {
    const movimiento = this.movimientoToReversar();
    if (!movimiento) {
      return;
    }
    this.movimientoService.reversar(movimiento.id).subscribe({
      next: () => {
        this.toastService.success('Movimiento reversado.');
        this.openConfirmReverseDialog.set(false);
        this.movimientoToReversar.set(null);
        this.loadMovimientos();
      },
      error: (err: HttpErrorResponse) => {
        this.openConfirmReverseDialog.set(false);
        this.toastService.fromHttpError(err, 'No se pudo reversar el movimiento.');
      },
    });
  }
}
