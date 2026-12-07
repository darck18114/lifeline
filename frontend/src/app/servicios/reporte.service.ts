import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Periodo } from '../modelos/pago';
import { Reporte } from '../modelos/reporte';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReporteService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/reportes`;

  generar(periodo: Periodo = 'MES') {
    return this.http.get<Reporte>(this.url, { params: { periodo } });
  }
}
