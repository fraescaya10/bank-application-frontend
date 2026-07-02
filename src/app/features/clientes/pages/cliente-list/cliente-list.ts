import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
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

  protected readonly openConfirmDeleteDialog = signal(false);
  protected readonly clienteToDelete = signal<Cliente | null>(null);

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
    const query = term.trim();
    if (!query) {
      this.loadClientes();
      return;
    }
    this.loading.set(true);
    this.clienteService.search(query).subscribe({
      next: (clientes) => {
        this.clientes.set(clientes);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.toastService.fromHttpError(err, 'No se pudo completar la búsqueda.');
      },
    });
  }

  protected openCreate(): void {
    this.clienteToEdit.set(null);
    this.openCreateEditForm.set(true);
  }

  protected openEdit(cliente: Cliente): void {
    this.clienteToEdit.set(cliente);
    this.openCreateEditForm.set(true);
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
