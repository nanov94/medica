export const SUPPORTED_LOCALES = ['ru', 'en'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'ru';
export const SAFE_GENERIC_MESSAGE_RU = 'Не удалось отобразить сообщение.';

const russianCatalog = {
  'app.title': 'Medica',
  'app.ready': 'Приложение Telegram Mini App готово.',
  'app.description': 'Личный медицинский помощник в Telegram.',
  'language.label': 'Язык',
  'language.ru': 'Русский',
  'language.en': 'English',
  'bot.webhookAccepted': 'Запрос принят.',
  'bot.invalidWebhook': 'Некорректный запрос.'
} as const;

export type MessageKey = keyof typeof russianCatalog;
export type MessageCatalog = Record<MessageKey, string>;

const englishCatalog = {
  'app.title': 'Medica',
  'app.ready': 'Telegram Mini App is ready.',
  'app.description': 'Your personal medical assistant in Telegram.',
  'language.label': 'Language',
  'language.ru': 'Русский',
  'language.en': 'English',
  'bot.webhookAccepted': 'Request accepted.',
  'bot.invalidWebhook': 'Invalid request.'
} as const satisfies MessageCatalog;

export const catalogs = {
  ru: russianCatalog,
  en: englishCatalog
} as const satisfies Record<Locale, MessageCatalog>;

export function normalizeLocale(value: unknown): Locale | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const language = value.trim().toLowerCase().split(/[-_]/, 1)[0];
  return SUPPORTED_LOCALES.find((locale) => locale === language);
}

export function resolveLocale(
  savedLocale: unknown,
  telegramLocale: unknown
): Locale {
  return (
    normalizeLocale(savedLocale) ??
    normalizeLocale(telegramLocale) ??
    DEFAULT_LOCALE
  );
}

type CatalogOverrides = Partial<
  Record<Locale, Partial<Record<MessageKey, string | undefined>>>
>;

export type TranslatorOptions = {
  catalogs?: CatalogOverrides;
  onMissingKey?: (key: MessageKey) => void;
};

function readMessage(
  locale: Locale,
  key: MessageKey,
  overrides: CatalogOverrides | undefined
): string | undefined {
  const localeOverrides = overrides?.[locale];
  if (
    localeOverrides &&
    Object.prototype.hasOwnProperty.call(localeOverrides, key)
  ) {
    return localeOverrides[key];
  }

  return catalogs[locale][key];
}

export function createTranslator(
  requestedLocale: unknown,
  options: TranslatorOptions = {}
): (key: MessageKey) => string {
  const locale = normalizeLocale(requestedLocale) ?? DEFAULT_LOCALE;

  return (key) => {
    const selectedMessage = readMessage(locale, key, options.catalogs);
    if (selectedMessage !== undefined) {
      return selectedMessage;
    }

    options.onMissingKey?.(key);
    return (
      readMessage(DEFAULT_LOCALE, key, options.catalogs) ??
      SAFE_GENERIC_MESSAGE_RU
    );
  };
}

export function translateMessage(
  requestedLocale: unknown,
  key: MessageKey,
  options?: TranslatorOptions
): string {
  return createTranslator(requestedLocale, options)(key);
}

export function toIntlLocale(locale: Locale): string {
  return locale === 'en' ? 'en-US' : 'ru-RU';
}

export function formatDate(
  value: Date | number,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = {}
): string {
  return new Intl.DateTimeFormat(toIntlLocale(locale), options).format(value);
}

export function formatTime(
  value: Date | number,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = {}
): string {
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    hour: 'numeric',
    minute: 'numeric',
    ...options
  }).format(value);
}

export function formatNumber(
  value: number,
  locale: Locale,
  options: Intl.NumberFormatOptions = {}
): string {
  return new Intl.NumberFormat(toIntlLocale(locale), options).format(value);
}

export function formatUnit(
  value: number,
  locale: Locale,
  unit: string,
  options: Omit<Intl.NumberFormatOptions, 'style' | 'unit'> = {}
): string {
  try {
    return new Intl.NumberFormat(toIntlLocale(locale), {
      ...options,
      style: 'unit',
      unit
    }).format(value);
  } catch (error) {
    if (!(error instanceof RangeError)) {
      throw error;
    }

    return `${formatNumber(value, locale, options)} ${unit}`;
  }
}

export function formatPlural(
  value: number,
  locale: Locale,
  options: Intl.PluralRulesOptions = {}
): Intl.LDMLPluralRule {
  return new Intl.PluralRules(toIntlLocale(locale), options).select(value);
}

export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

export function formatPluralMessage(
  value: number,
  locale: Locale,
  forms: PluralForms,
  options: Intl.PluralRulesOptions = {}
): string {
  const category = formatPlural(value, locale, options);
  const template = forms[category] ?? forms.other;
  return template.replaceAll('{count}', formatNumber(value, locale));
}
