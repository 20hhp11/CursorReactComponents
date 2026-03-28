import { Dispatch, SetStateAction, SyntheticEvent } from 'react';

import { IKioskModalContent } from '../../../Flows/Interfaces';
import ArrowLeftIcon from '../icons/ArrowLeftIcon';
import { useLanguage } from '../contexts/LanguageContext';
import { useTranslation } from '../hooks/useTranslation';
import { ErrorIcon } from '@/icons/ErrorIcon';
import { usePosStateManager } from '@/contexts/PosStateManagerContext';
import { CustomEvents } from '../../../Constants/CustomEvents';
import { usePosEventManager } from '../contexts/PosEventManagerContext';

interface InfoMessageModalProps extends IKioskModalContent {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
}

const ICONS_MAP = {
  back: <ArrowLeftIcon width="24" height="24" />
};

export default function InfoMessageModal({
  title,
  message,
  buttons,
  isError = false,
  isOpen,
  setIsOpen
}: InfoMessageModalProps) {
  const { language } = useLanguage();
  const { t, isRTL, languageFontClass } = useTranslation(language);
  const { callBusinessFlow, stopSoundNotification } = usePosStateManager();
  const { posEventManager } = usePosEventManager();

  const handleCloseClick = (e: SyntheticEvent) => {
    e.stopPropagation();
    setIsOpen(false);
  };

  const handleButtonClick = (event: CustomEvents) => {
    if (event === CustomEvents.CloseInfoMessageAction) {
      setIsOpen(false);
      return;
    }

    stopSoundNotification();
    callBusinessFlow({ event });
    posEventManager.dispatchEvent(CustomEvents.WaitToCloseAction, {});
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop - Semi-transparent dark background */}
      <div
        className="fixed inset-0 z-40"
        style={{ backgroundColor: '#00000033' }}
        onClick={(e: SyntheticEvent) => {
          e.stopPropagation();
        }}
      />

      {/* Modal */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        <div
          className="w-full min-w-[480px] max-w-[600px] bg-white rounded-[6px]"
          style={{
            padding: '32px',
            boxSizing: 'border-box',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)'
          }}
        >
          {/* Content Container - Vertical stack, center aligned */}
          <div className="flex flex-col items-center gap-0 w-full">
            {/* Title */}
            <h3
              className="font-brandon font-bold text-[24px] leading-9 text-center"
              style={{
                color: '#1A1A1A',
                marginBottom: '24px',
                whiteSpace: 'pre-wrap'
              }}
            >
              {title[language]}
            </h3>

            {/* Error Icon - Circular red background with white X */}
            {isError && <ErrorIcon />}

            {/* Message */}
            <p
              className="font-brandon text-[24px] leading-6 text-center"
              style={{
                color: '#444',
                marginBottom: '32px',
                whiteSpace: 'pre-wrap'
              }}
            >
              {message[language]}
            </p>

            {/* Buttons Container */}
            <div className="flex flex-row gap-4 w-full">
              {buttons?.length ? (
                buttons.map((btn) => (
                  <button
                    key={btn.label[language]}
                    onClick={() =>
                      handleButtonClick(btn.actionId as CustomEvents)
                    }
                    className="w-full flex items-center justify-center rounded font-brandon leading-7 transition-all duration-150 ease-in-out active:scale-95"
                    style={{
                      height: '64px',
                      backgroundColor: btn.primary ? '#47701F' : '#DEE6D3',
                      color: btn.primary ? 'white' : '#284734',
                      borderRadius: '4px',
                      border: 'none',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {btn.icon && ICONS_MAP[btn.icon]}
                    <span
                      className={`text-alhatab-text-default ${languageFontClass} font-bold text-[26px] leading-6`}
                      style={{
                        color: btn.primary ? 'white' : '#284734'
                      }}
                    >
                      {btn.label[language]}
                    </span>
                  </button>
                ))
              ) : (
                <button
                  onClick={handleCloseClick}
                  className="w-full flex items-center justify-center rounded font-brandon font-bold text-[26px] leading-6 transition-all duration-150 ease-in-out active:scale-95"
                  style={{
                    height: '64px',
                    backgroundColor: '#DEE6D3',
                    color: '#284734',
                    borderRadius: '4px',
                    border: 'none',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  {t(language, 'ok') || 'Ok'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
