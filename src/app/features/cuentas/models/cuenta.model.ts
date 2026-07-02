export type TipoCuenta = 'AHORRO' | 'CORRIENTE';

export interface Cuenta {
  numeroCuenta: string;
  tipoCuenta: TipoCuenta;
  saldoInicial: number;
  saldo: number;
  limiteDiarioRetiro: number;
  estado: boolean;
  clienteId: string;
  clienteNombre: string;
}

export interface CuentaRequest {
  tipoCuenta: TipoCuenta;
  saldoInicial: number;
  limiteDiarioRetiro?: number;
  clienteId: string;
}

export interface CuentaUpdateRequest {
  limiteDiarioRetiro: number;
}
