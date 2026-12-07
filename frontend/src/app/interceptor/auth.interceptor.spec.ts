import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { HttpClient, provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../servicios/auth.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    sessionStorage.removeItem('sesion');
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(withXhr(), withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => httpMock.verify());

  it('agrega el token Bearer cuando hay sesion', () => {
    auth.sesion.set({ token: 'abc123', correo: 'admin@clinica.pe', rol: 'ADMIN' });

    http.get('/prueba').subscribe();

    const req = httpMock.expectOne('/prueba');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc123');
    req.flush({});
  });

  it('no agrega el header cuando no hay sesion', () => {
    http.get('/prueba').subscribe();

    const req = httpMock.expectOne('/prueba');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });
});
