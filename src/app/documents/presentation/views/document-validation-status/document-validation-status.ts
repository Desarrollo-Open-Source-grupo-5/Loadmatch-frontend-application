import {Component, computed, DestroyRef, effect, inject, signal, untracked} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatButton} from '@angular/material/button';
import {MatCard, MatCardContent} from '@angular/material/card';
import {MatIcon} from '@angular/material/icon';
import {MatProgressBar} from '@angular/material/progress-bar';
import {TranslatePipe} from '@ngx-translate/core';
import {EMPTY, finalize, Observable, switchMap} from 'rxjs';
import {ActiveProfileStore} from '../../../../shared/application/active-profile.store';
import {ProfileRequired} from '../../../../shared/presentation/components/profile-required/profile-required';
import {CatalogLabelPipe} from '../../../../shared/presentation/pipes/catalog-label.pipe';
import {LocalizedDatePipe} from '../../../../shared/presentation/pipes/localized-date.pipe';
import {DocumentsStore} from '../../../application/documents.store';
import {Document} from '../../../domain/model/document.entity';
import {DocumentType} from '../../../domain/model/document-type.entity';
import {ValidationStatusChip} from '../../components/validation-status-chip/validation-status-chip';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const DOCUMENT_CONTENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

/**
 * "Documents": validation status of each mandatory document of the active carrier, with expiration and upload dates,
 * the rejection reason and what to do next, a warning for an approved document that expires in 15 days or fewer and
 * how many are approved.
 */
@Component({
  imports: [
    MatButton,
    MatCard,
    MatCardContent,
    MatIcon,
    MatProgressBar,
    ReactiveFormsModule,
    TranslatePipe,
    CatalogLabelPipe,
    LocalizedDatePipe,
    ValidationStatusChip,
    ProfileRequired
  ],
  selector: 'app-document-validation-status',
  styleUrl: './document-validation-status.css',
  templateUrl: './document-validation-status.html',
})
export class DocumentValidationStatus {
  private readonly activeProfileStore = inject(ActiveProfileStore);
  private readonly destroyRef = inject(DestroyRef);
  private readonly formBuilder = inject(FormBuilder).nonNullable;
  private selectedFile: File | null = null;

  protected readonly uploadType = signal<DocumentType | null>(null);
  protected readonly uploading = signal(false);
  protected readonly uploadError = signal<string | null>(null);
  protected readonly fileError = signal<string | null>(null);
  protected readonly uploadMessage = signal<string | null>(null);
  protected readonly downloadingId = signal<string | null>(null);
  protected readonly downloadFailed = signal(false);
  protected readonly acceptsFiles = DOCUMENT_CONTENT_TYPES.join(',');
  protected readonly requiresPlate = computed(() => {
    const code = this.uploadType()?.code;
    return code === 'SOAT' || code === 'VEHICLE_REGISTRATION';
  });

