import { AbstractControl, ValidationErrors } from '@angular/forms';

export function fechaNoPasada(control: AbstractControl): ValidationErrors | null {
  const valor = control.value as string;
  if (!valor) {
    return null;
  }
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  const hoy = `${ahora.getFullYear()}-${mes}-${dia}`;
  return valor >= hoy ? null : { fechaPasada: true };
}

export function horaFinMayor(grupo: AbstractControl): ValidationErrors | null {
  const inicio = grupo.get('horaInicio')?.value as string;
  const fin = grupo.get('horaFin')?.value as string;
  if (!inicio || !fin) {
    return null;
  }
  return fin > inicio ? null : { horaFinMenor: true };
}
