import { Component, computed, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { aTexto, hoyLocal } from '../../utiles/fechas';

interface Celda {
  fecha: string;
  dia: number;
  habilitado: boolean;
}

@Component({
  selector: 'app-calendario',
  templateUrl: './calendario.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './calendario.scss'
})
export class Calendario {

  diasActivos = input<number[]>([]);
  seleccionada = input<string>('');
  elegir = output<string>();

  semana = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  private primerDiaMes = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));

  titulo = computed(() => {
    const d = this.primerDiaMes();
    const nombre = d.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });
    return nombre.charAt(0).toUpperCase() + nombre.slice(1);
  });

  puedeRetroceder = computed(() => {
    const hoy = new Date();
    const d = this.primerDiaMes();
    return d.getFullYear() > hoy.getFullYear() || d.getMonth() > hoy.getMonth();
  });

  celdas = computed<(Celda | null)[]>(() => {
    const base = this.primerDiaMes();
    const hoy = hoyLocal();
    const activos = this.diasActivos();
    const ultimo = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();

    const vacias = (base.getDay() + 6) % 7;
    const lista: (Celda | null)[] = Array(vacias).fill(null);
    for (let dia = 1; dia <= ultimo; dia++) {
      const f = new Date(base.getFullYear(), base.getMonth(), dia);
      const fecha = aTexto(f);
      lista.push({ fecha, dia, habilitado: fecha >= hoy && activos.includes(f.getDay()) });
    }
    return lista;
  });

  anterior(): void {
    if (!this.puedeRetroceder()) return;
    const d = this.primerDiaMes();
    this.primerDiaMes.set(new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }

  siguiente(): void {
    const d = this.primerDiaMes();
    this.primerDiaMes.set(new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  pulsar(c: Celda): void {
    if (c.habilitado) this.elegir.emit(c.fecha);
  }
}
