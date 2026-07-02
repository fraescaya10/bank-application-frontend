import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { EMPTY, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { PageToolbar } from '../../../../shared/ui/page-toolbar/page-toolbar';
import { StatusBadge } from '../../../../shared/ui/status-badge/status-badge';
import { ConfirmDialog } from '../../../../shared/ui/confirm-dialog/confirm-dialog';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { ClienteFormDialog } from '../../components/cliente-form-dialog/cliente-form-dialog';
import { ClienteService } from '../../services/cliente.service';
import { Cliente } from '../../models/cliente.model';

@Component({
  selector: 'app-cliente-list',
  imports: [PageToolbar, StatusBadge, ConfirmDialog, ClienteFormDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cliente-list.html',
  styleUrl: './cliente-list.scss',
})
export class ClienteList implements OnInit {
  private readonly clienteService = inject(ClienteService);
  private readonly toastService = inject(ToastService);

  protected readonly clientes = signal<Cliente[]>([]);
  protected readonly loading = signal(false);
  protected readonly searchTerm = signal('');

  protected readonly openCreateEditForm = signal(false);
  protected readonly clienteToEdit = signal<Cliente | null>(null);
  protected readonly editLoadingId = signal<string | null>(null);

  protected readonly openConfirmDeleteDialog = signal(false);
  protected readonly clienteToDelete = signal<Cliente | null>(null);

  private readonly editRequested$ = new Subject<Cliente>();
  private readonly searchRequested$ = new Subject<string>();

  constructor() {
    this.editRequested$
      .pipe(
        tap((cliente) => this.editLoadingId.set(cliente.clienteId)),
        switchMap((cliente) =>
          this.clienteService.get(cliente.clienteId).pipe(
            catchError((err: HttpErrorResponse) => {
              this.editLoadingId.set(null);
              this.toastService.fromHttpError(err, 'No se pudo cargar el cliente.');
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((fullCliente) => {
        this.editLoadingId.set(null);
        this.clienteToEdit.set(fullCliente);
        this.openCreateEditForm.set(true);
      });

    this.searchRequested$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => this.loading.set(true)),
        switchMap((term) => {
          const query = term.trim();
          const request$ = query ? this.clienteService.search(query) : this.clienteService.list();
          return request$.pipe(
            catchError((err: HttpErrorResponse) => {
              this.loading.set(false);
              this.toastService.fromHttpError(
                err,
                query ? 'No se pudo completar la búsqueda.' : 'No se pudieron cargar los clientes.',
              );
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((clientes) => {
        this.clientes.set(clientes);
        this.loading.set(false);
      });
  }

  ngOnInit(): void {
    this.loadClientes();
  }

  protected loadClientes(): void {
    this.loading.set(true);
    this.clienteService.list().subscribe({
      next: (clientes) => {
        this.clientes.set(clientes);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.toastService.fromHttpError(err, 'No se pudieron cargar los clientes.');
      },
    });
  }

  protected onSearchChange(term: string): void {
    this.searchTerm.set(term);
    this.searchRequested$.next(term);
  }

  protected openCreate(): void {
    this.clienteToEdit.set(null);
    this.openCreateEditForm.set(true);
  }

  protected openEdit(cliente: Cliente): void {
    this.editRequested$.next(cliente);
  }

  protected closeCreateEditForm(): void {
    this.openCreateEditForm.set(false);
  }

  protected onSaved(): void {
    this.openCreateEditForm.set(false);
    this.loadClientes();
  }

  protected askDelete(cliente: Cliente): void {
    this.clienteToDelete.set(cliente);
    this.openConfirmDeleteDialog.set(true);
  }

  protected cancelDelete(): void {
    this.openConfirmDeleteDialog.set(false);
    this.clienteToDelete.set(null);
  }

  protected confirmDelete(): void {
    const cliente = this.clienteToDelete();
    if (!cliente) {
      return;
    }
    this.clienteService.delete(cliente.clienteId).subscribe({
      next: () => {
        this.toastService.success('Cliente eliminado.');
        this.openConfirmDeleteDialog.set(false);
        this.clienteToDelete.set(null);
        this.loadClientes();
      },
      error: (err: HttpErrorResponse) => {
        this.openConfirmDeleteDialog.set(false);
        this.toastService.fromHttpError(err, 'No se pudo eliminar el cliente.');
      },
    });
  }
}
