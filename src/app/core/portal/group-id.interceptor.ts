import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { PortalService } from './portal.service';

export const groupIdInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const portalService = inject(PortalService);
  const currentUrlTree = router.parseUrl(router.url);
  const groupIdFromUrl = currentUrlTree.queryParams['group_id'];
  const selectedGroupId = groupIdFromUrl ?? portalService.selectedGroupId();

  if (!selectedGroupId || req.params.has('group_id') || !req.url.includes('/it-admin/')) {
    return next(req);
  }

  return next(
    req.clone({
      params: req.params.set('group_id', String(selectedGroupId))
    })
  );
};
