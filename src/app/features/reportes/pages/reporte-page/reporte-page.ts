import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ClienteService } from '../../../clientes/services/cliente.service';
import { Cliente } from '../../../clientes/models/cliente.model';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { ReporteService } from '../../services/reporte.service';
import { EstadoCuenta, EstadoCuentaPdf } from '../../models/reporte.model';

@Component({
  selector: 'app-reporte-page',
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reporte-page.html',
  styleUrl: './reporte-page.scss',
})
export class ReportePage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly clienteService = inject(ClienteService);
  private readonly reporteService = inject(ReporteService);
  private readonly toastService = inject(ToastService);

  protected readonly clientes = signal<Cliente[]>([]);
  protected readonly loading = signal(false);
  protected readonly downloadingPdf = signal(false);
  protected readonly estadoCuenta = signal<EstadoCuenta | null>(null);

  protected readonly filtersForm = this.fb.nonNullable.group({
    clienteId: ['', [Validators.required]],
    fechaInicio: ['', [Validators.required]],
    fechaFin: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.clienteService.list().subscribe((clientes) => this.clientes.set(clientes));
  }

  protected generar(): void {
    if (this.filtersForm.invalid) {
      this.filtersForm.markAllAsTouched();
      return;
    }

    const { clienteId, fechaInicio, fechaFin } = this.filtersForm.getRawValue();
    this.loading.set(true);
    this.reporteService.getEstadoCuenta(clienteId, fechaInicio, fechaFin).subscribe({
      next: (estadoCuenta) => {
        this.loading.set(false);
        this.estadoCuenta.set(estadoCuenta);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.estadoCuenta.set(null);
        this.toastService.fromHttpError(err, 'No se pudo generar el reporte.');
      },
    });
  }

  protected verPdf(): void {
    if (this.filtersForm.invalid) {
      this.filtersForm.markAllAsTouched();
      return;
    }

    // Se abre antes del fetch async para que el navegador no lo bloquee como pop-up.
    const previewWindow = window.open('', '_blank');

    const { clienteId, fechaInicio, fechaFin } = this.filtersForm.getRawValue();
    this.downloadingPdf.set(true);
    this.reporteService.getEstadoCuentaPdf(clienteId, fechaInicio, fechaFin).subscribe({
      next: (pdf) => {
        this.downloadingPdf.set(false);
        if (!previewWindow) {
          this.toastService.error(
            'El navegador bloqueó la ventana emergente. Habilítala para ver el PDF.',
          );
          return;
        }
        previewWindow.document.title = pdf.nombreArchivo;
        previewWindow.location.href = this.toBlobUrl(pdf);
      },
      error: (err: HttpErrorResponse) => {
        this.downloadingPdf.set(false);
        previewWindow?.close();
        this.toastService.fromHttpError(err, 'No se pudo generar el PDF.');
      },
    });
  }

  private toBlobUrl(pdf: EstadoCuentaPdf): string {
    const byteCharacters = atob(pdf.archivoBase64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const blob = new Blob([new Uint8Array(byteNumbers)], { type: 'application/pdf' });
    return URL.createObjectURL(blob);
  }
}
