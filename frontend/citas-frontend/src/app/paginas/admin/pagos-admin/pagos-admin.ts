import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { Alerta } from '../../../componentes/alerta/alerta';
import { EstadoBadge } from '../../../componentes/estado-badge/estado-badge';
import { TarjetaDato } from '../../../componentes/tarjeta-dato/tarjeta-dato';
import { EstadoPago, Pago, PERIODOS, Periodo, ResumenCaja } from '../../../modelos/pago';
import { mensajeError } from '../../../servicios/errores';
import { PagoService } from '../../../servicios/pago.service';

@Component({
  selector: 'app-pagos-admin',
  imports: [Alerta, EstadoBadge, TarjetaDato, CurrencyPipe, DatePipe],
  templateUrl: './pagos-admin.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './pagos-admin.scss'
})
export class PagosAdmin implements OnInit {
  private pagoService = inject(PagoService);

  pagos = signal<Pago[]>([]);
  periodos = PERIODOS;
  periodo = signal<Periodo>('TODOS');
  caja = signal<ResumenCaja>({ cobrado: 0, porCobrar: 0 });
  ok = signal('');
  error = signal('');
  busqueda = signal('');

  visibles = computed(() => {
    const t = this.busqueda().trim().toLowerCase();
    if (!t) return this.pagos();
    return this.pagos().filter((p) =>
      [p.numeroOperacion, p.codigoCita, p.paciente, p.dniPaciente, p.metodo, p.estado]
        .join(' ')
        .toLowerCase()
        .includes(t)
    );
  });

  escribir(evento: Event): void {
    this.busqueda.set((evento.target as HTMLInputElement).value);
  }

  ngOnInit(): void {
    this.cargar();
  }

  filtrar(p: Periodo): void {
    this.periodo.set(p);
    this.cargar();
  }

  cargar(): void {
    this.pagoService.listar(this.periodo()).subscribe({
      next: (p) => this.pagos.set(p),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
    this.pagoService.resumen(this.periodo()).subscribe({
      next: (r) => this.caja.set(r),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  cambiar(p: Pago, estado: EstadoPago): void {
    this.ok.set('');
    this.error.set('');
    this.pagoService.cambiarEstado(p.idPago, estado).subscribe({
      next: () => {
        this.ok.set(`Pago ${p.numeroOperacion} ${estado}`);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }
}
