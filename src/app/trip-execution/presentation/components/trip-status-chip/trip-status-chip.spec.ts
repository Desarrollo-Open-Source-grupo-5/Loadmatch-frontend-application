import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import { TripStatusChip } from './trip-status-chip';

describe('TripStatusChip', () => {
  let component: TripStatusChip;
  let fixture: ComponentFixture<TripStatusChip>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripStatusChip],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(TripStatusChip);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('status', 'ASSIGNED');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
