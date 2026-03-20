import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PortalService } from '../../core/portal/portal.service';

@Component({
  selector: 'app-it-admin-dashboard',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ItAdminDashboardComponent {
  protected readonly selectedRole = inject(PortalService).selectedRole;
  protected readonly sidebarOpen = signal(false);
  protected readonly devicesExpanded = signal(true);
  protected readonly iosExpanded = signal(true);

  protected toggleSidebar(): void {
    this.sidebarOpen.update(isOpen => !isOpen);
  }

  protected closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  protected toggleDevices(): void {
    this.devicesExpanded.update(isExpanded => !isExpanded);
  }

  protected toggleIos(): void {
    this.iosExpanded.update(isExpanded => !isExpanded);
  }

  protected onNavigate(): void {
    this.closeSidebar();
  }
}
