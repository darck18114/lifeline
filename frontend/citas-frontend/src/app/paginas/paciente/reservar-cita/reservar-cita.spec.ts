import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ReservarCita } from './reservar-cita';

describe('ReservarCita', () => {
  let component: ReservarCita;
  let fixture: ComponentFixture<ReservarCita>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReservarCita],
    providers: [
      provideZonelessChangeDetection(),
      provideHttpClient(withXhr()),
      provideHttpClientTesting(),
      provideRouter([])
    ]
    }).compileComponents();

    fixture = TestBed.createComponent(ReservarCita);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
