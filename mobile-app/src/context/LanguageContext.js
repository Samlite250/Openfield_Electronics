import React, { createContext, useState, useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { languageReady, saveLanguage } from '../locales/i18n';

const LanguageContext = createContext();

export const LANGUAGES = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
  },
  {
    code: 'rw',
    name: 'Kinyarwanda',
    nativeName: 'Ikinyarwanda',
    flag: '🇷🇼',
  },
];

export const LanguageProvider = ({ children }) => {
  const { i18n, t } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(i18n.resolvedLanguage || 'en');
  const [isChanging, setIsChanging] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    const onLanguageChanged = (code) => {
      if (mounted) setCurrentLanguage(code);
    };
    i18n.on('languageChanged', onLanguageChanged);
    languageReady.then(() => {
      if (mounted) {
        setCurrentLanguage(i18n.resolvedLanguage || i18n.language || 'en');
        setReady(true);
      }
    });
    return () => {
      mounted = false;
      i18n.off('languageChanged', onLanguageChanged);
    };
  }, [i18n]);

  const changeLanguage = async (languageCode) => {
    if (!LANGUAGES.some(lang => lang.code === languageCode)) return;
    try {
      setIsChanging(true);
      await i18n.changeLanguage(languageCode);
      await saveLanguage(languageCode);
      setCurrentLanguage(languageCode);
    } finally {
      setIsChanging(false);
    }
  };

  const getCurrentLanguageData = () => {
    return LANGUAGES.find(lang => lang.code === currentLanguage) || LANGUAGES[0];
  };

  const value = {
    currentLanguage,
    currentLanguageData: getCurrentLanguageData(),
    languages: LANGUAGES,
    changeLanguage,
    isChanging,
    t, // Expose translation function
  };

  if (!ready) return null;

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export default LanguageContext;
