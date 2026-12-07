import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../servicios/auth.service';

interface Enlace {
  texto: string;
  ruta: string;
}

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './navbar.scss'
})
export class Navbar {
  auth = inject(AuthService);

  enlaces = computed<Enlace[]>(() => {
    switch (this.auth.rol()) {
      case 'PACIENTE':
        return [
          { texto: 'Buscar médico', ruta: '/paciente' },
          { texto: 'Mis citas', ruta: '/paciente/mis-citas' },
          { texto: 'Mis pagos', ruta: '/paciente/mis-pagos' },
          { texto: 'Mi perfil', ruta: '/paciente/mi-perfil' }
        ];
      case 'MEDICO':
        return [
          { texto: 'Mi agenda', ruta: '/medico' },
          { texto: 'Historial', ruta: '/medico/historial' },
          { texto: 'Mis horarios', ruta: '/medico/mis-horarios' },
          { texto: 'Mi perfil', ruta: '/medico/mi-perfil' }
        ];
      default:
        return [];
    }
  });
}
