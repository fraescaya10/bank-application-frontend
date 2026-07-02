export type TipoMovimiento = 'DEBITO' | 'CREDITO';

export interface Movimiento {
  id: number;
  fecha: string;
  tipoMovimiento: TipoMovimiento;
  valor: number;
  saldo: number;
  numeroCuenta: string;
  clienteNombre: string;
  movimientoOrigenId: number | null;
}

export interface MovimientoRequest {
  numeroCuenta: string;
  valor: number;
}
