import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../../environments/environment';

export interface IosDeviceApiRecord {
  id?: number | string | null;
  udid?: string | null;
  model?: string | null;
  osVersion?: string | null;
  status?: string | null;
  lastSeen?: string | null;
  owner?: string | null;
  [key: string]: unknown;
}

interface FeathersFindResult<T> {
  total: number;
  limit: number;
  skip: number;
  data: T[];
}

type DeviceFindResponse = FeathersFindResult<IosDeviceApiRecord> | IosDeviceApiRecord[];

@Injectable({ providedIn: 'root' })
export class IosDevicesService {
  private readonly http = inject(HttpClient);
  private readonly serviceUrl = `${environment.apiUrl}/it-admin/ios/devices-status/-1`;

  find(): Observable<IosDeviceApiRecord[]> {
    return this.http.get<DeviceFindResponse>(this.serviceUrl).pipe(
      map(response => Array.isArray(response) ? response : (response.data ?? []))
    );
  }
}
