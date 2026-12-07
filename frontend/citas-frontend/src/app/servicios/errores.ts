import { HttpErrorResponse } from '@angular/common/http';

export function mensajeError(err: HttpErrorResponse): string {
  if (err.status === 0) return 'No hay conexion con el servidor (¿Spring Boot esta encendido?)';
  if (err.error?.mensaje) return err.error.mensaje;
  if (err.error?.errors?.length) return err.error.errors[0].defaultMessage;
  if (err.status === 401) return 'Tu sesion vencio, vuelve a iniciar sesion';
  if (err.status === 403) return 'No tienes permiso para hacer esto';
  if (err.status === 404) return 'No se encontro lo que buscas';
  return 'Ocurrio un error (' + err.status + ')';
}
