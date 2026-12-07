import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Alerta } from '../../../componentes/alerta/alerta';
import { Doctor } from '../../../modelos/doctor';
import { Especialidad } from '../../../modelos/especialidad';
import { DoctorService } from '../../../servicios/doctor.service';
import { mensajeError } from '../../../servicios/errores';
import { EspecialidadService } from '../../../servicios/especialidad.service';
import { ConsultaRequest, DoctorRequest } from '../../../modelos/doctor';

@Component({
  selector: 'app-doctores',
  imports: [ReactiveFormsModule, Alerta],
  templateUrl: './doctores.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './doctores.scss'
})
export class Doctores implements OnInit {
  private router = inject(Router);
  private doctorService = inject(DoctorService);
  private especialidadService = inject(EspecialidadService);

  doctores = signal<Doctor[]>([]);
  especialidades = signal<Especialidad[]>([]);
  mostrarForm = signal(false);
  ok = signal('');
  error = signal('');

  form = new FormGroup({
    colegiatura: new FormControl('', [Validators.required, Validators.pattern(/^\d{4,6}$/)]),
    nombres: new FormControl('', Validators.required),
    apellidos: new FormControl('', Validators.required),
    idEspecialidad: new FormControl(0, Validators.min(1)),
    telefono: new FormControl('', [Validators.pattern(/^\d{9}$/)]),
    duracionMinutos: new FormControl(30, [Validators.required, Validators.min(15), Validators.max(120)]),
    costo: new FormControl(80, [Validators.required, Validators.min(1), Validators.max(5000)]),
    correo: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)])
  });

  editando = signal<Doctor | null>(null);
  formConsulta = new FormGroup({
    duracionMinutos: new FormControl(30, [Validators.required, Validators.min(15), Validators.max(120)]),
    costo: new FormControl(80, [Validators.required, Validators.min(1), Validators.max(5000)])
  });

  ngOnInit(): void {
    this.cargar();
    this.especialidadService.activas().subscribe({
      next: (e) => this.especialidades.set(e),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  cargar(): void {
    this.doctorService.listar().subscribe({
      next: (d) => this.doctores.set(d),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  registrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.ok.set('');
    this.error.set('');
    this.doctorService.registrar(this.form.getRawValue() as DoctorRequest).subscribe({
      next: (d) => {
        this.ok.set(`Dr(a). ${d.apellidos} registrado. Ya puede entrar con ${d.correo}`);
        this.form.reset({ idEspecialidad: 0, duracionMinutos: 30, costo: 80 });
        this.mostrarForm.set(false);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  editarConsulta(d: Doctor): void {
    this.editando.set(d);
    this.formConsulta.setValue({ duracionMinutos: d.duracionMinutos, costo: d.costo });
  }

  guardarConsulta(): void {
    if (this.formConsulta.invalid) {
      this.formConsulta.markAllAsTouched();
      return;
    }
    const d = this.editando()!;
    this.ok.set('');
    this.error.set('');
    this.doctorService.actualizarConsulta(d.colegiatura, this.formConsulta.getRawValue() as ConsultaRequest).subscribe({
      next: () => {
        this.ok.set(`Consulta de Dr(a). ${d.apellidos} actualizada. Vale para las citas nuevas.`);
        this.editando.set(null);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  verHorarios(d: Doctor): void {
    this.router.navigate(['/admin/horarios'], { queryParams: { colegiatura: d.colegiatura } });
  }
}
