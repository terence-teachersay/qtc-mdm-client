import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { PortalService } from '../portal/portal.service';

export interface AuthResponse {
  accessToken: string;
  authentication: {
    strategy: string;
    payload: {
      iat: number;
      exp: number;
      sub: string;
      jti: string;
    };
  };
  user: {
    id: string;
    email: string;
    role: string;
    active: boolean;
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly portalService = inject(PortalService);
  private readonly authUrl = `${environment.apiUrl}/authentication`;
  private readonly _currentUser = signal<AuthResponse['user'] | null>(null);
  readonly currentUser = this._currentUser.asReadonly();
  private readonly tokenKey = 'mdm_token';
  private readonly userKey = 'mdm_user';

  constructor() {
    const token = localStorage.getItem(this.tokenKey);
    const user = localStorage.getItem(this.userKey);
    if (token) {
      // Optionally, validate token expiration here
    }
    if (user) {
      try {
        this._currentUser.set(JSON.parse(user));
      } catch {}
    }
  }

  login(email: string, password: string): Observable<AuthResponse> {
    const body = new HttpParams()
      .set('strategy', 'local')
      .set('email', email)
      .set('password', password);

    return this.http
      .post<AuthResponse>(this.authUrl, body.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      })
      .pipe(
        tap(response => {
          localStorage.setItem(this.tokenKey, response.accessToken);
          localStorage.setItem(this.userKey, JSON.stringify(response.user));
          this._currentUser.set(response.user);
        })
      );
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  // Fetch user info from server (for cookie-based auth)
  fetchCurrentUser(): Observable<AuthResponse['user']> {
    return this.http.get<AuthResponse['user']>(`${this.authUrl}/me`).pipe(
      tap(user => {
        localStorage.setItem(this.userKey, JSON.stringify(user));
        this._currentUser.set(user);
      })
    );
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    return !!token;
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.portalService.clearSelectedRole();
    this._currentUser.set(null);
    window.location.href = '/login';
  }
}
