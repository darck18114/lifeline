import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TarjetaDoctor } from '../../../componentes/tarjeta-doctor/tarjeta-doctor';
import { Doctor } from '../../../modelos/doctor';
import { Especialidad } from '../../../modelos/especialidad';
import { DoctorService } from '../../../servicios/doctor.service';
import { EspecialidadService } from '../../../servicios/especialidad.service';
import { mensajeError } from '../../../servicios/errores';
import { Alerta } from '../../../componentes/alerta/alerta';

@Component({
  selector: 'app-buscar-medico',
  imports: [Alerta, TarjetaDoctor],
  templateUrl: './buscar-medico.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './buscar-medico.scss'
})
export class BuscarMedico implements OnInit {
  private doctorService = inject(DoctorService);
  private especialidadService = inject(EspecialidadService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  especialidades = signal<Especialidad[]>([]);

  error = signal('');
  doctores = signal<Doctor[]>([]);
  elegida = signal<string>('');
  texto = signal('');

  filtrados = computed(() => {
    const t = this.texto().toLowerCase();
    return this.doctores().filter(
      (d) =>
        d.especialidad &&
        d.especialidad.activo &&
        d.activo !== false &&
        (d.nombres + ' ' + d.apellidos).toLowerCase().includes(t)
    );
  });

  ngOnInit(): void {
    this.especialidadService.activas().subscribe({
      next: (lista) => this.especialidades.set(lista),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });

    const esp = this.route.snapshot.queryParamMap.get('especialidad');
    if (esp) {
      this.filtrar(esp);
    } else {
      this.cargarTodos();
    }
  }

  cargarTodos(): void {
    this.elegida.set('');
    this.doctorService.listar().subscribe({
      next: (lista) => this.doctores.set(lista),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  filtrar(nombre: string): void {
    this.elegida.set(nombre);
    this.doctorService.porEspecialidad(nombre).subscribe({
      next: (lista) => this.doctores.set(lista),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  reservar(doctor: Doctor): void {
    this.router.navigate(['/paciente/reservar', doctor.colegiatura]);
  }
}
