import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CambioEstado, Cita, CitaRequest, Turno } from '../modelos/cita';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CitaService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/citas`;

  listar() {
    return this.http.get<Cita[]>(this.url);
  }

  misCitas() {
    return this.http.get<Cita[]>(`${this.url}/mis-citas`);
  }

  disponibilidad(colegiatura: string, fecha: string) {
    return this.http.get<Turno[]>(`${this.url}/disponibilidad`, { params: { colegiatura, fecha } });
  }

  registrar(datos: CitaRequest) {
    return this.http.post<Cita>(this.url, datos);
  }

  cambiarEstado(codigo: string, datos: CambioEstado) {
    return this.http.put<Cita>(`${this.url}/${codigo}/estado`, datos);
  }
}
