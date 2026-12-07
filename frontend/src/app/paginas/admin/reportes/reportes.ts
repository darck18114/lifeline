import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { Alerta } from '../../../componentes/alerta/alerta';
import { TarjetaDato } from '../../../componentes/tarjeta-dato/tarjeta-dato';
import { PERIODOS, Periodo } from '../../../modelos/pago';
import { ItemReporte, Reporte } from '../../../modelos/reporte';
import { mensajeError } from '../../../servicios/errores';
import { ReporteService } from '../../../servicios/reporte.service';

@Component({
  selector: 'app-reportes',
  imports: [Alerta, TarjetaDato, CurrencyPipe],
  templateUrl: './reportes.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './reportes.scss'
})
export class Reportes implements OnInit {
  private reporteService = inject(ReporteService);

  periodos = PERIODOS;
  periodo = signal<Periodo>('MES');
  reporte = signal<Reporte | null>(null);
  error = signal('');

  ngOnInit(): void {
    this.cargar();
  }

  filtrar(p: Periodo): void {
    this.periodo.set(p);
    this.cargar();
  }

  cargar(): void {
    this.error.set('');
    this.reporteService.generar(this.periodo()).subscribe({
      next: (r) => this.reporte.set(r),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  ancho(item: ItemReporte, lista: ItemReporte[]): number {
    const max = Math.max(...lista.map((i) => i.cantidad), 1);
    return Math.round((item.cantidad / max) * 100);
  }
}
