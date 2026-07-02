import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../../shared/ui/modal/modal';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { MovimientoService } from '../../services/movimiento.service';
import { CuentaService } from '../../../cuentas/services/cuenta.service';
import { Cuenta } from '../../../cuentas/models/cuenta.model';

@Component({
  selector: 'app-movimiento-form-dialog',
  imports: [Modal, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './movimiento-form-dialog.html',
  styleUrl: './movimiento-form-dialog.scss',
})
export class MovimientoFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly movimientoService = inject(MovimientoService);
  private readonly cuentaService = inject(CuentaService);
  private readonly toastService = inject(ToastService);

  readonly open = input(false);
  readonly closeRequested = output<void>();
  readonly saved = output<void>();

  protected saving = false;
  protected readonly cuentas = signal<Cuenta[]>([]);

  protected readonly form = this.fb.nonNullable.group({
    numeroCuenta: ['', [Validators.required]],
    valor: [0, [Validators.required]],
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        this.cuentaService.list().subscribe((cuentas) => this.cuentas.set(cuentas));
        this.form.reset({ numeroCuenta: '', valor: 0 });
      }
    });
  }

  protected close(): void {
    this.closeRequested.emit();
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { numeroCuenta, valor } = this.form.getRawValue();

    if (valor === 0) {
      this.toastService.error('El valor no puede ser cero.');
      return;
    }

    this.saving = true;
    this.movimientoService.create({ numeroCuenta, valor }).subscribe({
      next: () => {
        this.saving = false;
        this.toastService.success('Movimiento registrado.');
        this.saved.emit();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.toastService.fromHttpError(err, 'No se pudo registrar el movimiento.');
      },
    });
  }
}
