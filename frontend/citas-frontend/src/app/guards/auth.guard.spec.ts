import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../servicios/auth.service';
import { authGuard, invitadoGuard, rolGuard } from './auth.guard';

describe('Guards', () => {
  let auth: AuthService;
  let router: Router;
  const estado = {} as RouterStateSnapshot;

  beforeEach(() => {
    sessionStorage.removeItem('sesion');
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    });
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  function rutaConRol(rol: string): ActivatedRouteSnapshot {
    return { data: { rol } } as unknown as ActivatedRouteSnapshot;
  }

  it('authGuard manda al login si no hay sesion', () => {
    const r = TestBed.runInInjectionContext(() => authGuard(rutaConRol('ADMIN'), estado));
    expect(router.serializeUrl(r as UrlTree)).toBe('/login');
  });

  it('authGuard deja pasar si hay sesion', () => {
    auth.sesion.set({ token: 't', correo: 'a@a.pe', rol: 'ADMIN' });
    const r = TestBed.runInInjectionContext(() => authGuard(rutaConRol('ADMIN'), estado));
    expect(r).toBeTrue();
  });

  it('rolGuard deja pasar al rol correcto', () => {
    auth.sesion.set({ token: 't', correo: 'a@a.pe', rol: 'ADMIN' });
    const r = TestBed.runInInjectionContext(() => rolGuard(rutaConRol('ADMIN'), estado));
    expect(r).toBeTrue();
  });

  it('rolGuard redirige a otro rol a su pagina de inicio', () => {
    auth.sesion.set({ token: 't', correo: 'p@p.pe', rol: 'PACIENTE' });
    const r = TestBed.runInInjectionContext(() => rolGuard(rutaConRol('ADMIN'), estado));
    expect(router.serializeUrl(r as UrlTree)).toBe('/paciente');
  });

  it('invitadoGuard deja ver el login si no hay sesion', () => {
    const r = TestBed.runInInjectionContext(() => invitadoGuard(rutaConRol('ADMIN'), estado));
    expect(r).toBeTrue();
  });

  it('invitadoGuard redirige si ya hay sesion', () => {
    auth.sesion.set({ token: 't', correo: 'm@m.pe', rol: 'MEDICO' });
    const r = TestBed.runInInjectionContext(() => invitadoGuard(rutaConRol('ADMIN'), estado));
    expect(router.serializeUrl(r as UrlTree)).toBe('/medico');
  });
});
