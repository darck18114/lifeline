import { HttpErrorResponse } from '@angular/common/http';
import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EstadoBadge } from '../../../componentes/estado-badge/estado-badge';
import { TarjetaDato } from '../../../componentes/tarjeta-dato/tarjeta-dato';
import { Cita } from '../../../modelos/cita';
import { Doctor } from '../../../modelos/doctor';
import { PERIODOS, Periodo, ResumenCaja } from '../../../modelos/pago';
import { enPeriodo } from '../../../utiles/fechas';
import { CitaService } from '../../../servicios/cita.service';
import { DoctorService } from '../../../servicios/doctor.service';
import { PagoService } from '../../../servicios/pago.service';
import { mensajeError } from '../../../servicios/errores';
import { Alerta } from '../../../componentes/alerta/alerta';

@Component({
  selector: 'app-panel',
  imports: [Alerta, TarjetaDato, EstadoBadge, RouterLink, CurrencyPipe],
  templateUrl: './panel.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './panel.scss'
})
export class Panel implements OnInit {
  private citaService = inject(CitaService);
  private doctorService = inject(DoctorService);
  private pagoService = inject(PagoService);

  citas = signal<Cita[]>([]);

  error = signal('');
  doctores = signal<Doctor[]>([]);
  caja = signal<ResumenCaja>({ cobrado: 0, porCobrar: 0 });

  periodos = PERIODOS.filter((p) => p.valor !== 'HOY');
  periodo = signal<Periodo>('MES');

  delPeriodo = computed(() => this.citas().filter((c) => enPeriodo(c.fecha, this.periodo())));
  pendientes = computed(() => this.delPeriodo().filter((c) => c.estado === 'PENDIENTE'));
  completadas = computed(() => this.delPeriodo().filter((c) => c.estado === 'COMPLETADA'));
  ultimas = computed(() => [...this.delPeriodo()].reverse().slice(0, 5));

  ngOnInit(): void {
    this.citaService.listar().subscribe({
      next: (c) => this.citas.set(c),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
    this.doctorService.listar().subscribe({
      next: (d) => this.doctores.set(d),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
    this.cargarCaja();
  }

  filtrar(p: Periodo): void {
    this.periodo.set(p);
    this.cargarCaja();
  }

  private cargarCaja(): void {
    this.pagoService.resumen(this.periodo()).subscribe({
      next: (r) => this.caja.set(r),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }
}
