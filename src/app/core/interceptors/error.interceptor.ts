import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastService } from '../../shared/ui/toast/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastService = inject(ToastService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 0) {
        toastService.error('No se pudo conectar con el servidor. Verifica tu conexión.');
      } else if (err.status >= 500) {
        toastService.error('Ocurrió un error en el servidor. Intenta nuevamente más tarde.');
      }
      return throwError(() => err);
    }),
  );
};
