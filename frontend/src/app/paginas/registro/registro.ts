import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Alerta } from '../../componentes/alerta/alerta';
import { AuthService } from '../../servicios/auth.service';
import { mensajeError } from '../../servicios/errores';
import { RegistroRequest } from '../../modelos/sesion';

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink, Alerta],
  templateUrl: './registro.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './registro.scss'
})
export class Registro {
  private auth = inject(AuthService);
  private router = inject(Router);

  error = signal('');
  ok = signal('');

  form = new FormGroup({
    dni: new FormControl('', [Validators.required, Validators.pattern(/^\d{8}$/)]),
    nombres: new FormControl('', Validators.required),
    apellidos: new FormControl('', Validators.required),
    fechaNacimiento: new FormControl('', Validators.required),
    telefono: new FormControl('', [Validators.pattern(/^\d{9}$/)]),
    correo: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(8)])
  });

  registrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set('');
    this.auth.registro(this.form.getRawValue() as RegistroRequest).subscribe({
      next: (r) => {
        this.ok.set(r.mensaje);
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }
}
