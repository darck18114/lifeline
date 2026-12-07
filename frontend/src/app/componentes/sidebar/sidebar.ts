import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../servicios/auth.service';

interface Enlace {
  texto: string;
  ruta: string;
}

interface Grupo {
  titulo: string;
  enlaces: Enlace[];
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './sidebar.scss'
})
export class Sidebar {
  auth = inject(AuthService);
  abierto = signal(false);

  grupos: Grupo[] = [
    {
      titulo: 'General',
      enlaces: [
        { texto: 'Panel', ruta: '/admin' },
        { texto: 'Agenda de hoy', ruta: '/admin/agenda' }
      ]
    },
    {
      titulo: 'Citas y caja',
      enlaces: [
        { texto: 'Citas', ruta: '/admin/citas' },
        { texto: 'Pagos', ruta: '/admin/pagos' },
        { texto: 'Reportes', ruta: '/admin/reportes' }
      ]
    },
    {
      titulo: 'Personal médico',
      enlaces: [
        { texto: 'Médicos', ruta: '/admin/doctores' },
        { texto: 'Horarios', ruta: '/admin/horarios' },
        { texto: 'Especialidades', ruta: '/admin/especialidades' }
      ]
    },
    {
      titulo: 'Personas',
      enlaces: [
        { texto: 'Pacientes', ruta: '/admin/pacientes' },
        { texto: 'Cuentas', ruta: '/admin/usuarios' }
      ]
    }
  ];

  alternar(): void {
    this.abierto.set(!this.abierto());
  }
}
