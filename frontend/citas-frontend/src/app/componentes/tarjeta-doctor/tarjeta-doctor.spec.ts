import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Doctor } from '../../modelos/doctor';
import { TarjetaDoctor } from './tarjeta-doctor';

describe('TarjetaDoctor', () => {
  let component: TarjetaDoctor;
  let fixture: ComponentFixture<TarjetaDoctor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TarjetaDoctor],
    providers: [
      provideZonelessChangeDetection(),
      provideHttpClient(withXhr()),
      provideHttpClientTesting(),
      provideRouter([])
    ]
    }).compileComponents();

    fixture = TestBed.createComponent(TarjetaDoctor);
    component = fixture.componentInstance;
    const doctor: Doctor = {
      colegiatura: '045821',
      nombres: 'Carlos',
      apellidos: 'Ramírez',
      telefono: '987654321',
      correo: 'cramirez@clinica.pe',
      especialidad: { idEspecialidad: 1, nombre: 'Cardiología', descripcion: '', activo: true },
      duracionMinutos: 30,
      costo: 80
    };
    fixture.componentRef.setInput('doctor', doctor);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
