import { Routes } from '@angular/router';
import { authGuard, invitadoGuard, rolGuard } from './guards/auth.guard';
import { Login } from './paginas/login/login';
import { Registro } from './paginas/registro/registro';
import { NoEncontrado } from './paginas/no-encontrado/no-encontrado';
import { BuscarMedico } from './paginas/paciente/buscar-medico/buscar-medico';
import { ReservarCita } from './paginas/paciente/reservar-cita/reservar-cita';
import { MisCitas } from './paginas/paciente/mis-citas/mis-citas';
import { MisPagos } from './paginas/paciente/mis-pagos/mis-pagos';
import { MiPerfil } from './paginas/paciente/mi-perfil/mi-perfil';
import { Agenda } from './paginas/medico/agenda/agenda';
import { MisHorarios } from './paginas/medico/mis-horarios/mis-horarios';
import { PerfilMedico } from './paginas/medico/perfil-medico/perfil-medico';
import { Historial } from './paginas/medico/historial/historial';
import { Reportes } from './paginas/admin/reportes/reportes';
import { Panel } from './paginas/admin/panel/panel';
import { AgendaAdmin } from './paginas/admin/agenda-admin/agenda-admin';
import { CitasAdmin } from './paginas/admin/citas-admin/citas-admin';
import { PagosAdmin } from './paginas/admin/pagos-admin/pagos-admin';
import { Doctores } from './paginas/admin/doctores/doctores';
import { HorariosAdmin } from './paginas/admin/horarios-admin/horarios-admin';
import { Especialidades } from './paginas/admin/especialidades/especialidades';
import { Pacientes } from './paginas/admin/pacientes/pacientes';
import { Usuarios } from './paginas/admin/usuarios/usuarios';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login, canActivate: [invitadoGuard], title: 'Iniciar sesión' },
  { path: 'registro', component: Registro, canActivate: [invitadoGuard], title: 'Crear cuenta' },

  {
    path: 'paciente',
    canActivate: [authGuard, rolGuard],
    data: { rol: 'PACIENTE' },
    children: [
      { path: '', component: BuscarMedico, title: 'Buscar médico' },
      { path: 'reservar/:colegiatura', component: ReservarCita, title: 'Reservar cita' },
      { path: 'mis-citas', component: MisCitas, title: 'Mis citas' },
      { path: 'mis-pagos', component: MisPagos, title: 'Mis pagos' },
      { path: 'mi-perfil', component: MiPerfil, title: 'Mi perfil' }
    ]
  },
  {
    path: 'medico',
    canActivate: [authGuard, rolGuard],
    data: { rol: 'MEDICO' },
    children: [
      { path: '', component: Agenda, title: 'Mi agenda' },
      { path: 'historial', component: Historial, title: 'Historial de citas' },
      { path: 'mis-horarios', component: MisHorarios, title: 'Mis horarios' },
      { path: 'mi-perfil', component: PerfilMedico, title: 'Mi perfil' }
    ]
  },
  {
    path: 'admin',
    canActivate: [authGuard, rolGuard],
    data: { rol: 'ADMIN' },
    children: [
      { path: '', component: Panel, title: 'Panel' },
      { path: 'agenda', component: AgendaAdmin, title: 'Agenda de hoy' },
      { path: 'citas', component: CitasAdmin, title: 'Citas' },
      { path: 'pagos', component: PagosAdmin, title: 'Pagos' },
      { path: 'reportes', component: Reportes, title: 'Reportes' },
      { path: 'doctores', component: Doctores, title: 'Médicos' },
      { path: 'horarios', component: HorariosAdmin, title: 'Horarios' },
      { path: 'especialidades', component: Especialidades, title: 'Especialidades' },
      { path: 'pacientes', component: Pacientes, title: 'Pacientes' },
      { path: 'usuarios', component: Usuarios, title: 'Cuentas' }
    ]
  },

  { path: '**', component: NoEncontrado, title: 'No encontrado' }
];
