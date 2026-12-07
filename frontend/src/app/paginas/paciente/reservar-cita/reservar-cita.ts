import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Alerta } from '../../../componentes/alerta/alerta';
import { Calendario } from '../../../componentes/calendario/calendario';
import { Turno } from '../../../modelos/cita';
import { Doctor } from '../../../modelos/doctor';
import { DIAS, Horario } from '../../../modelos/horario';
import { CitaService } from '../../../servicios/cita.service';
import { DoctorService } from '../../../servicios/doctor.service';
import { mensajeError } from '../../../servicios/errores';
import { HorarioService } from '../../../servicios/horario.service';

@Component({
  selector: 'app-reservar-cita',
  imports: [ReactiveFormsModule, RouterLink, Alerta, Calendario],
  templateUrl: './reservar-cita.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './reservar-cita.scss'
})
export class ReservarCita implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private doctorService = inject(DoctorService);
  private horarioService = inject(HorarioService);
  private citaService = inject(CitaService);

  doctor = signal<Doctor | null>(null);
  horarios = signal<Horario[]>([]);
  turnos = signal<Turno[]>([]);
  cargandoTurnos = signal(false);
  falloTurnos = signal(false);
  error = signal('');

  form = new FormGroup({
    fecha: new FormControl('', Validators.required),
    hora: new FormControl('', Validators.required),
    motivo: new FormControl('', [Validators.required, Validators.maxLength(200)])
  });

  diasActivos = computed(() =>
    this.horarios().map((h) => (DIAS.indexOf(h.diaSemana) + 1) % 7)
  );
  libres = computed(() => this.turnos().filter((t) => t.disponible).length);
  rangoDia = computed(() => {
    const dentro = this.turnos().filter((t) => t.estado !== 'FUERA_HORARIO');
    if (dentro.length === 0) return '';
    return dentro[0].hora.slice(0, 5) + ' a ' + dentro[dentro.length - 1].horaFin.slice(0, 5);
  });
  fechaTexto = computed(() => {
    const f = this.form.controls.fecha.value;
    if (!f) return '';
    const [a, m, d] = f.split('-').map(Number);
    const texto = new Date(a, m - 1, d).toLocaleDateString('es-PE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  });

  ngOnInit(): void {

    const colegiatura = this.route.snapshot.paramMap.get('colegiatura')!;
    this.doctorService.buscar(colegiatura).subscribe({
      next: (d) => this.doctor.set(d),
      error: () => this.router.navigate(['/paciente'])
    });
    this.horarioService.deDoctor(colegiatura).subscribe({
      next: (h) => this.horarios.set(h),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  elegirFecha(fecha: string): void {
    this.error.set('');
    this.form.patchValue({ fecha, hora: '' });
    this.cargarTurnos(fecha);
  }

  titulo(t: Turno): string {
    if (t.estado === 'OCUPADO') return 'Ya está reservada';
    if (t.estado === 'PASADO') return 'Esta hora ya pasó';
    if (t.estado === 'FUERA_HORARIO') return 'El médico no atiende a esta hora';
    return 'Libre';
  }

  elegirHora(t: Turno): void {
    if (t.disponible) this.form.controls.hora.setValue(t.hora);
  }

  private cargarTurnos(fecha: string): void {
    this.cargandoTurnos.set(true);
    this.falloTurnos.set(false);
    this.citaService.disponibilidad(this.doctor()!.colegiatura, fecha).subscribe({
      next: (t) => {
        this.turnos.set(t);
        this.cargandoTurnos.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.turnos.set([]);
        this.falloTurnos.set(true);
        this.cargandoTurnos.set(false);
        this.error.set(mensajeError(err));
      }
    });
  }

  reservar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue() as { fecha: string; hora: string; motivo: string };
    this.citaService.registrar({ ...v, colegiaturaDoctor: this.doctor()!.colegiatura }).subscribe({
      next: (cita) =>
        this.router.navigate(['/paciente/mis-citas'], { queryParams: { nueva: cita.codigo } }),
      error: (err: HttpErrorResponse) => {
        this.error.set(mensajeError(err));

        this.form.controls.hora.setValue('');
        this.cargarTurnos(v.fecha);
      }
    });
  }
}
