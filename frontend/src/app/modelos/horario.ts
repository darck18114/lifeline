export type DiaSemana = 'LUNES' | 'MARTES' | 'MIERCOLES' | 'JUEVES' | 'VIERNES' | 'SABADO' | 'DOMINGO';

export const DIAS: DiaSemana[] = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO'];

export interface Horario {
  idHorario: number;
  colegiaturaDoctor: string;
  nombreDoctor: string;
  diaSemana: DiaSemana;
  horaInicio: string;
  horaFin: string;
  activo: boolean;
}

export interface HorarioRequest {
  colegiatura?: string;
  diaSemana: DiaSemana;
  horaInicio: string;
  horaFin: string;
}
