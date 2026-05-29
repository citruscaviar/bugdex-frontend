import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

/**
 * Global HTTP error interceptor.
 * Logs errors and normalizes the error object for downstream consumers.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred';

      if (error.status === 0) {
        message = 'Cannot reach the BugDex API. Is the backend running?';
      } else if (error.error?.detail) {
        message = error.error.detail;
      } else if (error.status === 404) {
        message = 'Resource not found';
      } else if (error.status >= 500) {
        message = 'Server error — please try again later';
      }

      console.error(`[BugDex HTTP ${error.status}]`, message, error);

      return throwError(() => ({ status: error.status, message }));
    })
  );
};

