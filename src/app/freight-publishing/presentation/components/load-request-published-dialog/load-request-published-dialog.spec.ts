import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {MAT_DIALOG_DATA} from '@angular/material/dialog';
import { LoadRequestPublishedDialog } from './load-request-published-dialog';

describe('LoadRequestPublishedDialog', () => {
  let component: LoadRequestPublishedDialog;
  let fixture: ComponentFixture<LoadRequestPublishedDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadRequestPublishedDialog],
      providers: [
        provideTranslateService(),
        {provide: MAT_DIALOG_DATA, useValue: {loadRequest: {
          code: 'LR-001', route: {origin: {district: 'Callao'}, destination: {district: 'Ica'}},
          pickupAt: new Date(2026, 10, 30), offeredRate: {amount: 150, currency: 'PEN'}, status: 'PUBLISHED'
        }}}
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadRequestPublishedDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
