import assert from 'node:assert/strict';
import test from 'node:test';
import app, { getBotMessage, getTelegramLanguageCode } from './index.js';

test('bot messages use requested locale with Russian fallback', () => {
  assert.equal(getBotMessage('bot.webhookAccepted', 'en-US'), 'Request accepted.');
  assert.equal(getBotMessage('bot.webhookAccepted', 'de-DE'), 'Запрос принят.');
});

test('webhook response uses Telegram sender locale', async () => {
  const response = await app.request('http://localhost/telegram/webhook', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      message: { from: { language_code: 'en' } }
    })
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.data.message, 'Request accepted.');
});

test('locale resolution supports sender-bearing Telegram update variants', () => {
  assert.equal(
    getTelegramLanguageCode({
      callback_query: { from: { language_code: 'en-US' } }
    }),
    'en-US'
  );
  assert.equal(
    getTelegramLanguageCode({
      poll_answer: { user: { language_code: 'ru' } }
    }),
    'ru'
  );
});

test('invalid webhook payload returns a localized rejection', async () => {
  const response = await app.request('http://localhost/telegram/webhook', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{'
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.data, null);
  assert.equal(body.error.code, 'INVALID_TELEGRAM_UPDATE');
  assert.equal(body.error.message, 'Некорректный запрос.');
});
