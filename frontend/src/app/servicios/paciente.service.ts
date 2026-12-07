import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Paciente, PacienteActualizar } from '../modelos/paciente';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PacienteService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/pacientes`;

  listar() {
    return this.http.get<Paciente[]>(this.url);
  }

  buscar(dni: string) {
    return this.http.get<Paciente>(`${this.url}/${dni}`);
  }

  miPerfil() {
    return this.http.get<Paciente>(`${this.url}/mi-perfil`);
  }

  actualizarMiPerfil(datos: PacienteActualizar) {
    return this.http.put<Paciente>(`${this.url}/mi-perfil`, datos);
  }
}
