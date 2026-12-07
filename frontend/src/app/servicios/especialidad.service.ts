import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Especialidad } from '../modelos/especialidad';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class EspecialidadService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/especialidades`;

  listar() {
    return this.http.get<Especialidad[]>(this.url);
  }

  activas() {
    return this.http.get<Especialidad[]>(`${this.url}/activas`);
  }

  registrar(datos: { nombre: string; descripcion: string }) {
    return this.http.post<Especialidad>(this.url, datos);
  }

  actualizar(id: number, datos: { nombre: string; descripcion: string }) {
    return this.http.put<Especialidad>(`${this.url}/${id}`, datos);
  }

  eliminar(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  cambiarEstado(id: number, activo: boolean) {
    return this.http.put<Especialidad>(`${this.url}/${id}/estado`, null, { params: { activo } });
  }
}
