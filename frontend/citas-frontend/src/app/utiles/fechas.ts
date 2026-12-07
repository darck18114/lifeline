import { Periodo } from '../modelos/pago';

function dos(n: number): string {
  return n < 10 ? '0' + n : '' + n;
}

export function aTexto(d: Date): string {
  return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
}

export function hoyLocal(): string {
  return aTexto(new Date());
}

export function enPeriodo(fecha: string, periodo: Periodo): boolean {
  if (periodo === 'TODOS') return true;
  const hoy = hoyLocal();
  if (periodo === 'HOY') return fecha === hoy;
  if (periodo === 'MES') return fecha.slice(0, 7) === hoy.slice(0, 7);
  return fecha.slice(0, 4) === hoy.slice(0, 4);
}
