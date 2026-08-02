import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getTelegramLanguageCode } from './telegram.js';

test('reads Telegram sender language without assuming host data exists', () => {
  assert.equal(
    getTelegramLanguageCode({
      Telegram: {
        WebApp: {
          initDataUnsafe: {
            user: { language_code: 'en-US' }
          }
        }
      }
    }),
    'en-US'
  );
  assert.equal(getTelegramLanguageCode({}), undefined);
});
