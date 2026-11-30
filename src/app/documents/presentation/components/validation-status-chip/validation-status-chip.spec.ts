import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import { ValidationStatusChip } from './validation-status-chip';

describe('ValidationStatusChip', () => {
  let component: ValidationStatusChip;
  let fixture: ComponentFixture<ValidationStatusChip>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ValidationStatusChip],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(ValidationStatusChip);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('status', 'PENDING');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
