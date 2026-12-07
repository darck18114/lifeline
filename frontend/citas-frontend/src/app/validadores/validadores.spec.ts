import { FormControl, FormGroup } from '@angular/forms';
import { fechaNoPasada, horaFinMayor } from './validadores';

describe('Validadores personalizados', () => {
  it('fechaNoPasada rechaza una fecha anterior a hoy', () => {
    const control = new FormControl('2020-01-01');
    expect(fechaNoPasada(control)).toEqual({ fechaPasada: true });
  });

  it('fechaNoPasada acepta una fecha futura y el campo vacio', () => {
    expect(fechaNoPasada(new FormControl('2999-12-31'))).toBeNull();
    expect(fechaNoPasada(new FormControl(''))).toBeNull();
  });

  it('horaFinMayor rechaza una hora de fin menor o igual a la de inicio', () => {
    const grupo = new FormGroup({ horaInicio: new FormControl('10:00'), horaFin: new FormControl('09:00') });
    expect(horaFinMayor(grupo)).toEqual({ horaFinMenor: true });
    grupo.controls.horaFin.setValue('10:00');
    expect(horaFinMayor(grupo)).toEqual({ horaFinMenor: true });
  });

  it('horaFinMayor acepta una hora de fin mayor', () => {
    const grupo = new FormGroup({ horaInicio: new FormControl('08:00'), horaFin: new FormControl('12:00') });
    expect(horaFinMayor(grupo)).toBeNull();
  });
});
