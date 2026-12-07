import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-alerta',
  templateUrl: './alerta.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './alerta.scss'
})
export class Alerta {
  texto = input<string>('');
  tipo = input<'ok' | 'error'>('ok');
}
