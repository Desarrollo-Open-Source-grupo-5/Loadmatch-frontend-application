import {HttpClient} from '@angular/common/http';
import {map, Observable} from 'rxjs';
import {BaseApiEndpoint} from '../../shared/infrastructure/base-api-endpoint';
import {environment} from '../../../environments/environment';
import {Document} from '../domain/model/document.entity';
import {DocumentResource, DocumentsResponse, UploadDocumentPayload} from './documents-response';
import {DocumentAssembler} from './document-assembler';

/**
 * Endpoint client for the carrier documents (`/documents`) of the Document Validation context.
 */
export class DocumentsApiEndpoint extends BaseApiEndpoint<Document, DocumentResource, DocumentsResponse, DocumentAssembler> {

  /**
   * Creates an instance of DocumentsApiEndpoint
   * @param http - The HttpClient to be used for making API requests
   */
  constructor(http: HttpClient) {
    super(http, `${environment.platformApiBaseUrl}${environment.platformProviderDocumentsEndpointPath}`,
      new DocumentAssembler());
  }

  /**
   * Fetches the documents of a carrier, including the ones replaced by newer uploads.
   * @param carrierId - Carrier identifier.
   * @returns Stream with the carrier's documents.
   */
  getByCarrierId(carrierId: string): Observable<Document[]> {
    return this.getAll({carrierId});
  }

  upload(payload: UploadDocumentPayload): Observable<Document> {
    return this.http.post<DocumentResource>(this.endpointUrl, payload).pipe(
      map(resource => this.assembler.toEntityFromResource(resource))
    );
  }

  getDocumentFileUrl(documentId: string): string {
    return `${this.endpointUrl}/${encodeURIComponent(documentId)}/file`;
  }
}