  protected readonly uploadForm = this.formBuilder.group({
    documentNumber: ['', [Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)]],
    expirationDate: [''],
    licensePlate: ['']
  });

  /**
   * Document Validation store.
   */
  protected readonly store = inject(DocumentsStore);

  /**
   * True when a carrier profile is active.
   */
  protected readonly isCarrier = this.activeProfileStore.isCarrier;

  /**
   * Date the view was opened, passed to the date-dependent domain methods.
   */
  protected readonly today = new Date();

  /**
   * Number of mandatory documents shown as approved (an approved document past its expiration date counts as
   * expired).
   */
  protected readonly approvedCount = computed(() =>
    this.store.requiredDocuments().filter(item => item.displayStatus(this.today) === 'APPROVED').length
  );

  /**
   * Creates the view and loads the documents of the active carrier every time it changes.
   */
  constructor() {
    effect(() => {
      const carrierId = this.activeProfileStore.carrierId();
      untracked(() => {
        this.closeUpload();
        this.uploadMessage.set(null);
        this.downloadFailed.set(false);
        if (carrierId) {
          this.store.loadCarrierDocuments(carrierId);
        } else {
          this.store.clear();
        }
      });
    });
  }

  protected openUpload(type: DocumentType): void {
    if (this.uploading()) {
      return;
    }
    this.closeUpload();
    this.uploadMessage.set(null);
    this.uploadType.set(type);
    const {expirationDate, licensePlate} = this.uploadForm.controls;
    expirationDate.setValidators(type.requiresExpiration ? [Validators.required] : []);
    licensePlate.setValidators(this.requiresPlate()
      ? [Validators.required, Validators.pattern(/^[A-Za-z0-9]{3}-?[0-9]{3}$/)] : []);
    expirationDate.updateValueAndValidity();
    licensePlate.updateValueAndValidity();
  }

  protected closeUpload(): void {
    this.uploadType.set(null);
    this.uploadForm.reset();
    this.selectedFile = null;
    this.fileError.set(null);
    this.uploadError.set(null);
  }

  protected selectFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedFile = null;
    this.fileError.set(null);
    this.uploadError.set(null);
    if (!file) {
      return;
    }
    if (!DOCUMENT_CONTENT_TYPES.includes(file.type)) {
      this.fileError.set('document-validation.upload.invalid-type');
    } else if (file.size > MAX_UPLOAD_BYTES) {
      this.fileError.set('document-validation.upload.file-too-large');
    } else if (file.size === 0) {
      this.fileError.set('document-validation.upload.empty-file');
    } else {
      this.selectedFile = file;
      return;
    }
    input.value = '';
  }

  protected submitUpload(): void {
    const type = this.uploadType();
    const carrierId = this.activeProfileStore.carrierId();
    if (!type || !carrierId || this.uploading()) {
      return;
    }
    this.uploadForm.markAllAsTouched();
    const file = this.selectedFile;
    if (!file && !this.fileError()) {
      this.fileError.set('document-validation.upload.file-required');
    }
    if (!file || this.uploadForm.invalid) {
      return;
    }

    const {documentNumber, expirationDate, licensePlate} = this.uploadForm.getRawValue();
    const isCurrent = () => this.activeProfileStore.carrierId() === carrierId && this.uploadType() === type;
    this.uploading.set(true);
    this.uploadError.set(null);
    this.readFile(file).pipe(
      switchMap(fileBase64 => isCurrent() ? this.store.uploadDocument({
        carrierId, documentTypeId: type.id, documentNumber: documentNumber.trim(),
        expirationDate: type.requiresExpiration ? expirationDate : null,
        licensePlate: this.requiresPlate() ? licensePlate.trim() : null,
        fileName: file.name, contentType: file.type, fileBase64
      }) : EMPTY),
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.uploading.set(false))
    ).subscribe({
      next: () => {
        if (isCurrent()) {
          this.closeUpload();
          this.uploadMessage.set('document-validation.upload.saved');
        }
      },
      error: () => {
        if (isCurrent()) {
          this.uploadError.set('document-validation.upload.failed');
        }
      }
    });
  }

  protected downloadDocument(item: Document): void {
    if (this.downloadingId()) {
      return;
    }
    const carrierId = this.activeProfileStore.carrierId();
    this.downloadingId.set(item.id);
    this.downloadFailed.set(false);
    this.store.downloadDocument(item.id).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.downloadingId.set(null))
    ).subscribe({
      next: file => {
        if (this.activeProfileStore.carrierId() !== carrierId) {
          return;
        }
        const url = URL.createObjectURL(file);
        const link = document.createElement('a');
        link.href = url;
        link.download = item.fileName;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 0);
      },
      error: () => {
        if (this.activeProfileStore.carrierId() === carrierId) {
          this.downloadFailed.set(true);
        }
      }
    });
  }

  private readFile(file: File): Observable<string> {
    return new Observable(subscriber => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        subscriber.next(dataUrl.slice(dataUrl.indexOf(',') + 1));
        subscriber.complete();
      };
      reader.onerror = () => subscriber.error(reader.error);
      reader.readAsDataURL(file);
      return () => {
        if (reader.readyState === FileReader.LOADING) {
          reader.abort();
        }
      };
    });
  }
}
