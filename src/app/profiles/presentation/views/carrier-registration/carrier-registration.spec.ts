import {provideHttpClient, withInterceptors} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideRouter, Router} from '@angular/router';
import {provideTranslateService} from '@ngx-translate/core';
import {SessionStore} from '../../../../iam/application/session.store';
import {bearerTokenInterceptor} from '../../../../iam/infrastructure/bearer-token.interceptor';
import {CarrierRegistration} from './carrier-registration';

describe('CarrierRegistration', () => {
  let fixture: ComponentFixture<CarrierRegistration>;
  let http: HttpTestingController;
  let router: Router;
  const request = (path: string) => http.expectOne(req => req.url.endsWith('/' + path));
  const submit = () => fixture.nativeElement.querySelector('form').requestSubmit();

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CarrierRegistration],
      providers: [provideHttpClient(withInterceptors([bearerTokenInterceptor])), provideHttpClientTesting(),
        provideTranslateService(), provideRouter([])]
    });
    TestBed.inject(SessionStore).signOut();
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture = TestBed.createComponent(CarrierRegistration);
    fixture.detectChanges();
    request('vehicle-types').flush([{id: 'pickup', name: 'Camioneta', maxWeightKg: 1000}]);
    fixture.componentInstance['form'].setValue({
      personal: {email: 'driver@example.test', password: 'unit-test-password', firstNames: 'Ana', lastNames: 'Torres',
        dni: '12345678', phoneNumber: '912345678', licenseNumber: 'A12345678', licenseCategory: 'A3C',
        licenseExpirationDate: '2032-08-01', operatingZone: 'Lima'},
      vehicleTypeId: 'pickup', licensePlate: 'ABC-123', brand: 'Test', model: 'Pickup',
      manufactureYear: 2024, payloadKg: 900
    });
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    TestBed.inject(SessionStore).signOut();
  });

  it('checks the payload limit before creating either resource', () => {
    fixture.componentInstance['form'].controls.payloadKg.setValue(1200);
    submit();
    expect(fixture.componentInstance['form'].controls.payloadKg.hasError('max')).toBeTrue();
    http.expectNone(req => req.method === 'POST');
  });

  it('authenticates before registering the vehicle and retries a conflicting plate with the same profile', () => {
    submit();
    request('carriers').flush({id: 'carrier-id', firstNames: 'Ana', lastNames: 'Torres'});
    http.expectNone(req => req.url.endsWith('/vehicles'));
    request('tokens').flush({id: 'user-id', email: 'driver@example.test', role: 'CARRIER', token: 'test-session'});
    const first = request('vehicles');
    expect(first.request.headers.get('Authorization')).toBe('Bearer test-session');
    expect(first.request.body.carrierId).toBe('carrier-id');
    first.flush({}, {status: 409, statusText: 'Conflict'});
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('carrier-register.error.plate-taken');
    expect(router.navigateByUrl).not.toHaveBeenCalled();

    fixture.componentInstance['form'].controls.licensePlate.setValue('ABC-456');
    submit();
    const retry = request('vehicles');
    expect(retry.request.body.licensePlate).toBe('ABC-456');
    expect(retry.request.body.carrierId).toBe('carrier-id');
    retry.flush({id: 'vehicle-id'});
    expect(router.navigateByUrl).toHaveBeenCalledWith('/carrier/available-loads');
  });
});
