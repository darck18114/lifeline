export type Rol = 'ADMIN' | 'MEDICO' | 'PACIENTE';

export interface Sesion {
  token: string;
  correo: string;
  rol: Rol;
}

export interface LoginRequest {
  correo: string;
  password: string;
}

export interface RegistroRequest {
  correo: string;
  password: string;
  dni: string;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  telefono: string;
}

export interface Usuario {
  idUsuario: number;
  correo: string;
  rol: Rol;
  activo: boolean;
}
