import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { EMPTY, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { PageToolbar } from '../../../../shared/ui/page-toolbar/page-toolbar';
import { StatusBadge } from '../../../../shared/ui/status-badge/status-badge';
import { ConfirmDialog } from '../../../../shared/ui/confirm-dialog/confirm-dialog';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { CuentaFormDialog } from '../../components/cuenta-form-dialog/cuenta-form-dialog';
import { CuentaService } from '../../services/cuenta.service';
import { Cuenta } from '../../models/cuenta.model';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-cuenta-list',
  imports: [PageToolbar, StatusBadge, ConfirmDialog, CuentaFormDialog, CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cuenta-list.html',
  styleUrl: './cuenta-list.scss',
})
export class CuentaList implements OnInit {
  private readonly cuentaService = inject(CuentaService);
  private readonly toastService = inject(ToastService);

  protected readonly cuentas = signal<Cuenta[]>([]);
  protected readonly loading = signal(false);
  protected readonly searchTerm = signal('');

  protected readonly openCreateEditForm = signal(false);
  protected readonly cuentaToEdit = signal<Cuenta | null>(null);
  protected readonly editLoadingId = signal<string | null>(null);

  protected readonly openConfirmDeleteDialog = signal(false);
  protected readonly cuentaToDelete = signal<Cuenta | null>(null);

  private readonly searchRequested$ = new Subject<string>();
  private readonly editRequested$ = new Subject<Cuenta>();

  constructor() {
    this.searchRequested$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => this.loading.set(true)),
        switchMap((term) => {
          const query = term.trim();
          const request$ = query ? this.cuentaService.search(query) : this.cuentaService.list();
          return request$.pipe(
            catchError((err: HttpErrorResponse) => {
              this.loading.set(false);
              this.toastService.fromHttpError(
                err,
                query ? 'No se pudo completar la búsqueda.' : 'No se pudieron cargar las cuentas.',
              );
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((cuentas) => {
        this.cuentas.set(cuentas);
        this.loading.set(false);
      });

    this.editRequested$
      .pipe(
        tap((cuenta) => this.editLoadingId.set(cuenta.numeroCuenta)),
        switchMap((cuenta) =>
          this.cuentaService.get(cuenta.numeroCuenta).pipe(
            catchError((err: HttpErrorResponse) => {
              this.editLoadingId.set(null);
              this.toastService.fromHttpError(err, 'No se pudo cargar la cuenta.');
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((fullCuenta) => {
        this.editLoadingId.set(null);
        this.cuentaToEdit.set(fullCuenta);
        this.openCreateEditForm.set(true);
      });
  }

  ngOnInit(): void {
    this.loadCuentas();
  }

  protected loadCuentas(): void {
    this.loading.set(true);
    this.cuentaService.list().subscribe({
      next: (cuentas) => {
        this.cuentas.set(cuentas);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.toastService.fromHttpError(err, 'No se pudieron cargar las cuentas.');
      },
    });
  }

  protected onSearchChange(term: string): void {
    this.searchTerm.set(term);
    this.searchRequested$.next(term);
  }

  protected openCreate(): void {
    this.cuentaToEdit.set(null);
    this.openCreateEditForm.set(true);
  }

  protected openEdit(cuenta: Cuenta): void {
    this.editRequested$.next(cuenta);
  }

  protected closeCreateEditForm(): void {
    this.openCreateEditForm.set(false);
  }

  protected onSaved(): void {
    this.openCreateEditForm.set(false);
    this.loadCuentas();
  }

  protected askDelete(cuenta: Cuenta): void {
    this.cuentaToDelete.set(cuenta);
    this.openConfirmDeleteDialog.set(true);
  }

  protected cancelDelete(): void {
    this.openConfirmDeleteDialog.set(false);
    this.cuentaToDelete.set(null);
  }

  protected confirmDelete(): void {
    const cuenta = this.cuentaToDelete();
    if (!cuenta) {
      return;
    }
    this.cuentaService.delete(cuenta.numeroCuenta).subscribe({
      next: () => {
        this.toastService.success('Cuenta eliminada.');
        this.openConfirmDeleteDialog.set(false);
        this.cuentaToDelete.set(null);
        this.loadCuentas();
      },
      error: (err: HttpErrorResponse) => {
        this.openConfirmDeleteDialog.set(false);
        this.toastService.fromHttpError(err, 'No se pudo eliminar la cuenta.');
      },
    });
  }
}
