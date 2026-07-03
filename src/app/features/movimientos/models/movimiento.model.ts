export type TipoMovimiento = 'DEBITO' | 'CREDITO';
export type TipoCuenta = 'AHORRO' | 'CORRIENTE';

export interface Movimiento {
  id: number;
  fecha: string;
  tipoMovimiento: TipoMovimiento;
  valor: number;
  saldo: number;
  numeroCuenta: string;
  tipoCuenta: TipoCuenta;
  clienteNombre: string;
  movimientoOrigenId: number | null;
}

export interface MovimientoRequest {
  numeroCuenta: string;
  valor: number;
}
