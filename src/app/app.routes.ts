import { Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: ':lang',
    children: [
      {
        // All authenticated pages share the header layout
        path: '',
        canActivate: [authGuard],
        loadComponent: () => import('./layouts/main-layout').then(m => m.MainLayoutComponent),
        children: [
          {
            path: 'portal',
            loadComponent: () => import('./portal/portal').then(m => m.PortalComponent)
          },
          {
            path: 'it-admin',
            children: [
              {
                path: 'dashboard',
                loadComponent: () => import('./it-admin/dashboard/dashboard').then(m => m.ItAdminDashboardComponent),
                children: [
                  {
                    path: '',
                    pathMatch: 'full',
                    redirectTo: 'accounts'
                  },
                  {
                    path: 'accounts',
                    loadComponent: () => import('./it-admin/user-account-administration/user-account-administration').then(m => m.UserAccountAdministrationComponent)
                  },
                  {
                    path: 'devices/ios/apns',
                    loadComponent: () => import('./it-admin/devices/ios/apns-section/apns-section.component').then(m => m.ApnsSectionComponent)
                  },
                  {
                    path: 'devices/ios/devices',
                    loadComponent: () => import('./it-admin/devices/ios/devices-section/devices-section.component').then(m => m.DevicesSectionComponent)
                  },
                  {
                    path: 'devices/chrome',
                    loadComponent: () => import('./it-admin/devices/chrome-devices/chrome-devices').then(m => m.ChromeDevicesComponent)
                  },
                  {
                    path: 'devices/ifp',
                    loadComponent: () => import('./it-admin/devices/ifp-devices/ifp-devices').then(m => m.IfpDevicesComponent)
                  }
                ]
              }
            ]
          },
          {
            path: 'support',
            children: [{
              path: 'dashboard',
              loadComponent: () => import('./support/dashboard/dashboard').then(m => m.SupportDashboardComponent)
            }]
          },
          {
            path: 'sys-admin',
            children: [{
              path: 'dashboard',
              loadComponent: () => import('./sys-admin/dashboard/dashboard').then(m => m.SysAdminDashboardComponent)
            }]
          },
          {
            path: 'translator',
            children: [{
              path: 'dashboard',
              loadComponent: () => import('./translator/dashboard/dashboard').then(m => m.TranslatorDashboardComponent)
            }]
          }
        ]
      }
    ]
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login'
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
