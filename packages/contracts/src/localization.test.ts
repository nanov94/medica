import assert from 'node:assert/strict';
import test from 'node:test';
import {
  catalogs,
  createTranslator,
  formatDate,
  formatNumber,
  formatPlural,
  formatPluralMessage,
  formatTime,
  formatUnit,
  normalizeLocale,
  resolveLocale,
  SAFE_GENERIC_MESSAGE_RU
} from './localization.js';

test('EN and RU catalogs have identical keys', () => {
  assert.deepEqual(
    Object.keys(catalogs.en).sort(),
    Object.keys(catalogs.ru).sort()
  );
});

test('normalizes supported regional locales and rejects unsupported locales', () => {
  assert.equal(normalizeLocale('en-US'), 'en');
  assert.equal(normalizeLocale('ru_RU'), 'ru');
  assert.equal(normalizeLocale('de'), undefined);
  assert.equal(normalizeLocale(undefined), undefined);
});

test('resolves saved locale before Telegram and defaults to Russian', () => {
  assert.equal(resolveLocale('en', 'ru'), 'en');
  assert.equal(resolveLocale('corrupt', 'en-US'), 'en');
  assert.equal(resolveLocale(null, 'de-DE'), 'ru');
});

test('falls back to Russian and reports only the missing key', () => {
  const reported: string[] = [];
  const translate = createTranslator('en', {
    catalogs: { en: { 'app.ready': undefined } },
    onMissingKey: (key) => reported.push(key)
  });

  assert.equal(translate('app.ready'), catalogs.ru['app.ready']);
  assert.deepEqual(reported, ['app.ready']);
});

test('returns a safe Russian message when the key is absent everywhere', () => {
  const translate = createTranslator('en', {
    catalogs: {
      en: { 'app.ready': undefined },
      ru: { 'app.ready': undefined }
    }
  });

  assert.equal(translate('app.ready'), SAFE_GENERIC_MESSAGE_RU);
});

test('formats dates, times, numbers, units, and plurals through Intl', () => {
  const date = new Date('2026-08-02T14:30:00.000Z');

  assert.equal(
    formatDate(date, 'en', { timeZone: 'UTC' }),
    new Intl.DateTimeFormat('en', { timeZone: 'UTC' }).format(date)
  );
  assert.equal(
    formatTime(date, 'ru', { timeZone: 'UTC' }),
    new Intl.DateTimeFormat('ru', {
      hour: 'numeric',
      minute: 'numeric',
      timeZone: 'UTC'
    }).format(date)
  );
  assert.equal(formatNumber(1234.5, 'ru'), new Intl.NumberFormat('ru').format(1234.5));
  assert.equal(
    formatUnit(5, 'en', 'milliliter'),
    new Intl.NumberFormat('en', {
      style: 'unit',
      unit: 'milliliter'
    }).format(5)
  );
  assert.equal(formatPlural(2, 'en'), new Intl.PluralRules('en').select(2));
  assert.equal(formatPlural(2, 'ru'), new Intl.PluralRules('ru').select(2));
  assert.equal(
    formatPluralMessage(2, 'ru', {
      one: '{count} запись',
      few: '{count} записи',
      other: '{count} записей'
    }),
    '2 записи'
  );
  assert.equal(formatUnit(120, 'ru', 'mmHg'), '120 mmHg');
});
