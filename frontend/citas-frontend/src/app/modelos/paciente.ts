export interface Paciente {
  dni: string;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  telefono: string;
  correo: string;
}

export interface PacienteActualizar {
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  telefono: string;
}
