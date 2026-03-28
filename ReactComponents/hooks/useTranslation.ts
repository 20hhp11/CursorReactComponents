import { Language, t } from '@/lib/i18n';

export const useTranslation = (language: Language) => {
  const isRTL = language === 'ar';
  const languageFontClass = isRTL ? 'font-arabic' : 'font-brandon';

  return { t, language, languageFontClass, isRTL };
};
