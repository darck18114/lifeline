import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { PerfilMedico } from './perfil-medico';

describe('PerfilMedico', () => {
  let component: PerfilMedico;
  let fixture: ComponentFixture<PerfilMedico>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PerfilMedico],
    providers: [
      provideZonelessChangeDetection(),
      provideHttpClient(withXhr()),
      provideHttpClientTesting(),
      provideRouter([])
    ]
    }).compileComponents();

    fixture = TestBed.createComponent(PerfilMedico);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
