import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { BuscarMedico } from './buscar-medico';

describe('BuscarMedico', () => {
  let component: BuscarMedico;
  let fixture: ComponentFixture<BuscarMedico>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuscarMedico],
    providers: [
      provideZonelessChangeDetection(),
      provideHttpClient(withXhr()),
      provideHttpClientTesting(),
      provideRouter([])
    ]
    }).compileComponents();

    fixture = TestBed.createComponent(BuscarMedico);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
