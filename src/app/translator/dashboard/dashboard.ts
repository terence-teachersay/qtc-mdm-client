import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PortalService } from '../../core/portal/portal.service';

@Component({
  selector: 'app-translator-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TranslatorDashboardComponent {
  protected readonly selectedRole = inject(PortalService).selectedRole;
}
