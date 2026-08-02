import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { LanguageSwitcher } from './components/LanguageSwitcher/LanguageSwitcher.js';
import { createAppI18n, translateAppMessage } from './i18n/index.js';
import { LocaleSynchronizer } from './i18n/LocaleSynchronizer.js';
import {
  getLocalStorage,
  resolveInitialLocale,
  synchronizeDocumentLanguage
} from './i18n/locale.js';
import { getTelegramLanguageCode } from './i18n/telegram.js';

function App() {
  const { i18n } = useTranslation();

  return (
    <main style={{ fontFamily: 'system-ui', padding: '1rem' }}>
      <h1>{translateAppMessage(i18n, 'app.title')}</h1>
      <p>{translateAppMessage(i18n, 'app.ready')}</p>
      <section style={{ marginTop: '2rem' }}>
        <LanguageSwitcher />
      </section>
    </main>
  );
}

const root = document.getElementById('root');

if (!root) {
  throw new Error('Root container not found');
}

const initialLocale = resolveInitialLocale(
  getLocalStorage(),
  getTelegramLanguageCode()
);
synchronizeDocumentLanguage(document, initialLocale);
const i18n = await createAppI18n(initialLocale);

createRoot(root).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <LocaleSynchronizer />
      <App />
    </I18nextProvider>
  </StrictMode>
);
