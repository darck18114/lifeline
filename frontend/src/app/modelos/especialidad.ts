export interface Especialidad {
  idEspecialidad: number;
  nombre: string;
  descripcion: string;
  activo: boolean;
}

export interface EspecialidadRequest {
  nombre: string;
  descripcion: string;
}
