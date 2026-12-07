import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ConsultaRequest, Doctor, DoctorRequest } from '../modelos/doctor';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DoctorService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/doctores`;

  listar() {
    return this.http.get<Doctor[]>(this.url);
  }

  buscar(colegiatura: string) {
    return this.http.get<Doctor>(`${this.url}/${colegiatura}`);
  }

  porEspecialidad(nombre: string) {
    return this.http.get<Doctor[]>(`${this.url}/especialidad/${nombre}`);
  }

  miPerfil() {
    return this.http.get<Doctor>(`${this.url}/mi-perfil`);
  }

  registrar(datos: DoctorRequest) {
    return this.http.post<Doctor>(this.url, datos);
  }

  actualizarConsulta(colegiatura: string, datos: ConsultaRequest) {
    return this.http.put<Doctor>(`${this.url}/${colegiatura}/consulta`, datos);
  }
}
