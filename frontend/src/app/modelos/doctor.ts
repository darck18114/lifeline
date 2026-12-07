import { Especialidad } from './especialidad';

export interface Doctor {
  colegiatura: string;
  nombres: string;
  apellidos: string;
  telefono: string;
  correo: string;
  activo?: boolean;

  especialidad: Especialidad | null;
  duracionMinutos: number;
  costo: number;
}

export interface DoctorRequest {
  colegiatura: string;
  nombres: string;
  apellidos: string;
  idEspecialidad: number;
  telefono: string;
  duracionMinutos: number;
  costo: number;
  correo: string;
  password: string;
}

export interface ConsultaRequest {
  duracionMinutos: number;
  costo: number;
}
