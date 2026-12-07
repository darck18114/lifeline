import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { Paciente } from '../../../modelos/paciente';
import { PacienteService } from '../../../servicios/paciente.service';
import { mensajeError } from '../../../servicios/errores';
import { Alerta } from '../../../componentes/alerta/alerta';

@Component({
  selector: 'app-pacientes',
  imports: [Alerta],
  templateUrl: './pacientes.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './pacientes.scss'
})
export class Pacientes implements OnInit {
  private pacienteService = inject(PacienteService);

  pacientes = signal<Paciente[]>([]);

  error = signal('');
  texto = signal('');

  filtrados = computed(() => {
    const t = this.texto().toLowerCase();
    return this.pacientes().filter(
      (p) => p.dni.includes(t) || (p.nombres + ' ' + p.apellidos).toLowerCase().includes(t)
    );
  });

  ngOnInit(): void {
    this.pacienteService.listar().subscribe({
      next: (p) => this.pacientes.set(p),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }
}
