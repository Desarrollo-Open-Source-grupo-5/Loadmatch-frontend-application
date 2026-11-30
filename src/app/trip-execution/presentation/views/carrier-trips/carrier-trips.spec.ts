import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {provideRouter} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import { CarrierTrips } from './carrier-trips';

describe('CarrierTrips', () => {
  let component: CarrierTrips;
  let fixture: ComponentFixture<CarrierTrips>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarrierTrips],
      providers: [provideTranslateService(), provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(CarrierTrips);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
