import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Alerta } from '../../../componentes/alerta/alerta';
import { AccionCita, TablaCitas } from '../../../componentes/tabla-citas/tabla-citas';
import { TarjetaDato } from '../../../componentes/tarjeta-dato/tarjeta-dato';
import { Cita } from '../../../modelos/cita';
import { CitaService } from '../../../servicios/cita.service';
import { mensajeError } from '../../../servicios/errores';
import { hoyLocal } from '../../../utiles/fechas';

@Component({
  selector: 'app-agenda-admin',
  imports: [RouterLink, Alerta, TablaCitas, TarjetaDato],
  templateUrl: './agenda-admin.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './agenda-admin.scss'
})
export class AgendaAdmin implements OnInit {
  private citaService = inject(CitaService);

  citas = signal<Cita[]>([]);
  ok = signal('');
  error = signal('');

  hoy = hoyLocal();
  deHoy = computed(() => this.citas().filter((c) => c.fecha === this.hoy));
  porConfirmar = computed(() => this.deHoy().filter((c) => c.estado === 'PENDIENTE').length);
  confirmadas = computed(() => this.deHoy().filter((c) => c.estado === 'CONFIRMADA').length);
  atendidas = computed(() => this.deHoy().filter((c) => c.estado === 'COMPLETADA').length);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.citaService.listar().subscribe({
      next: (c) => this.citas.set(c),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  cambiar(a: AccionCita): void {
    this.ok.set('');
    this.error.set('');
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
}
