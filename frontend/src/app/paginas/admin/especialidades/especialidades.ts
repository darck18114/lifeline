import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alerta } from '../../../componentes/alerta/alerta';
import { Especialidad } from '../../../modelos/especialidad';
import { mensajeError } from '../../../servicios/errores';
import { EspecialidadService } from '../../../servicios/especialidad.service';
import { EspecialidadRequest } from '../../../modelos/especialidad';

@Component({
  selector: 'app-especialidades',
  imports: [ReactiveFormsModule, Alerta],
  templateUrl: './especialidades.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './especialidades.scss'
})
export class Especialidades implements OnInit {
  private especialidadService = inject(EspecialidadService);

  lista = signal<Especialidad[]>([]);
  editando = signal<Especialidad | null>(null);
  ok = signal('');
  error = signal('');

  form = new FormGroup({
    nombre: new FormControl('', [Validators.required, Validators.maxLength(100)]),
    descripcion: new FormControl('', Validators.maxLength(255))
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.especialidadService.listar().subscribe({
      next: (e) => this.lista.set(e),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  editar(e: Especialidad): void {
    this.editando.set(e);
    this.form.setValue({ nombre: e.nombre, descripcion: e.descripcion ?? '' });
  }

  cancelar(): void {
    this.editando.set(null);
    this.form.reset();
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.ok.set('');
    this.error.set('');
    const e = this.editando();
    const peticion = e
      ? this.especialidadService.actualizar(e.idEspecialidad, this.form.getRawValue() as EspecialidadRequest)
      : this.especialidadService.registrar(this.form.getRawValue() as EspecialidadRequest);

    peticion.subscribe({
      next: (r) => {
        this.ok.set(`Especialidad ${r.nombre} guardada`);
        this.cancelar();
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  eliminar(e: Especialidad): void {
    if (!confirm(`¿Eliminar la especialidad ${e.nombre}? Solo se puede si nunca tuvo médicos. Esta acción no se puede deshacer.`)) {
      return;
    }
    this.ok.set('');
    this.error.set('');
    this.especialidadService.eliminar(e.idEspecialidad).subscribe({
      next: () => {
        this.ok.set(`Especialidad ${e.nombre} eliminada`);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }
}
