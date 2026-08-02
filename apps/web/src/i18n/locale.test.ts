import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  loadSavedLocale,
  persistLocale,
  resolveInitialLocale,
  synchronizeDocumentLanguage
} from './locale.js';

describe('locale persistence and resolution', () => {
  it('uses a valid saved preference before Telegram language', () => {
    const storage = {
      getItem: () => 'en',
      setItem: () => undefined
    };

    assert.equal(resolveInitialLocale(storage, 'ru'), 'en');
  });

  it('uses Telegram language then Russian when storage is invalid', () => {
    const invalidStorage = {
      getItem: () => 'broken',
      setItem: () => undefined
    };

    assert.equal(resolveInitialLocale(invalidStorage, 'en-US'), 'en');
    assert.equal(resolveInitialLocale(invalidStorage, 'de-DE'), 'ru');
  });

  it('keeps storage read and write failures non-fatal', () => {
    const storage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('full');
      }
    };

    assert.equal(loadSavedLocale(storage), undefined);
    assert.equal(persistLocale(storage, 'en'), false);
  });

  it('persists a switch for the next local launch', () => {
    let savedLocale: string | null = null;
    const storage = {
      getItem: () => savedLocale,
      setItem: (_key: string, value: string) => {
        savedLocale = value;
      }
    };

    assert.equal(persistLocale(storage, 'en'), true);
    assert.equal(resolveInitialLocale(storage, 'ru'), 'en');
  });

  it('keeps document language synchronized with the active locale', () => {
    const documentLike = { documentElement: { lang: '' } };

    synchronizeDocumentLanguage(documentLike, 'ru');
    assert.equal(documentLike.documentElement.lang, 'ru');
    synchronizeDocumentLanguage(documentLike, 'en');
    assert.equal(documentLike.documentElement.lang, 'en');
  });
});
