import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from './en.json';
import fr from './fr.json';
import rw from './rw.json';

const LANGUAGE_KEY = '@openfield_language';
const supported = new Set(['en', 'fr', 'rw']);

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fr: { translation: fr },
    rw: { translation: rw },
  },
  lng: 'en',
  fallbackLng: 'en',
  supportedLngs: [...supported],
  initAsync: false,
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

// Restore the preference before rendering translated screens.
export const languageReady = (async () => {
  try {
    const saved = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (supported.has(saved)) await i18n.changeLanguage(saved);
  } catch (error) {
    console.warn('Could not restore language preference', error);
  }
})();

export const saveLanguage = async (language) => {
  if (!supported.has(language)) return;
  try {
    await AsyncStorage.setItem(LANGUAGE_KEY, language);
  } catch (error) {
    console.warn('Could not save language preference', error);
  }
};

export default i18n;
