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
import { CuentaService } from '../../services/cuenta.service';
import { Cuenta, TipoCuenta } from '../../models/cuenta.model';
import { ClienteService } from '../../../clientes/services/cliente.service';
import { Cliente } from '../../../clientes/models/cliente.model';

@Component({
  selector: 'app-cuenta-form-dialog',
  imports: [Modal, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cuenta-form-dialog.html',
  styleUrl: './cuenta-form-dialog.scss',
})
export class CuentaFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly cuentaService = inject(CuentaService);
  private readonly clienteService = inject(ClienteService);
  private readonly toastService = inject(ToastService);

  readonly open = input(false);
  readonly cuenta = input<Cuenta | null>(null);
  readonly closeRequested = output<void>();
  readonly saved = output<void>();

  protected saving = false;
  protected readonly clientes = signal<Cliente[]>([]);

  protected readonly form = this.fb.nonNullable.group({
    tipoCuenta: ['AHORRO' as TipoCuenta, [Validators.required]],
    saldoInicial: [0, [Validators.required, Validators.min(0)]],
    limiteDiarioRetiro: [1000, [Validators.required, Validators.min(0)]],
    clienteId: ['', [Validators.required]],
  });

  constructor() {
    effect(() => {
      if (this.open() && this.clientes().length === 0) {
        this.clienteService.list().subscribe((clientes) => this.clientes.set(clientes));
      }
    });

    effect(() => {
      const current = this.cuenta();
      if (current) {
        this.form.patchValue({
          tipoCuenta: current.tipoCuenta,
          saldoInicial: current.saldoInicial,
          limiteDiarioRetiro: current.limiteDiarioRetiro,
          clienteId: current.clienteId,
        });
        this.form.controls.tipoCuenta.disable();
        this.form.controls.saldoInicial.disable();
        this.form.controls.clienteId.disable();
      } else {
        this.form.reset({
          tipoCuenta: 'AHORRO',
          saldoInicial: 0,
          limiteDiarioRetiro: 1000,
          clienteId: '',
        });
        this.form.controls.tipoCuenta.enable();
        this.form.controls.saldoInicial.enable();
        this.form.controls.clienteId.enable();
      }
    });
  }

  protected get isEdit(): boolean {
    return this.cuenta() !== null;
  }

  protected close(): void {
    this.closeRequested.emit();
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    const current = this.cuenta();
    const { limiteDiarioRetiro, ...rest } = this.form.getRawValue();

    const request$ = current
      ? this.cuentaService.update(current.numeroCuenta, {
          limiteDiarioRetiro: limiteDiarioRetiro,
        })
      : this.cuentaService.create({
          limiteDiarioRetiro,
          ...rest,
        });

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.toastService.success(current ? 'Cuenta actualizada.' : 'Cuenta creada.');
        this.saved.emit();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.toastService.fromHttpError(err, 'No se pudo guardar la cuenta.');
      },
    });
  }
}
