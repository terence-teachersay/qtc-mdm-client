import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../../environments/environment';

export interface CertSummary {
  id: number;
  cert_name: string;
  topic: string | null;
  issued_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  fingerprint_sha256: string | null;
  credential_version: number | null;
  source_request_id: number | null;
  is_valid: boolean;
  days_until_expiry: number | null;
}

interface FeathersFindResult<T> {
  total: number;
  limit: number;
  skip: number;
  data: T[];
}

type CertFindResponse = FeathersFindResult<CertSummary> | CertSummary[];

@Injectable({ providedIn: 'root' })
export class ApnsCertService {
  private readonly http = inject(HttpClient);
  private readonly serviceUrl = `${environment.apiUrl}/it-admin/ios/apns-cert`;
  private readonly csrUrl = `${environment.apiUrl}/it-admin/ios/apns-csr/-1`;

  find(query?: Record<string, string | number | boolean>): Observable<CertSummary[]> {
    let params = new HttpParams();

    if (query) {
      for (const [key, value] of Object.entries(query)) {
        params = params.set(key, String(value));
      }
    }

    return this.http.get<CertFindResponse>(this.serviceUrl, { params }).pipe(
      map(response => {
        if (Array.isArray(response)) {
          return response;
        }

        return response.data ?? [];
      })
    );
  }

  getCsrFile(): Observable<HttpResponse<Blob>> {
    return this.http.get(this.csrUrl, {
      observe: 'response',
      responseType: 'blob'
    });
  }

  uploadCert(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    // Add other fields if needed by API
    return this.http.post(this.serviceUrl, formData);
  }
}