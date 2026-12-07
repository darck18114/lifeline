import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Sidebar } from './sidebar';

describe('Sidebar', () => {
  let component: Sidebar;
  let fixture: ComponentFixture<Sidebar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Sidebar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('agrupa los enlaces del admin con la agenda de hoy', () => {
    const rutas = component.grupos.flatMap((g) => g.enlaces.map((e) => e.ruta));
    expect(rutas).toContain('/admin/agenda');
    expect(rutas.length).toBe(10);
  });

  it('abre y cierra el menu', () => {
    component.alternar();
    expect(component.abierto()).toBeTrue();
    component.alternar();
    expect(component.abierto()).toBeFalse();
  });
});
