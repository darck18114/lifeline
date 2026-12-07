import { Doctor } from './doctor';
import { Paciente } from './paciente';

export type EstadoCita = 'PENDIENTE' | 'CONFIRMADA' | 'RECHAZADA' | 'CANCELADA' | 'COMPLETADA';

export interface Cita {
  codigo: string;
  doctor: Doctor;
  paciente: Paciente;
  fecha: string;
  hora: string;
  horaFin: string;
  duracionMinutos: number;
  motivo: string;
  estado: EstadoCita;
  observacion: string | null;
  costo: number | null;

  canceladaPor: string | null;
  cancelableHasta: string;
  puedeCancelar: boolean;
}

export interface CitaRequest {
  colegiaturaDoctor: string;
  dniPaciente?: string;
  fecha: string;
  hora: string;
  motivo: string;
}

export interface CambioEstado {
  estado: EstadoCita;
  observacion?: string;
}

export type EstadoTurno = 'LIBRE' | 'OCUPADO' | 'PASADO' | 'FUERA_HORARIO';

export interface Turno {
  hora: string;
  horaFin: string;
  disponible: boolean;
  estado: EstadoTurno;
}
