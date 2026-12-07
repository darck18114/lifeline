import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Alerta } from '../../../componentes/alerta/alerta';
import { AccionCita, TablaCitas } from '../../../componentes/tabla-citas/tabla-citas';
import { TarjetaDato } from '../../../componentes/tarjeta-dato/tarjeta-dato';
import { Cita } from '../../../modelos/cita';
import { CitaService } from '../../../servicios/cita.service';
import { hoyLocal } from '../../../utiles/fechas';
import { RouterLink } from '@angular/router';
import { mensajeError } from '../../../servicios/errores';

@Component({
  selector: 'app-agenda',
  imports: [FormsModule, RouterLink, Alerta, TablaCitas, TarjetaDato],
  templateUrl: './agenda.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './agenda.scss'
})
export class Agenda implements OnInit {
  private citaService = inject(CitaService);

  citas = signal<Cita[]>([]);
  ok = signal('');
  error = signal('');
  pendiente = signal<AccionCita | null>(null);
  observacion = '';

  hoy = hoyLocal();
  deHoy = computed(() => this.citas().filter((c) => c.fecha === this.hoy));
  porConfirmar = computed(() => this.deHoy().filter((c) => c.estado === 'PENDIENTE').length);
  atendidas = computed(() => this.deHoy().filter((c) => c.estado === 'COMPLETADA').length);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.citaService.misCitas().subscribe({
      next: (c) => this.citas.set(c),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  elegir(a: AccionCita): void {
    if (a.estado === 'COMPLETADA') {
      this.observacion = '';
      this.pendiente.set(a);
    } else if (a.estado === 'RECHAZADA') {
      const motivo = prompt('Motivo del rechazo:');
      if (!motivo || !motivo.trim()) {
        this.error.set('Debes escribir el motivo del rechazo');
        return;
      }
      this.enviar(a, motivo.trim().slice(0, 300));
    } else {
      this.enviar(a);
    }
  }

  enviar(a: AccionCita, observacion?: string): void {
    this.ok.set('');
    this.error.set('');
    this.citaService.cambiarEstado(a.cita.codigo, { estado: a.estado, observacion }).subscribe({
      next: (c) => {
        this.ok.set(`Cita ${c.codigo} ahora está ${c.estado}`);
        this.pendiente.set(null);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }
}
