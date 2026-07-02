import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../../../shared/ui/modal/modal';
import { ToastService } from '../../../../shared/ui/toast/toast.service';
import { ApiErrorResponse } from '../../../../shared/models/api-error.model';
import { ClienteService } from '../../services/cliente.service';
import { Cliente } from '../../models/cliente.model';

@Component({
  selector: 'app-cliente-form-dialog',
  imports: [Modal, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cliente-form-dialog.html',
  styleUrl: './cliente-form-dialog.scss',
})
export class ClienteFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly clienteService = inject(ClienteService);
  private readonly toastService = inject(ToastService);

  readonly open = input(false);
  readonly cliente = input<Cliente | null>(null);
  readonly closeRequested = output<void>();
  readonly saved = output<void>();

  protected saving = false;
  protected fieldErrors: Record<string, string> | null = null;

  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(150)]],
    genero: ['', [Validators.required]],
    edad: [18, [Validators.required, Validators.min(0), Validators.max(120)]],
    identificacion: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(13)]],
    direccion: ['', [Validators.required, Validators.maxLength(200)]],
    telefono: ['', [Validators.required, Validators.maxLength(20)]],
    contrasena: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
    estado: [true],
  });

  constructor() {
    effect(() => {
      const current = this.cliente();
      this.fieldErrors = null;

      this.form.controls.contrasena.setValidators(
        current
          ? [Validators.minLength(8), Validators.maxLength(72)]
          : [Validators.required, Validators.minLength(8), Validators.maxLength(72)],
      );
      this.form.controls.contrasena.updateValueAndValidity();

      if (current) {
        this.form.patchValue({
          nombre: current.nombre,
          genero: current.genero,
          edad: current.edad,
          identificacion: current.identificacion,
          direccion: current.direccion,
          telefono: current.telefono,
          contrasena: '',
          estado: current.estado,
        });
      } else {
        this.form.reset({
          nombre: '',
          genero: '',
          edad: 18,
          identificacion: '',
          direccion: '',
          telefono: '',
          contrasena: '',
          estado: true,
        });
      }
    });
  }

  protected get isEdit(): boolean {
    return this.cliente() !== null;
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
    this.fieldErrors = null;
    const { contrasena, ...rest } = this.form.getRawValue();
    const current = this.cliente();
    const request$ = current
      ? this.clienteService.update(current.clienteId, {
          ...rest,
          contrasena: contrasena ? contrasena : undefined,
        })
      : this.clienteService.create({ ...rest, contrasena });

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.toastService.success(current ? 'Cliente actualizado.' : 'Cliente creado.');
        this.saved.emit();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        const body = err.error as ApiErrorResponse | undefined;
        this.fieldErrors = body?.fieldErrors ?? null;
        this.toastService.fromHttpError(err, 'No se pudo guardar el cliente.');
      },
    });
  }
}
