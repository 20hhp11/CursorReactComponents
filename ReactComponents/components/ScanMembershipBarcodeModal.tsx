import { SyntheticEvent, useState } from 'react';

import { ProxyEntities } from 'PosApi/Entities';
import { usePosStateManager } from '../contexts/PosStateManagerContext';
import ArrowLeftIcon from '../icons/ArrowLeftIcon';
import CheckIcon from '../icons/CheckIcon';
import TrashIcon from '../icons/TrashIcon';
import { useTranslation } from '../hooks/useTranslation';
import { useBarcodeScannedEvent } from '../hooks/useBarcodeScannedEvent';
import { useLanguage } from '../contexts/LanguageContext';

interface Props {
  onApplyMembershipClick: () => void;
  onDeleteMembershipClick: () => void;
  onCloseClick: () => void;
}

export const ScanMembershipBarcodeModal = ({
  onApplyMembershipClick,
  onDeleteMembershipClick,
  onCloseClick
}: Props) => {
  const [scannedMembershipId, setScannedMembershipId] = useState('');
  const [isMembershipApplied, setIsMembershipApplied] = useState(false);
  const [isMembershipNotFound, setIsMembershipNotFound] = useState(false);
  const [isMembershipError, setIsMembershipError] = useState(false);

  const { addLoyaltyCardToCart } = usePosStateManager();
  const { language } = useLanguage();
  const { t, languageFontClass, isRTL } = useTranslation(language);

  const addLoyaltyToCart = async (loyaltyCardNumber: string) => {
    try {
      const updatedCart = await addLoyaltyCardToCart(loyaltyCardNumber);

      if (updatedCart) {
        onApplyMembershipClick();
        setIsMembershipError(false);
        setIsMembershipApplied(true);
        onCloseClick();
      } else {
        setIsMembershipError(true);
      }
    } catch (err) {
      setIsMembershipError(true);
    }
  };

  useBarcodeScannedEvent({
    isScanProductAllowed: false,
    isScanLoyaltyAllowed: true,
    onSuccess: (scanResult?: Partial<ProxyEntities.ScanResult>) => {
      const loyaltyCardNumber = scanResult?.LoyaltyCard?.CardNumber;

      setIsMembershipError(false);

      if (loyaltyCardNumber) {
        addLoyaltyToCart(loyaltyCardNumber);
        setScannedMembershipId(loyaltyCardNumber);
        setIsMembershipNotFound(false);
      } else {
        setIsMembershipNotFound(true);
      }
    },
    onError: () => {
      setIsMembershipError(true);

      if (scannedMembershipId) {
        setScannedMembershipId('');
        setIsMembershipApplied(false);
      }

      if (isMembershipNotFound) {
        setIsMembershipNotFound(false);
      }
    }
  });

  const handleApplyMembershipClick = (e: SyntheticEvent) => {
    e.stopPropagation();

    if (scannedMembershipId) {
      addLoyaltyToCart(scannedMembershipId);
    }
  };

  const handleDeleteMembershipClick = (e: SyntheticEvent) => {
    e.stopPropagation();
    setScannedMembershipId('');
    setIsMembershipApplied(false);
    setIsMembershipNotFound(false);
    setIsMembershipError(false);
    onDeleteMembershipClick();
  };

  const handleCloseClick = (e: SyntheticEvent) => {
    e.stopPropagation();
    onCloseClick();
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        style={{ backgroundColor: '#00000033' }}
      />

      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        dir={isRTL ? 'rtl' : 'ltr'}
        onClick={handleCloseClick}
      >
        <div
          className="w-full max-w-[480px] bg-white rounded-[6px]"
          style={{
            padding: '32px',
            boxSizing: 'border-box',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col items-center gap-0 w-full">
            {/* Title */}
            <h3
              className={`${languageFontClass} font-bold text-[28px] leading-9 text-center`}
              style={{
                color: '#1A1A1A',
                marginBottom: '24px'
              }}
            >
              {t(language, 'scanYourMembershipBarcodeTitle')}
            </h3>

            {/* Membership ID Input */}
            <div className="flex flex-col items-center gap-2 self-stretch">
              <label
                className={`text-alhatab-text-quantity ${languageFontClass} font-bold text-[18px] leading-7 self-stretch`}
              >
                {t(language, 'membershipId')}
              </label>
              <div className="flex items-start gap-3 self-stretch h-auto flex-grow-0">
                <div className="relative flex flex-1">
                  <input
                    type="text"
                    value={scannedMembershipId}
                    placeholder="XXXXXXXXXXXX"
                    readOnly
                    className={`flex w-full py-6 px-6 rounded text-[#101820] ${languageFontClass} text-[24px] placeholder:text-[rgba(16,24,32,0.5)] focus:outline-none transition-all duration-150 ease-in-out`}
                    style={{
                      outline: 'none',
                      boxShadow: 'inset 0 0 0 1px rgba(212,213,214,1)',
                      WebkitAppearance: 'none',
                      appearance: 'none',
                      border: 'none',
                      backgroundColor:
                        isMembershipNotFound && !isMembershipApplied
                          ? 'rgba(255,200,200,0.5)'
                          : 'rgba(212,213,214,0.5)',
                      color: 'rgb(16,24,32)',
                      textAlign: 'center'
                    }}
                  />
                  {isMembershipApplied && (
                    <div
                      className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 transform -translate-y-1/2`}
                    >
                      <CheckIcon />
                    </div>
                  )}
                </div>
                {isMembershipApplied ? (
                  <button
                    onClick={handleDeleteMembershipClick}
                    className={`flex py-[14px] px-8 rounded text-white ${languageFontClass} text-[24px] bg-[#BB271D] active:bg-[#BB271D]/90 active:scale-95 transition-all duration-150 ease-in-out h-auto self-stretch`}
                    style={{
                      border: 'none',
                      outline: 'none',
                      justifyContent: 'center',
                      alignItems: 'center',
                      height: '48px',
                      minWidth: '120px'
                    }}
                  >
                    <TrashIcon />
                  </button>
                ) : (
                  <button
                    onClick={handleApplyMembershipClick}
                    disabled={!scannedMembershipId.trim()}
                    className={`flex py-[14px] px-8 rounded text-white ${languageFontClass} text-[24px] transition-all duration-150 ease-in-out h-auto self-stretch ${
                      scannedMembershipId.trim()
                        ? 'bg-[#47701F] active:bg-[#47701F]/90 active:scale-95'
                        : 'bg-[#96B07C] cursor-not-allowed'
                    }`}
                    style={{
                      border: 'none',
                      outline: 'none',
                      height: '48px',
                      minWidth: '120px'
                    }}
                  >
                    {t(language, 'Apply') || 'Apply'}
                  </button>
                )}
              </div>
              {isMembershipNotFound && !isMembershipApplied && (
                <div
                  className={`text-red-500 ${languageFontClass} font-bold text-[18px] leading-7 self-stretch`}
                >
                  {t(language, 'membershipNotFound')
                    ? `${t(language, 'membershipNotFound')} rewards.alhatab.com.sa`
                    : 'Membership not found'}
                </div>
              )}
              {isMembershipError && !isMembershipApplied && (
                <div
                  className={`text-red-500 ${languageFontClass} font-bold text-[18px] leading-7 self-stretch`}
                >
                  {t(language, 'addMembershipErrorMessage')}
                </div>
              )}
            </div>

            <div
              className="flex flex-col gap-4 w-full"
              style={{ marginTop: '24px' }}
            >
              <button
                onClick={handleCloseClick}
                className="flex p-2.5 justify-center items-center gap-2.5 rounded bg-[rgba(71,112,31,0.2)] active:bg-[rgba(71,112,31,0.4)] active:scale-95 transition-all duration-150 ease-in-out"
                style={{ border: 'none', outline: 'none' }}
              >
                <ArrowLeftIcon width="24" height="24" />
                <span
                  className={`text-alhatab-text-default ${languageFontClass} font-bold text-[26px] leading-6`}
                >
                  {t(language, 'back') || 'Back'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
