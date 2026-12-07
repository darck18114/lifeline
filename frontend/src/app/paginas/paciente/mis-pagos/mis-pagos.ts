import { HttpErrorResponse } from '@angular/common/http';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { EstadoBadge } from '../../../componentes/estado-badge/estado-badge';
import { Pago } from '../../../modelos/pago';
import { PagoService } from '../../../servicios/pago.service';
import { mensajeError } from '../../../servicios/errores';
import { Alerta } from '../../../componentes/alerta/alerta';

@Component({
  selector: 'app-mis-pagos',
  imports: [Alerta, EstadoBadge, CurrencyPipe, DatePipe],
  templateUrl: './mis-pagos.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './mis-pagos.scss'
})
export class MisPagos implements OnInit {
  private pagoService = inject(PagoService);
  pagos = signal<Pago[]>([]);
  error = signal('');

  ngOnInit(): void {
    this.pagoService.misPagos().subscribe({
      next: (p) => this.pagos.set(p),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }
}
