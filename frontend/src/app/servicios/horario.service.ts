import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Horario, HorarioRequest } from '../modelos/horario';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class HorarioService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/horarios`;

  deDoctor(colegiatura: string) {
    return this.http.get<Horario[]>(`${this.url}/doctor/${colegiatura}`);
  }

  misHorarios() {
    return this.http.get<Horario[]>(`${this.url}/mis-horarios`);
  }

  registrarMio(datos: HorarioRequest) {
    return this.http.post<Horario>(`${this.url}/mis-horarios`, datos);
  }

  registrarPorAdmin(datos: HorarioRequest) {
    return this.http.post<Horario>(this.url, datos);
  }

  cambiarEstado(id: number, activo: boolean) {
    return this.http.put<Horario>(`${this.url}/${id}/estado`, null, { params: { activo } });
  }

  eliminar(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
