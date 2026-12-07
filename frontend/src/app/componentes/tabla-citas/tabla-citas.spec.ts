import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TablaCitas } from './tabla-citas';

describe('TablaCitas', () => {
  let component: TablaCitas;
  let fixture: ComponentFixture<TablaCitas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TablaCitas],
    providers: [
      provideZonelessChangeDetection(),
      provideHttpClient(withXhr()),
      provideHttpClientTesting(),
      provideRouter([])
    ]
    }).compileComponents();

    fixture = TestBed.createComponent(TablaCitas);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('citas', []);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
