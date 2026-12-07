import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { LoginRequest, RegistroRequest, Rol, Sesion } from '../modelos/sesion';
import { environment } from '../../environments/environment';

const CLAVE = 'sesion';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private url = environment.authUrl;

  sesion = signal<Sesion | null>(this.leerSesion());
  logueado = computed(() => this.sesion() !== null);
  rol = computed(() => this.sesion()?.rol ?? null);

  login(datos: LoginRequest): Observable<Sesion> {
    return this.http.post<Sesion>(`${this.url}/login`, datos).pipe(
      tap((s) => {
        sessionStorage.setItem(CLAVE, JSON.stringify(s));
        this.sesion.set(s);
      })
    );
  }

  registro(datos: RegistroRequest): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(`${this.url}/registro`, datos);
  }

  logout(): void {
    sessionStorage.removeItem(CLAVE);
    this.sesion.set(null);
    this.router.navigate(['/login']);
  }

  obtenerToken(): string | null {
    return this.sesion()?.token ?? null;
  }

  estaAutenticado(): boolean {
    return this.obtenerToken() !== null;
  }

  inicioDe(rol: Rol | null): string {
    if (rol === 'ADMIN') return '/admin';
    if (rol === 'MEDICO') return '/medico';
    if (rol === 'PACIENTE') return '/paciente';
    return '/login';
  }

  private leerSesion(): Sesion | null {
    const texto = sessionStorage.getItem(CLAVE);
    return texto ? (JSON.parse(texto) as Sesion) : null;
  }
}
