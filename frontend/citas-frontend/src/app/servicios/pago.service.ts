import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { EstadoPago, Pago, PagoRequest, Periodo, ResumenCaja } from '../modelos/pago';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PagoService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/pagos`;

  listar(periodo: Periodo = 'TODOS') {
    return this.http.get<Pago[]>(this.url, { params: { periodo } });
  }

  resumen(periodo: Periodo = 'TODOS') {
    return this.http.get<ResumenCaja>(`${this.url}/resumen`, { params: { periodo } });
  }

  misPagos() {
    return this.http.get<Pago[]>(`${this.url}/mis-pagos`);
  }

  pagar(datos: PagoRequest) {
    return this.http.post<Pago>(this.url, datos);
  }

  cambiarEstado(id: number, estado: EstadoPago) {
    return this.http.put<Pago>(`${this.url}/${id}/estado`, null, { params: { estado } });
  }
}
