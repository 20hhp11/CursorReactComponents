import { useTranslation } from '../hooks/useTranslation';
import KioskHeader from '../components/KioskHeader';
import { useLanguage } from '../contexts/LanguageContext';

const Root = () => {
  const { language } = useLanguage();
  const { t, isRTL } = useTranslation(language);

  return (
    <div className="h-[100vh]" dir={isRTL ? 'rtl' : 'ltr'}>
      <KioskHeader />

      <div className="h-full flex items-center justify-center">
        <h1 className="text-4xl font-bold mb-4">
          {t(language, 'loading') ?? 'Loading...'}
        </h1>
      </div>
    </div>
  );
};

export default Root;
