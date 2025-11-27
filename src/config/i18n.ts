import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';
import { env } from './env';

const supportedLocales = env.VITE_SUPPORTED_LOCALES.split(',');

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: env.VITE_DEFAULT_LOCALE,
    supportedLngs: supportedLocales,
    debug: import.meta.env.DEV,
    defaultNS: 'common',
    ns: ['common', 'auth', 'dashboard', 'errors', 'validation', 'resources'],
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      lookupLocalStorage: 'i18nextLng',
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: true,
    },
  });

export default i18n;

export const changeLanguage = async (lng: string) => {
  await i18n.changeLanguage(lng);
  localStorage.setItem('i18nextLng', lng);
};

export const getCurrentLanguage = () => i18n.language;

export const getSupportedLanguages = () => supportedLocales;

export const languageNames: Record<string, string> = {
  en: 'English',
  hr: 'Hrvatski',
};
