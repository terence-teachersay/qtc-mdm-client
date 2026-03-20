import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PortalService, UserRole } from '../core/portal/portal.service';

@Component({
  selector: 'app-portal',
  templateUrl: './portal.html',
  styleUrl: './portal.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PortalComponent {
  private readonly portalService = inject(PortalService);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);

  protected readonly roles = signal<UserRole[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  constructor() {
    this.loadRoles();
  }

  private loadRoles(): void {
    this.portalService.getRoles().subscribe({
      next: (roles) => {
        this.roles.set(roles);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message ?? 'Failed to load your roles.');
      }
    });
  }

  protected selectRole(role: UserRole): void {
    this.portalService.setSelectedRole(role);
    const lang = this.activatedRoute.snapshot.parent?.params['lang'] ?? 'en';
    const roleRouteMap: Record<string, string> = {
      'it-admin':   'it-admin/dashboard',
      'support':    'support/dashboard',
      'sys-admin':  'sys-admin/dashboard',
      'translator': 'translator/dashboard'
    };
    const rolePath = roleRouteMap[role.roleType];
    this.router.navigate(rolePath ? [`/${lang}/${rolePath}`] : [`/${lang}/portal`], {
      queryParams: { group_id: role.groupId }
    });
  }
}
