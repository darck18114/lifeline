import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { EstadoBadge } from './estado-badge';

describe('EstadoBadge', () => {
  let component: EstadoBadge;
  let fixture: ComponentFixture<EstadoBadge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EstadoBadge],
    providers: [
      provideZonelessChangeDetection(),
      provideHttpClient(withXhr()),
      provideHttpClientTesting(),
      provideRouter([])
    ]
    }).compileComponents();

    fixture = TestBed.createComponent(EstadoBadge);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('estado', 'PENDIENTE');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
