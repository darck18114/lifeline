import { aTexto, enPeriodo, hoyLocal } from './fechas';

describe('fechas', () => {
  it('aTexto da el formato yyyy-MM-dd', () => {
    expect(aTexto(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('hoy cae en HOY, MES y ANIO', () => {
    const hoy = hoyLocal();
    expect(enPeriodo(hoy, 'HOY')).toBeTrue();
    expect(enPeriodo(hoy, 'MES')).toBeTrue();
    expect(enPeriodo(hoy, 'ANIO')).toBeTrue();
  });

  it('una fecha de otro anio no cae en ANIO pero si en TODOS', () => {
    expect(enPeriodo('1999-01-01', 'ANIO')).toBeFalse();
    expect(enPeriodo('1999-01-01', 'TODOS')).toBeTrue();
  });
});
