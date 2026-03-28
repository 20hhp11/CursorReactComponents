import { useEffect } from 'react';
import { LocalStoragePropertyNames } from '../../../Constants/LocalStoragePropertyNames';

export const useLanguageChange = () => {
  const language =
    localStorage.getItem(LocalStoragePropertyNames.defaultLanguage) || 'en';
  const isRTL = language === 'ar';
  // Keep document element in sync when language changes so global RTL CSS behaves consistently
  useEffect(() => {
    try {
      document.documentElement.lang = language;
      document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    } catch (e) {
      // ignore
    }
  }, [language, isRTL]);
};
