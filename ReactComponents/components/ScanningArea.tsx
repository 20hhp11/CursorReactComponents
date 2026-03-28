import { useLanguage } from '../contexts/LanguageContext';
import { useTranslation } from '../hooks/useTranslation';
import ScanIcon from '../icons/ScanIcon';

type Props = {
  show?: boolean;
};

export default function ScanningArea({ show = false }: Props) {
  const { language } = useLanguage();
  const { t, languageFontClass } = useTranslation(language);

  if (!show) {
    return null;
  }

  return (
    <div className="flex min-h-[300px] p-12 flex-col justify-center items-center flex-1 self-stretch rounded bg-alhatab-stroke-strong/20">
      {/* Scan Icon */}
      <div className="w-12 h-12 mb-6">
        <ScanIcon />
      </div>

      {/* Scan Text */}
      <div
        className={`text-alhatab-text-default text-center ${languageFontClass} text-[28px] font-normal leading-[48.75px]`}
      >
        {t(language, 'scanProductShort') || 'Please scan your first product'}
      </div>
    </div>
  );
}
