import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-tarjeta-dato',
  templateUrl: './tarjeta-dato.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './tarjeta-dato.scss'
})
export class TarjetaDato {
  titulo = input.required<string>();
  valor = input.required<string | number | null>();
}
