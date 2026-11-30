import {TestBed} from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {of} from 'rxjs';
import {TripExecutionStore} from '../../../application/trip-execution.store';
import {Trip} from '../../../domain/model/trip.entity';
import {TripStatus} from '../../../domain/model/trip-status';
import {TripProgress} from './trip-progress';

describe('TripProgress', () => {
  const trip = (status: TripStatus) => new Trip({id: 'trip-id', loadRequestId: 'load-id', carrierId: 'carrier-id',
    shipperId: 'shipper-id', vehicleId: 'vehicle-id', assignedAt: new Date(), pickupAt: null, status, history: [],
    deliveredAt: null, confirmedAt: null, completedAt: null});

  it('requires delivery evidence and leaves receipt confirmation to the shipper', () => {
    const updateStatus = jasmine.createSpy('updateStatus').and.returnValue(of(trip('DELIVERED')));
    TestBed.configureTestingModule({imports: [TripProgress], providers: [provideTranslateService(),
      {provide: TripExecutionStore, useValue: {updateStatus}}]});
    const fixture = TestBed.createComponent(TripProgress);
    fixture.componentRef.setInput('trip', trip('IN_TRANSIT'));
    fixture.detectChanges();
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    const evidence = form.querySelector('input')!;
    expect(form.querySelector('button')!.disabled).toBeTrue();
    form.requestSubmit();
    expect(updateStatus).not.toHaveBeenCalled();
    evidence.value = 'https://example.test/receipt.jpg';
    evidence.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    form.requestSubmit();
    expect(updateStatus).toHaveBeenCalledOnceWith('trip-id', 'DELIVERED', evidence.value);
    fixture.componentRef.setInput('trip', trip('DELIVERED'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('form')).toBeNull();
  });
});
