import { Component, computed, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { Cita, EstadoCita } from '../../modelos/cita';
import { PERIODOS, Periodo } from '../../modelos/pago';
import { enPeriodo } from '../../utiles/fechas';
import { EstadoBadge } from '../estado-badge/estado-badge';

export interface AccionCita {
  cita: Cita;
  estado: EstadoCita;
}

@Component({
  selector: 'app-tabla-citas',
  imports: [EstadoBadge],
  templateUrl: './tabla-citas.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './tabla-citas.scss'
})
export class TablaCitas {
  citas = input.required<Cita[]>();
  modo = input<'MEDICO' | 'ADMIN'>('MEDICO');
  conPeriodo = input(false);
  soloLectura = input(false);
  accion = output<AccionCita>();

  estados: (EstadoCita | 'TODAS')[] = ['TODAS', 'PENDIENTE', 'CONFIRMADA', 'COMPLETADA', 'CANCELADA', 'RECHAZADA'];
  periodos = PERIODOS;
  filtro = signal<EstadoCita | 'TODAS'>('TODAS');
  periodo = signal<Periodo>('TODOS');
  busqueda = signal('');

  visibles = computed(() => {
    const t = this.busqueda().trim().toLowerCase();
    return this.citas().filter((c) => {
      if (this.filtro() !== 'TODAS' && c.estado !== this.filtro()) return false;
      if (this.conPeriodo() && !enPeriodo(c.fecha, this.periodo())) return false;
      if (!t) return true;
      const texto = [
        c.codigo,
        c.paciente.nombres,
        c.paciente.apellidos,
        c.paciente.dni,
        c.doctor.nombres,
        c.doctor.apellidos,
        c.motivo
      ]
        .join(' ')
        .toLowerCase();
      return texto.includes(t);
    });
  });

  opciones(c: Cita): EstadoCita[] {
    if (this.soloLectura()) return [];
    const lista: EstadoCita[] = [];
    if (c.estado === 'PENDIENTE') lista.push('CONFIRMADA', 'RECHAZADA');
    if (c.estado === 'CONFIRMADA') lista.push('COMPLETADA');

    if (this.modo() === 'ADMIN' && (c.estado === 'PENDIENTE' || c.estado === 'CONFIRMADA')) {
      lista.push('CANCELADA');
    }
    return lista;
  }

  etiqueta(e: EstadoCita): string {
    return { CONFIRMADA: 'Confirmar', RECHAZADA: 'Rechazar', COMPLETADA: 'Completar', CANCELADA: 'Cancelar', PENDIENTE: '' }[e];
  }

  escribir(evento: Event): void {
    this.busqueda.set((evento.target as HTMLInputElement).value);
  }
}
