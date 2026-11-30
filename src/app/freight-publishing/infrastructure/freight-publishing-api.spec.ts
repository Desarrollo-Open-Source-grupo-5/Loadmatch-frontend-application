import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {firstValueFrom} from 'rxjs';
import {FreightPublishingApi} from './freight-publishing-api';
import {LoadRequestAssembler} from './load-request-assembler';

describe('FreightPublishingApi', () => {
  let api: FreightPublishingApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]});
    api = TestBed.inject(FreightPublishingApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('finds the current trip for the load among the authenticated shipper’s trips', async () => {
    const assigned = firstValueFrom(api.getAssignedCarrier('load', 'shipper'));
    const trips = http.expectOne(req => req.url.endsWith('/trips') && req.params.get('shipperId') === 'shipper');
    const current = {id: 'current', status: 'ASSIGNED', loadRequestId: 'load', carrierId: 'driver', vehicleId: 'van'};
    trips.flush([{...current, loadRequestId: 'other', carrierId: 'other-driver'},
      {...current, status: 'CANCELLED', carrierId: 'previous-driver'}, current]);
    http.expectOne(req => req.url.endsWith('/carriers/driver')).flush({id: 'driver', firstNames: 'Ana', lastNames: 'Torres'});
    http.expectOne(req => req.url.endsWith('/vehicles/van')).flush({id: 'van', vehicleTypeId: 'pickup', licensePlate: 'ABC-123'});
    http.expectOne(req => req.url.endsWith('/vehicle-types')).flush([{id: 'pickup', name: 'Camioneta'}]);
    const result = await assigned;
    expect(result?.carrierFullName).toBe('Ana Torres');
    expect(result?.licensePlate).toBe('ABC-123');
  });

  it('preserves the local pickup time when publishing and reading a load', async () => {
    const pickup = '2031-12-04T23:30:00';
    const entity = new LoadRequestAssembler().toEntityFromResource({
      id: 'load', shipperId: 'shipper', vehicleTypeId: 'pickup', weightKg: 500,
      originAddress: 'A', originDistrict: 'Lima', destinationAddress: 'B', destinationDistrict: 'Lurín',
      cargoType: 'Cajas', status: 'PUBLISHED', offeredRateAmount: 200, pickupAt: pickup, publishedAt: null, urgent: false
    });
    const created = firstValueFrom(api.createLoadRequest(entity));
    const post = http.expectOne(req => req.method === 'POST' && req.url.endsWith('/load-requests'));
    expect(post.request.body.pickupAt).toBe(pickup);
    post.flush({...post.request.body, id: 'load'});
    expect((await created).pickupAt.getHours()).toBe(23);
  });
});
