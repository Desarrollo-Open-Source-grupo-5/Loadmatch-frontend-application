import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {provideRouter} from '@angular/router';
import { AvailableLoadCard } from './available-load-card';

describe('AvailableLoadCard', () => {
  let component: AvailableLoadCard;
  let fixture: ComponentFixture<AvailableLoadCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvailableLoadCard],
      providers: [provideTranslateService(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(AvailableLoadCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('load', {
      id: 'load-1', code: 'LR-001', originDistrict: 'Callao', destinationDistrict: 'Ica',
      originAddress: 'Puerto', destinationAddress: 'Mercado', distanceKm: 300,
      weightKg: 800, cargoType: 'Food', pickupAt: new Date(2026, 10, 30),
      distanceToCarrierKm: 5, urgent: false, offeredRate: {amount: 150, currency: 'PEN'}
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
