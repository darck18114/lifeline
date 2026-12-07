import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Doctor } from '../../../modelos/doctor';
import { DoctorService } from '../../../servicios/doctor.service';
import { mensajeError } from '../../../servicios/errores';
import { Alerta } from '../../../componentes/alerta/alerta';
import { ConsultaRequest } from '../../../modelos/doctor';

@Component({
  selector: 'app-perfil-medico',
  imports: [ReactiveFormsModule, Alerta],
  templateUrl: './perfil-medico.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './perfil-medico.scss'
})
export class PerfilMedico implements OnInit {
  private doctorService = inject(DoctorService);
  doctor = signal<Doctor | null>(null);
  ok = signal('');
  error = signal('');

  form = new FormGroup({
    duracionMinutos: new FormControl(30, [Validators.required, Validators.min(15), Validators.max(120)]),
    costo: new FormControl(80, [Validators.required, Validators.min(1), Validators.max(5000)])
  });

  ngOnInit(): void {
    this.doctorService.miPerfil().subscribe({
      next: (d) => {
        this.doctor.set(d);
        this.form.setValue({ duracionMinutos: d.duracionMinutos, costo: d.costo });
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.ok.set('');
    this.error.set('');
    this.doctorService.actualizarConsulta(this.doctor()!.colegiatura, this.form.getRawValue() as ConsultaRequest).subscribe({
      next: (d) => {
        this.doctor.set(d);
        this.ok.set('Listo. Los pacientes verán el nuevo costo y los nuevos turnos.');
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }
}
