import { createTranslationHook } from '../../../utils/i18next.js';

import en from './en.json';

export const useTranslation = createTranslationHook('language', en);
