import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TarjetaDato } from './tarjeta-dato';

describe('TarjetaDato', () => {
  let component: TarjetaDato;
  let fixture: ComponentFixture<TarjetaDato>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TarjetaDato],
    providers: [
      provideZonelessChangeDetection(),
      provideHttpClient(withXhr()),
      provideHttpClientTesting(),
      provideRouter([])
    ]
    }).compileComponents();

    fixture = TestBed.createComponent(TarjetaDato);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('titulo', 'Citas');
    fixture.componentRef.setInput('valor', 5);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
