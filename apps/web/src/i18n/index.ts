import {
  catalogs,
  DEFAULT_LOCALE,
  normalizeLocale,
  SAFE_GENERIC_MESSAGE_RU,
  type Locale,
  type MessageKey
} from '@medica/contracts';
import {
  createInstance,
  type i18n,
  type InitOptions,
  type Resource
} from 'i18next';

const resources: Resource = {
  ru: { translation: catalogs.ru },
  en: { translation: catalogs.en }
};

const options: InitOptions = {
  resources,
  fallbackLng: DEFAULT_LOCALE,
  supportedLngs: ['ru', 'en'],
  nonExplicitSupportedLngs: true,
  keySeparator: false,
  interpolation: { escapeValue: false },
  returnNull: false,
  saveMissing: true,
  missingKeyHandler: (_languages, _namespace, key) => {
    reportMissingLocalizationKey(key);
  },
  parseMissingKeyHandler: () => SAFE_GENERIC_MESSAGE_RU
};

export function reportMissingLocalizationKey(key: string): void {
  console.warn('Missing localization key:', key);
}

export function translateAppMessage(
  instance: i18n,
  key: MessageKey,
  onMissingKey: (key: MessageKey) => void = reportMissingLocalizationKey
): string {
  const locale =
    normalizeLocale(instance.resolvedLanguage ?? instance.language) ??
    DEFAULT_LOCALE;

  if (!instance.exists(key, { lng: locale, fallbackLng: false })) {
    onMissingKey(key);
  }

  return instance.t(key);
}

export async function createAppI18n(
  locale: Locale,
  instance: i18n = createInstance()
): Promise<i18n> {
  await instance.init({ ...options, lng: locale });
  return instance;
}

export function translateMetadata(instance: i18n): {
  title: string;
  description: string;
} {
  return {
    title: translateAppMessage(instance, 'app.title'),
    description: translateAppMessage(instance, 'app.description')
  };
}
