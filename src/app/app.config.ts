import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEsPe from '@angular/common/locales/es-PE';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { csrfInterceptor } from './services/csrf.interceptor';
import { errorInterceptor } from './services/error.interceptor';

// Fechas y textos de Angular en español de Perú (ej. "10 dic 2026").
registerLocaleData(localeEsPe);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    { provide: LOCALE_ID, useValue: 'es-PE' },
    // withComponentInputBinding: los parámetros de ruta (ej. :pedidoId) llegan como input().
    provideRouter(routes, withComponentInputBinding()),
    // Orden: primero se agrega la cookie y el CSRF; luego se manejan los 401.
    provideHttpClient(withFetch(), withInterceptors([csrfInterceptor, errorInterceptor]))
  ]
};
