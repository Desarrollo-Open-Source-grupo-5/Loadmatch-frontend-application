import {BaseResource, BaseResponse} from '../../shared/infrastructure/base-response';
import {ValidationStatus} from '../domain/model/validation-status';

/**
 * Document resource exchanged with the `/documents` endpoint (flat JSON, camelCase).
 */
export interface DocumentResource extends BaseResource {
  id: string;
  carrierId: string;
  documentTypeId: string;
  fileName: string;
  validationStatus: ValidationStatus;
  rejectionReasonCode: string | null;
  rejectionReasonDescription: string | null;
  issueDate: string | null;
  expirationDate: string | null;
  uploadedAt: string;
  validatedAt: string | null;
}

/** Request accepted by the platform's document upload endpoint. */
export interface UploadDocumentPayload {
  carrierId: string;
  documentTypeId: string;
  documentNumber: string;
  licensePlate: string | null;
  expirationDate: string | null;
  fileName: string;
  contentType: string;
  fileBase64: string;
}

/**
 * Envelope returned by the API for a collection of documents.
 */
export interface DocumentsResponse extends BaseResponse {
  documents: DocumentResource[];
}
