import { useLocation } from 'react-router-dom';

import AlHatabLogo from '../icons/AlHatabLogo';
import HelpIcon from '../icons/HelpIcon';
import LanguageIcon from '../icons/LanguageIcon';
import { useTranslation } from '../hooks/useTranslation';
import { CustomEvents } from '../../../Constants/CustomEvents';
import { usePosStateManager } from '../contexts/PosStateManagerContext';
import { useLanguage } from '../contexts/LanguageContext';
import { usePosEvent } from '@/hooks/usePosEvent';
import { Language } from '../lib/i18n';
interface KioskHeaderProps {
  disabled?: boolean;
}

export default function KioskHeader({ disabled = false }: KioskHeaderProps) {
  const { language, setLanguage } = useLanguage();
  const { t, languageFontClass, isRTL } = useTranslation(language);
  const location = useLocation();
  const { callBusinessFlow, getAssetUrl } = usePosStateManager();

  const showAssistanceButton = location.pathname !== '/assistance';

  const handleGetAssistance = async () => {
    if (disabled) return;

    callBusinessFlow({ event: CustomEvents.CallSupportAction });
  };
  usePosEvent<Language>(CustomEvents.LangChangeAction, (newLang) => {
    setLanguage(newLang);
  });
  const toggleLanguage = async () => {
    if (disabled) return;

    callBusinessFlow({
      event: CustomEvents.LangChangeAction,
      params: {
        input: {
          param1: language === 'en' ? 'ar' : 'en',
          param2: '',
          param3: '',
          param4: '',
          param5: ''
        }
      }
    });
  };

  const showAdminActions = async () => {
    if (disabled) return;

    callBusinessFlow({ event: CustomEvents.ShowAdminActions });
  };

  return (
    <div
      className="kiosk-header flex bg-alhatab-surface-base overflow-hidden"
      style={{
        borderBottom: '1px solid #D4D5D6',
        height: 'auto',
        flexGrow: '0',
        padding: isRTL ? '16px 12px 14px 0px' : '16px 0px 14px 12px',
        width: '100%',
        margin: 0,
        borderRadius: 0
      }}
    >
      <div className="flex justify-between items-center w-full min-w-0 max-w-full">
        {/* Logo - Left side */}
        <div className="flex items-center flex-shrink">
          {isRTL ? (
            <img
              src={getAssetUrl('kiosk_header_logo.webp')}
              alt="alhatab"
              className="w-[180px] h-[60px] max-w-[140px] object-contain flex-shrink"
            />
          ) : (
            <AlHatabLogo className="w-[180px] h-[60px] max-w-[140px] flex-shrink" />
          )}
        </div>

        {/* Action Buttons - Right side */}
        <div className="flex items-center flex-shrink min-w-0">
          {/* Get Assistance Button */}
          {showAssistanceButton && (
            <button
              onClick={handleGetAssistance}
              disabled={disabled}
              className={`flex h-[60px] w-[200px] px-3 justify-center items-center gap-1 rounded transition-all duration-150 ease-in-out border-0 min-w-0 flex-shrink ${
                disabled
                  ? 'bg-alhatab-button-secondary/50 cursor-not-allowed'
                  : 'bg-alhatab-button-secondary active:bg-alhatab-button-secondary/90 active:scale-95'
              }`}
              style={{
                border: 'none',
                outline: 'none',
                flexDirection: isRTL ? 'row' : undefined,
                marginRight: isRTL ? undefined : '18px',
                marginLeft: isRTL ? '18px' : undefined
              }}
            >
              <HelpIcon
                className={`w-6 h-6 flex-shrink-0 ${isRTL ? 'mr-2.5' : ''}`}
              />
              <span
                className={`text-alhatab-text-inverse text-center font-bold text-[18px] leading-[24px] truncate min-w-0 ${languageFontClass}`}
              >
                {t(language, 'getAssistance')}
              </span>
            </button>
          )}

          {/* Language Toggle Button */}
          <button
            type="button"
            onClick={toggleLanguage}
            disabled={disabled}
            className={`flex h-[60px] w-[200px] px-3 justify-center items-center gap-1 rounded transition-all duration-150 ease-in-out border-0 min-w-0 flex-shrink ${
              disabled
                ? 'bg-alhatab-button-secondary/50 cursor-not-allowed'
                : 'bg-alhatab-button-secondary active:bg-alhatab-button-secondary/90 active:scale-95'
            }`}
            style={{
              border: 'none',
              outline: 'none',
              flexDirection: isRTL ? 'row' : undefined
            }}
          >
            <LanguageIcon
              className={`w-6 h-6 flex-shrink-0 ${isRTL ? 'mr-2.5' : ''}`}
            />
            <span
              className={`text-alhatab-text-inverse text-center font-bold text-[18px] leading-[24px] truncate min-w-0 ${languageFontClass}`}
            >
              {t(language, 'language') || 'Language'}
            </span>
          </button>

          {/* Menu Button - Three Vertical Dots */}
          <button
            type="button"
            onClick={showAdminActions}
            disabled={disabled}
            className="flex h-[60px] justify-center items-center rounded transition-all duration-150 ease-in-out border-0 min-w-0 flex-shrink active:scale-95"
            style={{
              border: 'none',
              outline: 'none',
              background: 'none',
              cursor: disabled ? 'not-allowed' : 'pointer',
              opacity: disabled ? 0.5 : 1,
              padding: '0 18px'
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 flex-shrink-0"
              style={{ marginRight: 0 }}
            >
              <circle cx="10" cy="4" r="2" fill="#A8A8A8" />
              <circle cx="10" cy="10" r="2" fill="#A8A8A8" />
              <circle cx="10" cy="16" r="2" fill="#A8A8A8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
