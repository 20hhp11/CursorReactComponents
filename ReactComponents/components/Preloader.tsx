import { useLanguage } from '../contexts/LanguageContext';
import { usePosStateManager } from '../contexts/PosStateManagerContext';
import { useTranslation } from '../hooks/useTranslation';

export default function Preloader() {
  const { state } = usePosStateManager();
  const { language } = useLanguage();
  const { languageFontClass } = useTranslation(language);

  if (!state.isLoading && !state.isBlocked) {
    return null;
  }

  if (state.isBlocked) {
    return <div className="fixed inset-0 z-50 bg-transparent"></div>;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-6 p-8 bg-alhatab-surface-base rounded-lg border border-alhatab-stroke-strong">
        {/* Spinner */}
        <div className="relative">
          <div className="w-16 h-16 border-4 border-alhatab-stroke-strong border-t-alhatab-pay-button rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-b-alhatab-pay-button rounded-full animate-spin animation-delay-150"></div>
        </div>

        {/* Loading text */}
        <div
          className={`text-alhatab-text-default ${languageFontClass} text-xl font-medium text-center`}
        >
          Loading...
        </div>

        {/* Loading dots animation */}
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-alhatab-pay-button rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-alhatab-pay-button rounded-full animate-bounce animation-delay-200"></div>
          <div className="w-2 h-2 bg-alhatab-pay-button rounded-full animate-bounce animation-delay-400"></div>
        </div>
      </div>
    </div>
  );
}
