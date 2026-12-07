import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Rol } from '../modelos/sesion';
import { AuthService } from '../servicios/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.estaAutenticado()) {
    return true;
  }
  return router.createUrlTree(['/login']);
};

export const rolGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const rolPermitido = route.data['rol'] as Rol;

  if (!auth.estaAutenticado()) return router.createUrlTree(['/login']);
  if (auth.rol() === rolPermitido) return true;
  return router.createUrlTree([auth.inicioDe(auth.rol())]);
};

export const invitadoGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.estaAutenticado() ? router.createUrlTree([auth.inicioDe(auth.rol())]) : true;
};
