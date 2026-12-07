import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { Alerta } from '../../../componentes/alerta/alerta';
import { Usuario } from '../../../modelos/sesion';
import { AuthService } from '../../../servicios/auth.service';
import { mensajeError } from '../../../servicios/errores';
import { UsuarioService } from '../../../servicios/usuario.service';

@Component({
  selector: 'app-usuarios',
  imports: [Alerta],
  templateUrl: './usuarios.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './usuarios.scss'
})
export class Usuarios implements OnInit {
  private usuarioService = inject(UsuarioService);
  private auth = inject(AuthService);

  usuarios = signal<Usuario[]>([]);
  adminsActivos = computed(() => this.usuarios().filter((u) => u.rol === 'ADMIN' && u.activo).length);
  ok = signal('');
  error = signal('');

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.usuarioService.listar().subscribe({
      next: (u) => this.usuarios.set(u),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  cambiar(u: Usuario): void {
    if (u.activo) {
      const aviso = this.esMia(u)
        ? 'Vas a desactivar tu propia cuenta. Se cerrará tu sesión y no podrás volver a entrar hasta que otro administrador la active. ¿Continuar?'
        : u.rol === 'MEDICO'
        ? `¿Desactivar la cuenta de ${u.correo}? El médico ya no podrá iniciar sesión ni recibir citas nuevas.`
        : `¿Desactivar la cuenta de ${u.correo}? Ya no podrá iniciar sesión.`;
      if (!confirm(aviso)) {
        return;
      }
    }
    this.ok.set('');
    this.error.set('');
    this.usuarioService.cambiarEstado(u.idUsuario, !u.activo).subscribe({
      next: (r) => {
        if (this.esMia(u) && !r.activo) {
          this.auth.logout();
          return;
        }
        this.ok.set(`${r.correo} ahora está ${r.activo ? 'activa' : 'desactivada'}`);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  ultimoAdmin(u: Usuario): boolean {
    return u.rol === 'ADMIN' && u.activo && this.adminsActivos() <= 1;
  }

  esMia(u: Usuario): boolean {
    return this.auth.sesion()?.correo === u.correo;
  }

  eliminar(u: Usuario): void {
    if (!confirm(`¿Eliminar definitivamente la cuenta de ${u.correo}? Esta acción no se puede deshacer.`)) {
      return;
    }
    this.ok.set('');
    this.error.set('');
    this.usuarioService.eliminar(u.idUsuario).subscribe({
      next: () => {
        this.ok.set(`La cuenta ${u.correo} fue eliminada`);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }
}
