import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alerta } from '../../../componentes/alerta/alerta';
import { DIAS, DiaSemana, Horario } from '../../../modelos/horario';
import { mensajeError } from '../../../servicios/errores';
import { HorarioService } from '../../../servicios/horario.service';
import { horaFinMayor } from '../../../validadores/validadores';
import { HorarioRequest } from '../../../modelos/horario';

@Component({
  selector: 'app-mis-horarios',
  imports: [ReactiveFormsModule, Alerta],
  templateUrl: './mis-horarios.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './mis-horarios.scss'
})
export class MisHorarios implements OnInit {
  private horarioService = inject(HorarioService);

  dias = DIAS;
  horarios = signal<Horario[]>([]);
  ok = signal('');
  error = signal('');

  form = new FormGroup({
    diaSemana: new FormControl<DiaSemana>('LUNES', Validators.required),
    horaInicio: new FormControl('08:00', Validators.required),
    horaFin: new FormControl('12:00', Validators.required)
  }, { validators: horaFinMayor });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.horarioService.misHorarios().subscribe({
      next: (h) => this.horarios.set(h),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  registrar(): void {
    const v = this.form.getRawValue() as HorarioRequest;
    this.limpiar();
    if (v.horaInicio >= v.horaFin) {
      this.error.set('La hora de inicio debe ser antes que la hora de fin');
      return;
    }
    this.horarioService.registrarMio(v).subscribe({
      next: () => {
        this.ok.set(`Horario del ${v.diaSemana} agregado`);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  cambiar(h: Horario): void {
    this.limpiar();
    this.horarioService.cambiarEstado(h.idHorario, !h.activo).subscribe({
      next: () => this.cargar(),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  eliminar(h: Horario): void {
    if (!confirm('¿Desea eliminar este horario?')) return;
    this.limpiar();
    this.horarioService.eliminar(h.idHorario).subscribe({
      next: () => {
        this.ok.set('Horario eliminado');
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  private limpiar(): void {
    this.ok.set('');
    this.error.set('');
  }
}
