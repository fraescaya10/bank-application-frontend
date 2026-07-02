import { TipoCuenta } from '../../cuentas/models/cuenta.model';

export interface CuentaEstado {
  numeroCuenta: string;
  tipoCuenta: TipoCuenta;
  saldoInicial: number;
  saldo: number;
  totalDebitos: number;
  totalCreditos: number;
}

export interface EstadoCuenta {
  clienteId: string;
  clienteNombre: string;
  fechaInicio: string;
  fechaFin: string;
  cuentas: CuentaEstado[];
}

export interface EstadoCuentaPdf {
  nombreArchivo: string;
  archivoBase64: string;
}
