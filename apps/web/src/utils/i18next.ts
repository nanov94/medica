import type { i18n } from 'i18next';
import { useTranslation as useI18nextTranslation } from 'react-i18next';

type TranslationTree = {
  readonly [key: string]: string | TranslationTree;
};

type TranslationKey<T> = {
  [Key in Extract<keyof T, string>]: T[Key] extends string
    ? Key
    : T[Key] extends TranslationTree
      ? `${Key}.${TranslationKey<T[Key]>}`
      : never;
}[Extract<keyof T, string>];

const registeredInstances = new WeakMap<i18n, Set<string>>();

function registerEnglishResources(
  instance: i18n,
  namespace: string,
  english: TranslationTree
): void {
  const namespaces = registeredInstances.get(instance) ?? new Set<string>();
  if (namespaces.has(namespace)) {
    return;
  }

  instance.addResourceBundle(
    'en',
    'translation',
    { [namespace]: english },
    true,
    true
  );
  namespaces.add(namespace);
  registeredInstances.set(instance, namespaces);
}

export function createTranslationHook<const TEnglish extends TranslationTree>(
  namespace: string,
  english: TEnglish
) {
  return function useScopedTranslation() {
    const { i18n } = useI18nextTranslation();
    registerEnglishResources(i18n, namespace, english);

    return {
      i18n,
      t: (key: TranslationKey<TEnglish>): string =>
        (i18n.t as unknown as (translationKey: string) => string)(
          `${namespace}.${key}`
        )
    };
  };
}
