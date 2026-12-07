import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Alerta } from '../../../componentes/alerta/alerta';
import { Doctor } from '../../../modelos/doctor';
import { DIAS, DiaSemana, Horario } from '../../../modelos/horario';
import { DoctorService } from '../../../servicios/doctor.service';
import { mensajeError } from '../../../servicios/errores';
import { HorarioService } from '../../../servicios/horario.service';
import { horaFinMayor } from '../../../validadores/validadores';
import { HorarioRequest } from '../../../modelos/horario';

@Component({
  selector: 'app-horarios-admin',
  imports: [ReactiveFormsModule, Alerta],
  templateUrl: './horarios-admin.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './horarios-admin.scss'
})
export class HorariosAdmin implements OnInit {
  private route = inject(ActivatedRoute);
  private doctorService = inject(DoctorService);
  private horarioService = inject(HorarioService);

  dias = DIAS;
  doctores = signal<Doctor[]>([]);
  horarios = signal<Horario[]>([]);
  ok = signal('');
  error = signal('');

  form = new FormGroup({
    colegiatura: new FormControl('', Validators.required),
    diaSemana: new FormControl<DiaSemana>('LUNES'),
    horaInicio: new FormControl('08:00', Validators.required),
    horaFin: new FormControl('12:00', Validators.required)
  }, { validators: horaFinMayor });

  ngOnInit(): void {
    this.doctorService.listar().subscribe({
      next: (d) => this.doctores.set(d),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });

    const c = this.route.snapshot.queryParamMap.get('colegiatura');
    if (c) {
      this.form.patchValue({ colegiatura: c });
      this.cargar();
    }
  }

  cargar(): void {
    const c = this.form.controls.colegiatura.value;
    if (c) this.horarioService.deDoctor(c).subscribe({
      next: (h) => this.horarios.set(h),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  registrar(): void {
    if (this.form.invalid) return;
    this.ok.set('');
    this.error.set('');
    this.horarioService.registrarPorAdmin(this.form.getRawValue() as HorarioRequest).subscribe({
      next: (h) => {
        this.ok.set(`Horario del ${h.diaSemana} agregado a ${h.nombreDoctor}`);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  desactivar(h: Horario): void {
    this.horarioService.cambiarEstado(h.idHorario, false).subscribe({
      next: () => this.cargar(),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  eliminar(h: Horario): void {
    if (!confirm('¿Desea eliminar este horario?')) return;
    this.ok.set('');
    this.error.set('');
    this.horarioService.eliminar(h.idHorario).subscribe({
      next: () => {
        this.ok.set('Horario eliminado');
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }
}
