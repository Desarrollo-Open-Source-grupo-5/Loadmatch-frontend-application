import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import { LoadRequestStatusChip } from './load-request-status-chip';

describe('LoadRequestStatusChip', () => {
  let component: LoadRequestStatusChip;
  let fixture: ComponentFixture<LoadRequestStatusChip>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadRequestStatusChip],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadRequestStatusChip);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('status', 'PUBLISHED');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
