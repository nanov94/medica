import {
  normalizeLocale,
  resolveLocale,
  type Locale
} from '@medica/contracts';

export const LOCALE_STORAGE_KEY = 'medica.locale';

export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

type DocumentLike = {
  documentElement: Pick<HTMLElement, 'lang'>;
};

export function getLocalStorage(): StorageLike | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export function loadSavedLocale(
  storage: StorageLike | undefined
): Locale | undefined {
  if (!storage) {
    return undefined;
  }

  try {
    return normalizeLocale(storage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return undefined;
  }
}

export function persistLocale(
  storage: StorageLike | undefined,
  locale: Locale
): boolean {
  if (!storage) {
    return false;
  }

  try {
    storage.setItem(LOCALE_STORAGE_KEY, locale);
    return true;
  } catch {
    return false;
  }
}

export function resolveInitialLocale(
  storage: StorageLike | undefined,
  telegramLanguageCode: unknown
): Locale {
  return resolveLocale(loadSavedLocale(storage), telegramLanguageCode);
}

export function synchronizeDocumentLanguage(
  documentLike: DocumentLike,
  locale: Locale
): void {
  documentLike.documentElement.lang = locale;
}
