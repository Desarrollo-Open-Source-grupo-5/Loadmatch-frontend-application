import {HttpErrorResponse} from '@angular/common/http';
import {signal} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ActivatedRoute, convertToParamMap, provideRouter, Router} from '@angular/router';
import {provideTranslateService} from '@ngx-translate/core';
import {of, throwError} from 'rxjs';
import {ActiveProfileStore} from '../../../../shared/application/active-profile.store';
import {Coordinates} from '../../../../shared/domain/model/coordinates';
import {Money} from '../../../../shared/domain/model/money';
import {MatchingStore} from '../../../application/matching.store';
import {CarrierVehicle} from '../../../domain/model/carrier-vehicle';
import {LoadDetail} from '../../../domain/model/load-detail';
import {AvailableLoadDetail} from './available-load-detail';

describe('AvailableLoadDetail', () => {
  const loadId = '00000000-0000-4000-8000-000000000001';
  const carrierId = '00000000-0000-4000-8000-000000000002';
  const vehicleId = '00000000-0000-4000-8000-000000000003';
  const vehicleTypeId = '00000000-0000-4000-8000-000000000004';
  const load = new LoadDetail({
    loadRequestId: loadId, status: 'PUBLISHED', originDistrict: 'Lima', originAddress: 'Origin',
    originCoordinates: new Coordinates({latitude: -12.05, longitude: -77.04}),
    destinationDistrict: 'Callao', destinationAddress: 'Destination',
    destinationCoordinates: new Coordinates({latitude: -12.06, longitude: -77.12}),
    pickupAt: new Date('2090-01-10T10:00:00'), cargoType: 'General', weightKg: 100, dimensions: null,
    vehicleTypeId, vehicleTypeName: 'Pickup', offeredRate: Money.ofSoles(120), distanceKm: 10,
    distanceToCarrierKm: null, urgent: false, shipperBusinessName: 'Test company',
    shipperReputationAverage: 0, shipperReputationTotalRatings: 0
  });
  const vehicle = new CarrierVehicle({
    id: vehicleId, carrierId, vehicleTypeId, licensePlate: 'ABC-123', payloadKg: 500, active: true
  });

  let fixture: ComponentFixture<AvailableLoadDetail>;
  let host: HTMLElement;
  let acceptLoad: jasmine.Spy;

  beforeEach(async () => {
    acceptLoad = jasmine.createSpy('acceptLoad');
    await TestBed.configureTestingModule({
      imports: [AvailableLoadDetail],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        {provide: ActivatedRoute, useValue: {snapshot: {paramMap: convertToParamMap({id: loadId})}}},
        {provide: ActiveProfileStore, useValue: {carrierId: signal(carrierId), isCarrier: signal(true)}},
        {provide: MatchingStore, useValue: {
          acceptLoad, carrierVehicles: signal([vehicle]), loadDetail: signal(load), isPlatformCarrier: signal(true),
          openLoadDetail: jasmine.createSpy('openLoadDetail'), detailUnavailable: signal(false)
        }}
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(AvailableLoadDetail);
    host = fixture.nativeElement;
    fixture.detectChanges();
  });

  function attemptAcceptance(): void {
    host.querySelector<HTMLButtonElement>('.available-load-detail__action button')!.click();
    fixture.detectChanges();
  }

  it('links the carrier to document validation when acceptance gets a 403', () => {
    acceptLoad.and.returnValue(throwError(() => new HttpErrorResponse({status: 403})));
    attemptAcceptance();

    expect(acceptLoad).toHaveBeenCalledOnceWith(loadId, carrierId, vehicleId);
    const warning = host.querySelector('.available-load-detail__validation-notice');
    expect(warning?.textContent).toContain('matching.carrier-not-enabled');
    expect(warning?.querySelector('a')?.getAttribute('href')).toBe('/carrier/documents');
  });

  it('shows the load unavailable error for 409', () => {
    acceptLoad.and.returnValue(throwError(() => new HttpErrorResponse({status: 409})));
    attemptAcceptance();

    expect(host.querySelector('.available-load-detail__validation-notice')).toBeNull();
    expect(host.querySelector('.available-load-detail__error')?.textContent)
      .toContain('available-load-detail.unavailable-title');
  });

  it('opens the trips list after successful acceptance', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    acceptLoad.and.returnValue(of({id: 'trip-1'}));
    attemptAcceptance();

    expect(navigate).toHaveBeenCalledOnceWith(['/carrier/trips']);
    expect(host.querySelector('.available-load-detail__validation-notice')).toBeNull();
  });
});
