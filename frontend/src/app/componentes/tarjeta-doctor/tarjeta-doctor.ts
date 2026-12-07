import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { Doctor } from '../../modelos/doctor';

@Component({
  selector: 'app-tarjeta-doctor',
  templateUrl: './tarjeta-doctor.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './tarjeta-doctor.scss'
})
export class TarjetaDoctor {
  doctor = input.required<Doctor>();
  elegir = output<Doctor>();

  iniciales(): string {
    const d = this.doctor();
    return (d.nombres[0] + d.apellidos[0]).toUpperCase();
  }
}
