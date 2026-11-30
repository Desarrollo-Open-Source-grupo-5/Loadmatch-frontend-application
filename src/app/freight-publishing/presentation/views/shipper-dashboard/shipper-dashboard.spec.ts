import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {provideRouter} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import { ShipperDashboard } from './shipper-dashboard';

describe('ShipperDashboard', () => {
  let component: ShipperDashboard;
  let fixture: ComponentFixture<ShipperDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShipperDashboard],
      providers: [provideTranslateService(), provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ShipperDashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
