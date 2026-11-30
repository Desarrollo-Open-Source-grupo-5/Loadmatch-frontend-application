import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import { CancelLoadRequestDialog } from './cancel-load-request-dialog';

describe('CancelLoadRequestDialog', () => {
  let component: CancelLoadRequestDialog;
  let fixture: ComponentFixture<CancelLoadRequestDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CancelLoadRequestDialog],
      providers: [
        provideTranslateService(),
        {provide: MAT_DIALOG_DATA, useValue: {loadRequest: {
          code: 'LR-001', route: {origin: {district: 'Callao'}, destination: {district: 'Ica'}},
          pickupAt: new Date(2026, 10, 30), offeredRate: {amount: 150, currency: 'PEN'}, status: 'PUBLISHED'
        }}},
        {provide: MatDialogRef, useValue: jasmine.createSpyObj('MatDialogRef', ['close'])}
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CancelLoadRequestDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
