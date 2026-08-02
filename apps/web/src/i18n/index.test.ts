import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createInstance } from 'i18next';
import { catalogs } from '@medica/contracts';
import { createAppI18n, translateAppMessage } from './index.js';

test('changes all bound translations live through the i18n instance', async () => {
  const i18n = await createAppI18n('ru', createInstance());
  const languageChanges: string[] = [];
  i18n.on('languageChanged', (locale) => languageChanges.push(locale));

  assert.equal(i18n.t('language.label'), 'Язык');
  assert.equal(i18n.t('app.ready'), 'Приложение Telegram Mini App готово.');

  await i18n.changeLanguage('en');

  assert.equal(i18n.t('language.label'), 'Language');
  assert.equal(i18n.t('app.ready'), 'Telegram Mini App is ready.');
  assert.deepEqual(languageChanges, ['en']);
});

test('reports a selected-locale miss while rendering the Russian fallback', async () => {
  const i18n = await createAppI18n('en', createInstance());
  const reported: string[] = [];
  i18n.removeResourceBundle('en', 'translation');

  assert.equal(
    translateAppMessage(i18n, 'app.ready', (key) => reported.push(key)),
    catalogs.ru['app.ready']
  );
  assert.deepEqual(reported, ['app.ready']);
});
