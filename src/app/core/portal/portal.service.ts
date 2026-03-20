import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UserRole {
  roleType: string;
  groupType: string;
  groupId: number;
  groupName: string;
  label: string;
}

@Injectable({ providedIn: 'root' })
export class PortalService {
  private readonly http = inject(HttpClient);
  private readonly _selectedRole = signal<UserRole | null>(null);

  readonly selectedRole = this._selectedRole.asReadonly();
  readonly selectedGroupId = computed(() => this._selectedRole()?.groupId ?? null);

  getRoles(): Observable<UserRole[]> {
    return this.http.get<UserRole[]>(`${environment.apiUrl}/login-portal`);
  }

  setSelectedRole(role: UserRole): void {
    this._selectedRole.set(role);
  }

  clearSelectedRole(): void {
    this._selectedRole.set(null);
  }
}
