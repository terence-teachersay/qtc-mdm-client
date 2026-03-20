import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

export interface DeviceEnrollmentResponse {
  enrollmentToken: string;
  enrollmentUrl: string;
  expiresAt: string;
}

@Injectable({ providedIn: 'root' })
export class DeviceEnrollmentService {
  private readonly http = inject(HttpClient);
  private readonly serviceUrl = `${environment.apiUrl}/it-admin/ios/enrollment/device-enrollment/-1`;

  getDeviceEnrollment(): Observable<DeviceEnrollmentResponse> {
    return this.http.get<DeviceEnrollmentResponse>(this.serviceUrl);
  }
}
