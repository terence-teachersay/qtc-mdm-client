import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

interface DeviceInformationCommandPayload {
  udids: string[];
}

@Injectable({ providedIn: 'root' })
export class IosDeviceCommandsService {
  private readonly http = inject(HttpClient);
  private readonly deviceInformationUrl = `${environment.apiUrl}/it-admin/ios/commands/device-information`;

  sendDeviceInformation(udids: string[]): Observable<unknown> {
    return this.http.post(this.deviceInformationUrl, { udids } satisfies DeviceInformationCommandPayload);
  }
}
