import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Alerta } from '../../../componentes/alerta/alerta';
import { TablaCitas } from '../../../componentes/tabla-citas/tabla-citas';
import { Cita } from '../../../modelos/cita';
import { CitaService } from '../../../servicios/cita.service';
import { mensajeError } from '../../../servicios/errores';
import { hoyLocal } from '../../../utiles/fechas';

@Component({
  selector: 'app-historial',
  imports: [RouterLink, Alerta, TablaCitas],
  templateUrl: './historial.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './historial.scss'
})
export class Historial implements OnInit {
  private citaService = inject(CitaService);

  citas = signal<Cita[]>([]);
  error = signal('');
  pasadas = computed(() => this.citas().filter((c) => c.fecha < hoyLocal()));

  ngOnInit(): void {
    this.citaService.misCitas().subscribe({
      next: (c) => this.citas.set(c),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }
}
