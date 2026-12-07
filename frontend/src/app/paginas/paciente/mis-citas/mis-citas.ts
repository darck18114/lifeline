import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Alerta } from '../../../componentes/alerta/alerta';
import { EstadoBadge } from '../../../componentes/estado-badge/estado-badge';
import { Cita } from '../../../modelos/cita';
import { METODOS, MetodoPago } from '../../../modelos/pago';
import { CitaService } from '../../../servicios/cita.service';
import { mensajeError } from '../../../servicios/errores';
import { PagoService } from '../../../servicios/pago.service';
import { hoyLocal } from '../../../utiles/fechas';

type Vista = 'TODAS' | 'PROXIMAS' | 'PASADAS';

@Component({
  selector: 'app-mis-citas',
  imports: [FormsModule, Alerta, EstadoBadge],
  templateUrl: './mis-citas.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './mis-citas.scss'
})
export class MisCitas implements OnInit {
  private citaService = inject(CitaService);
  private pagoService = inject(PagoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  citas = signal<Cita[]>([]);
  pagadas = signal<string[]>([]);
  ok = signal('');
  error = signal('');

  busqueda = signal('');
  vista = signal<Vista>('TODAS');
  vistas: { valor: Vista; texto: string }[] = [
    { valor: 'TODAS', texto: 'Todas' },
    { valor: 'PROXIMAS', texto: 'Recientes y próximas' },
    { valor: 'PASADAS', texto: 'Pasadas' }
  ];
  hoy = hoyLocal();

  vistos = signal<string[]>(this.leerVistos());

  visibles = computed(() => {
    const t = this.busqueda().trim().toLowerCase();
    return this.citas().filter((c) => {
      if (this.vista() === 'PROXIMAS' && c.fecha < this.hoy) return false;
      if (this.vista() === 'PASADAS' && c.fecha >= this.hoy) return false;
      if (!t) return true;
      const texto = [c.codigo, c.doctor.nombres, c.doctor.apellidos, c.doctor.especialidad?.nombre ?? '', c.motivo]
        .join(' ')
        .toLowerCase();
      return texto.includes(t);
    });
  });

  avisos = computed(() =>
    this.citas().filter(
      (c) =>
        (c.estado === 'CANCELADA' || c.estado === 'RECHAZADA') &&
        !!c.canceladaPor &&
        c.canceladaPor !== 'PACIENTE' &&
        c.fecha >= this.hoy &&
        !this.vistos().includes(c.codigo)
    )
  );

  pagando = signal<Cita | null>(null);
  metodos = METODOS;
  metodo: MetodoPago = 'YAPE';

  ngOnInit(): void {
    const nueva = this.route.snapshot.queryParamMap.get('nueva');
    if (nueva) this.ok.set(`Cita ${nueva} reservada. Queda PENDIENTE hasta que el médico la confirme.`);
    this.cargar();
  }

  cargar(): void {
    this.citaService.misCitas().subscribe({
      next: (c) => this.citas.set(c),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
    this.pagoService.misPagos().subscribe({
      next: (p) => this.pagadas.set(p.filter((x) => x.estado !== 'RECHAZADO').map((x) => x.codigoCita)),
      error: (err: HttpErrorResponse) => this.error.set(mensajeError(err))
    });
  }

  escribir(evento: Event): void {
    this.busqueda.set((evento.target as HTMLInputElement).value);
  }

  vive(c: Cita): boolean {
    return c.estado === 'PENDIENTE' || c.estado === 'CONFIRMADA';
  }

  puedePagar(c: Cita): boolean {
    return c.estado !== 'CANCELADA' && c.estado !== 'RECHAZADA' && !this.pagadas().includes(c.codigo);
  }

  quien(c: Cita): string {
    return { MEDICO: 'el médico', ADMIN: 'la clínica', SISTEMA: 'el sistema' }[c.canceladaPor ?? ''] ?? 'la clínica';
  }

  elegirOtro(c: Cita): void {
    this.cerrarAviso(c);
    const esp = c.doctor.especialidad?.nombre;
    this.router.navigate(['/paciente'], esp ? { queryParams: { especialidad: esp } } : {});
  }

  cerrarAviso(c: Cita): void {
    const lista = [...this.vistos(), c.codigo];
    this.vistos.set(lista);
    try {
      sessionStorage.setItem('avisosVistos', JSON.stringify(lista));
    } catch {

    }
  }

  private leerVistos(): string[] {
    try {
      return JSON.parse(sessionStorage.getItem('avisosVistos') ?? '[]');
    } catch {
      return [];
    }
  }

  cancelar(c: Cita): void {
    let aviso = `¿Cancelar la cita ${c.codigo}?`;
    if (this.pagadas().includes(c.codigo)) {
      aviso += ' Ya tiene un pago registrado: la devolución se gestiona en caja.';
    }
    if (!confirm(aviso)) {
      return;
    }
    const motivo = prompt('Motivo de la cancelación:');
    this.limpiar();
    if (!motivo || !motivo.trim()) {
      this.error.set('Debes escribir el motivo para cancelar la cita');
      return;
    }
    this.citaService.cambiarEstado(c.codigo, { estado: 'CANCELADA', observacion: motivo.trim().slice(0, 300) }).subscribe({
      next: () => {
        this.ok.set(`Cita ${c.codigo} cancelada`);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(mensajeError(err));
        this.cargar();
      }
    });
  }

  pagar(): void {
    const c = this.pagando()!;
    this.limpiar();
    this.pagoService.pagar({ codigoCita: c.codigo, metodo: this.metodo }).subscribe({
      next: (p) => {
        this.ok.set(
          p.estado === 'PENDIENTE'
            ? `Pago en EFECTIVO registrado: acércate a caja (${p.numeroOperacion})`
            : `Pago completado. N.º de operación ${p.numeroOperacion}`
        );
        this.pagando.set(null);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(mensajeError(err));
        this.pagando.set(null);
      }
    });
  }

  private limpiar(): void {
    this.ok.set('');
    this.error.set('');
  }
}
