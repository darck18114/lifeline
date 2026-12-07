import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-estado-badge',
  templateUrl: './estado-badge.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './estado-badge.scss'
})
export class EstadoBadge {
  estado = input.required<string>();
}
