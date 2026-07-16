import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UtilsService } from './utils.service';
import { AuthService } from './auth.service';
import { of, switchMap, take } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';

export const AuthGuard: CanActivateFn = (_, state) => {
  const router: Router = inject(Router);
  const utilsService = inject(UtilsService);
  const translocoService = inject(TranslocoService);

  return inject(AuthService)
    .isLoggedIn()
    .pipe(
      take(1),
      switchMap((authenticated) => {
        if (!authenticated) {
          const inviteMatch = state.url.match(/^\/join\/([^/?]+)/);
          const urlTree = router.createUrlTree(['/auth'], {
            queryParams: {
              redirectURL: state.url === '/auth' ? undefined : state.url,
              tripInvite: inviteMatch?.[1],
            },
          });
          utilsService.toast(
            'warn',
            translocoService.translate('collaboration.authentication_required'),
            translocoService.translate('collaboration.authentication_required_desc'),
          );
          return of(urlTree);
        }

        return of(true);
      }),
    );
};
