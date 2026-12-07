export type MetodoPago = 'EFECTIVO' | 'TARJETA' | 'YAPE' | 'PLIN' | 'TRANSFERENCIA';
export type EstadoPago = 'PENDIENTE' | 'COMPLETADO' | 'RECHAZADO';

export type Periodo = 'TODOS' | 'HOY' | 'MES' | 'ANIO';

export const PERIODOS: { valor: Periodo; texto: string }[] = [
  { valor: 'TODOS', texto: 'Todos' },
  { valor: 'HOY', texto: 'Hoy' },
  { valor: 'MES', texto: 'Este mes' },
  { valor: 'ANIO', texto: 'Este año' }
];

export const METODOS: MetodoPago[] = ['EFECTIVO', 'TARJETA', 'YAPE', 'PLIN', 'TRANSFERENCIA'];

export interface Pago {
  idPago: number;
  codigoCita: string;
  dniPaciente: string;
  paciente: string;
  monto: number;
  metodo: MetodoPago;
  estado: EstadoPago;
  fechaPago: string;
  numeroOperacion: string;
}

export interface PagoRequest {
  codigoCita: string;
  metodo: MetodoPago;
}

export interface ResumenCaja {
  cobrado: number | null;
  porCobrar: number | null;
}
