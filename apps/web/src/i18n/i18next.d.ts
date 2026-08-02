import type { catalogs } from '@medica/contracts';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    returnNull: false;
    resources: {
      translation: (typeof catalogs)['ru'];
    };
  }
}
