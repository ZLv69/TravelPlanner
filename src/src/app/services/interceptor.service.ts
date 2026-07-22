import { HttpErrorResponse, HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, Observable, switchMap, take, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { UtilsService } from './utils.service';

const ERROR_CONFIG: Record<number, { title: string; detail: string }> = {
  400: {
    title: '请求有误',
    detail: '请求内容有误，请检查后重试',
  },
  403: { title: '无权操作', detail: '你没有执行此操作的权限' },
  409: { title: '内容冲突', detail: '当前内容与已有数据冲突' },
  413: { title: '内容过大', detail: '上传的内容超过大小限制' },
  422: {
    title: '提交内容有误',
    detail: '部分内容格式不正确，请检查后重试',
  },
  502: {
    title: '服务连接失败',
    detail: '请检查网络连接，并确认服务正在运行',
  },
  503: { title: '服务暂不可用', detail: '服务暂时无法访问，请稍后重试' },
};

const VALIDATION_FIELD_NAMES: Record<string, string> = {
  category_id: '地点分类',
  name: '名称',
  place: '地点',
  lat: '纬度',
  lng: '经度',
  price: '价格',
  duration: '停留时长',
};

function formatValidationErrors(details: unknown[]): string {
  return details
    .map((detail: any) => {
      const field = detail?.loc?.at(-1);
      const fieldName = VALIDATION_FIELD_NAMES[field] || field || '提交内容';
      if (detail?.type === 'missing') return `${fieldName}不能为空`;
      if (field === 'category_id') return '请选择有效的地点分类';
      return `${fieldName}格式不正确`;
    })
    .join('；');
}

export const Interceptor = (req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> => {
  const authService = inject(AuthService);
  const utilsService = inject(UtilsService);

  function showAndThrowError(title: string, details: string) {
    utilsService.toast('error', title, details);
    return throwError(() => details);
  }

  if (req.headers.has('no_auth')) {
    // Shared Trip must be anonymous
    return next(req);
  }

  if (!(req.body instanceof FormData) && !req.headers.has('Content-Type')) {
    req = req.clone({ setHeaders: { 'Content-Type': 'application/json' } });
  }

  if (authService.accessToken && !authService.isTokenExpired(authService.accessToken)) {
    if (req.url.startsWith(authService.apiBaseUrl)) {
      req = req.clone({
        setHeaders: { Authorization: `Bearer ${authService.accessToken}` },
      });
    }
  }

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 404 && req.headers.has('ignore_not_found')) return throwError(() => err); //ignore 404
      const errDetails = ERROR_CONFIG[err.status];
      if (errDetails) {
        console.error(err);
        let msg = err.message || errDetails.detail;
        if (Array.isArray(err.error?.detail)) {
          msg = formatValidationErrors(err.error.detail);
        } else if (err.error?.detail) {
          msg = err.error.detail;
        }
        return showAndThrowError(errDetails.title, msg);
      }

      if (err.status == 401 && authService.accessToken) {
        //  Handle 401 on Refresh (RT expired)
        if (req.url.endsWith('/refresh')) {
          authService.logout('Your session has expired', true);
          return throwError(() => 'Your session has expired');
        }

        // Unauthenticated, AT exists but is expired (authServices.accessToken truethy), we refresh it
        return authService.refreshAccessToken().pipe(
          take(1),
          switchMap((tokens) => {
            const refreshedReq = req.clone({
              setHeaders: {
                Authorization: `Bearer ${tokens.access_token}`,
              },
            });
            return next(refreshedReq);
          }),
        );
      } else if (err.status == 401 && !req.url.endsWith('/refresh')) {
        //  If any API route 401 -> redirect to login. We skip /refresh/ to prevent toast on login errors.
        authService.logout(`${err.error?.detail || err.message || 'You must be authenticated'}`, true);
        return throwError(() => err);
      }

      console.error(err);
      return showAndThrowError(
        'Request Error',
        `${err.error?.detail || err.message || 'Unknown error, check console for details'}`,
      );
    }),
  );
};
