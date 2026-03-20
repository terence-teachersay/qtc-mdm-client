import { inject, Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);

  /** Reactive signal of the current :lang param — walks up to the root to find it. */
  readonly current = toSignal(
    this.router.events.pipe(
      map(() => this.extractLang())
    ),
    { initialValue: this.extractLang() }
  );

  private extractLang(): string {
    let route = this.activatedRoute.snapshot;
    while (route) {
      if (route.params['lang']) return route.params['lang'];
      route = route.firstChild!;
      if (!route) break;
    }
    return 'en';
  }
}
