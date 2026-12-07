import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alerta } from '../../../componentes/alerta/alerta';
import { AccionCita, TablaCitas } from '../../../componentes/tabla-citas/tabla-citas';
import { Cita } from '../../../modelos/cita';
import { Doctor } from '../../../modelos/doctor';
import { CitaService } from '../../../servicios/cita.service';
import { DoctorService } from '../../../servicios/doctor.service';
import { mensajeError } from '../../../servicios/errores';
import { fechaNoPasada } from '../../../validadores/validadores';
import { CitaRequest } from '../../../modelos/cita';

@Component({
  selector: 'app-citas-admin',
  imports: [ReactiveFormsModule, Alerta, TablaCitas],
  templateUrl: './citas-admin.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './citas-admin.scss'
})
export class CitasAdmin implements OnInit {
  private citaService = inject(CitaService);
  private doctorService = inject(DoctorService);

  citas = signal<Cita[]>([]);
  doctores = signal<Doctor[]>([]);
  mostrarForm = signal(false);
  ok = signal('');
  error = signal('');

  form = new FormGroup({
    dniPaciente: new FormControl('', [Validators.required, Validators.pattern(/^\d{8}$/)]),
    colegiaturaDoctor: new FormControl('', Validators.required),
    fecha: new FormControl('', [Validators.required, fechaNoPasada]),
    hora: new FormControl('', Validators.required),
    motivo: new FormControl('', Validators.required)
  });

  ngOnInit(): void {
    this.cargar();
    this.doctorService.listar().subscribe({
      next: (d) => this.doctores.set(d),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  cargar(): void {
    this.citaService.listar().subscribe({
      next: (c) => this.citas.set(c),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  registrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.limpiar();
    this.citaService.registrar(this.form.getRawValue() as CitaRequest).subscribe({
      next: (c) => {
        this.ok.set(`Cita ${c.codigo} registrada`);
        this.form.reset();
        this.mostrarForm.set(false);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  cambiar(a: AccionCita): void {
    this.limpiar();
    let observacion: string | undefined;
    if (a.estado === 'CANCELADA' || a.estado === 'RECHAZADA') {
      const accion = a.estado === 'CANCELADA' ? 'Cancelar' : 'Rechazar';
      if (!confirm(`¿${accion} la cita ${a.cita.codigo}?`)) {
        return;
      }
      const motivo = prompt(`Motivo (${accion.toLowerCase()}):`);
      if (!motivo || !motivo.trim()) {
        this.error.set('Debes escribir el motivo');
        return;
      }
      observacion = motivo.trim().slice(0, 300);
    }
    this.citaService.cambiarEstado(a.cita.codigo, { estado: a.estado, observacion }).subscribe({
      next: (c) => {
        this.ok.set(`Cita ${c.codigo} ahora está ${c.estado}`);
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
