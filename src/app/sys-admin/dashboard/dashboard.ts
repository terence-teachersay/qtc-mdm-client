import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PortalService } from '../../core/portal/portal.service';

@Component({
  selector: 'app-sys-admin-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SysAdminDashboardComponent {
  protected readonly selectedRole = inject(PortalService).selectedRole;
}
