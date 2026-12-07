import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alerta } from '../../../componentes/alerta/alerta';
import { Paciente } from '../../../modelos/paciente';
import { mensajeError } from '../../../servicios/errores';
import { PacienteService } from '../../../servicios/paciente.service';
import { PacienteActualizar } from '../../../modelos/paciente';

@Component({
  selector: 'app-mi-perfil',
  imports: [ReactiveFormsModule, Alerta],
  templateUrl: './mi-perfil.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './mi-perfil.scss'
})
export class MiPerfil implements OnInit {
  private pacienteService = inject(PacienteService);

  paciente = signal<Paciente | null>(null);
  ok = signal('');
  error = signal('');

  form = new FormGroup({
    nombres: new FormControl('', Validators.required),
    apellidos: new FormControl('', Validators.required),
    fechaNacimiento: new FormControl('', Validators.required),
    telefono: new FormControl('', [Validators.pattern(/^\d{9}$/)])
  });

  ngOnInit(): void {
    this.pacienteService.miPerfil().subscribe({
      next: (p) => {
        this.paciente.set(p);
        this.form.patchValue(p);
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.ok.set('');
    this.error.set('');
    this.pacienteService.actualizarMiPerfil(this.form.getRawValue() as PacienteActualizar).subscribe({
      next: (p) => {
        this.paciente.set(p);
        this.ok.set('Datos actualizados');
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }
}
