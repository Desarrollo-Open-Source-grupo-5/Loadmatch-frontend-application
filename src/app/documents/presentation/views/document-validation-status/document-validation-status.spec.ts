import {signal} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {ActiveProfileStore} from '../../../../shared/application/active-profile.store';
import {DocumentsStore} from '../../../application/documents.store';
import {DocumentType} from '../../../domain/model/document-type.entity';
import {RequiredDocument} from '../../../domain/model/required-document';
import {DocumentValidationStatus} from './document-validation-status';

describe('DocumentValidationStatus', () => {
  let fixture: ComponentFixture<DocumentValidationStatus>;
  let view: HTMLElement;
  let uploadDocument: jasmine.Spy;

  beforeEach(async () => {
    uploadDocument = jasmine.createSpy('uploadDocument');
    const soat = new DocumentType({
      id: 'soat', code: 'SOAT', name: 'SOAT', mandatory: true, requiresExpiration: true
    });
    await TestBed.configureTestingModule({
      imports: [DocumentValidationStatus],
      providers: [
        provideTranslateService(),
        {provide: ActiveProfileStore, useValue: {carrierId: signal('carrier-1'), isCarrier: signal(true)}},
        {provide: DocumentsStore, useValue: {
          requiredDocuments: signal([new RequiredDocument({documentType: soat, document: null})]),
          loading: signal(false),
          error: signal(null),
          loadCarrierDocuments: jasmine.createSpy('loadCarrierDocuments'),
          uploadDocument
        }}
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentValidationStatus);
    view = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('requires the plate and expiration date for SOAT', () => {
    view.querySelector<HTMLButtonElement>('.document-validation__card button')!.click();
    fixture.detectChanges();

    expect(view.querySelector('[formControlName=licensePlate]')).not.toBeNull();
    expect(view.querySelector('[formControlName=expirationDate]')).not.toBeNull();
    view.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    fixture.detectChanges();

    expect(view.textContent).toContain('document-validation.upload.plate-invalid');
    expect(view.textContent).toContain('document-validation.upload.date-required');
    expect(uploadDocument).not.toHaveBeenCalled();
  });

  it('blocks files with unsupported MIME types before upload', () => {
    view.querySelector<HTMLButtonElement>('.document-validation__card button')!.click();
    fixture.detectChanges();

    const input = view.querySelector<HTMLInputElement>('input[type=file]')!;
    const transfer = new DataTransfer();
    transfer.items.add(new File(['text'], 'invalid.txt', {type: 'text/plain'}));
    input.files = transfer.files;
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(view.textContent).toContain('document-validation.upload.invalid-type');
    expect(uploadDocument).not.toHaveBeenCalled();
  });
});
