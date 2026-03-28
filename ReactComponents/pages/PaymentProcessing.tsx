import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import KioskHeader from '../components/KioskHeader';
import Price from '../components/Price';
import { analytics } from '../services/analytics';
import { useTranslation } from '../hooks/useTranslation';
import { usePosStateManager } from '../contexts/PosStateManagerContext';
import { useLanguage } from '../contexts/LanguageContext';

type PaymentStatus =
  | 'waiting'
  | 'processing'
  | 'approved'
  | 'declined'
  | 'timeout'
  | 'error';

interface PaymentState {
  total: number;
  status: PaymentStatus;
  error?: string;
  payload?: {
    maskedCard: string;
    authCode: string;
    receiptId: string;
  };
}

export default function PaymentProcessing() {
  const { language } = useLanguage();
  const { languageFontClass, isRTL } = useTranslation(language);
  const navigate = useNavigate();
  const { state, getAssetUrl } = usePosStateManager();

  const total = state.posCart?.TotalAmount || 0.0;

  const [paymentState, setPaymentState] = useState<PaymentState>({
    total,
    status: 'waiting'
  });

  const [showError, setShowError] = useState(false);

  // Status text mapping
  const getStatusText = (status: PaymentStatus) => {
    switch (status) {
      case 'waiting':
        return isRTL ? 'بانتظار الدفع' : 'Waiting for payment…';
      case 'processing':
        return isRTL ? 'جارٍ المعالجة...' : 'Processing…';
      case 'approved':
        return isRTL ? 'تمت الموافقة' : 'Approved';
      case 'declined':
        return isRTL ? 'تم رفض البطاقة' : 'Declined';
      case 'timeout':
        return isRTL ? 'انتهت مهلة الدفع' : 'Payment timeout';
      case 'error':
        return isRTL ? 'خطأ في الدفع' : 'Payment error';
      default:
        return isRTL ? 'بانتظار الدفع' : 'Waiting for payment…';
    }
  };

  // Error title mapping
  const getErrorTitle = (status: PaymentStatus) => {
    switch (status) {
      case 'declined':
        return isRTL ? 'تم رفض البطاقة' : 'Card Declined';
      case 'timeout':
        return isRTL ? 'انتهت مهلة الدفع' : 'Payment Timeout';
      case 'error':
        return isRTL ? 'خطأ في الدفع' : 'Payment Error';
      default:
        return isRTL ? 'فشل الدفع' : 'Payment Failed';
    }
  };

  // Payment timeout refs to enable cleanup
  const timeoutRefs = useRef<{
    timeoutId?: NodeJS.Timeout;
    processingTimeoutId?: NodeJS.Timeout;
    resultTimeoutId?: NodeJS.Timeout;
    navigationTimeoutId?: NodeJS.Timeout;
  }>({});

  // Payment process function
  const startPaymentProcess = useCallback(() => {
    // Clear any existing timeouts
    Object.values(timeoutRefs.current).forEach((timeout) => {
      if (timeout) clearTimeout(timeout);
    });
    timeoutRefs.current = {};

    console.log('Starting payment...', {
      amount: total,
      currency: 'SAR',
      method: 'any'
    });

    // Analytics tracking
    analytics.paymentEvents.paymentStarted(total);

    // Reset state to waiting
    setPaymentState((prev) => ({
      ...prev,
      status: 'processing',
      error: undefined,
      payload: undefined
    }));
  }, [total]);

  // Mock POS Integration - Start payment on mount
  useEffect(() => {
    startPaymentProcess();

    return () => {
      // Clear all timeouts when component unmounts
      Object.values(timeoutRefs.current).forEach((timeout) => {
        if (timeout) clearTimeout(timeout);
      });
    };
  }, [startPaymentProcess]);

  const handleTryAgain = () => {
    // Analytics tracking for retry
    //analytics.paymentEvents.paymentRetried(total, 1); // In a real app, you'd track attempt number
    // Hide error modal
    //setShowError(false);
    // Restart payment process without page reload
    //startPaymentProcess();
  };

  const handleBackToSummary = () => {
    navigate('/payment');
  };

  // Prevent navigation while processing
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (
        paymentState.status === 'waiting' ||
        paymentState.status === 'processing'
      ) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [paymentState.status]);

  return (
    <div
      className="flex flex-col bg-alhatab-surface-muted w-full h-screen"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Header - Keep Get Assistance and language switch disabled during processing */}
      <KioskHeader
        disabled={
          paymentState.status === 'waiting' ||
          paymentState.status === 'processing'
        }
      />

      {/* Main Content */}
      <div className="flex flex-1 items-stretch p-3 max-[870px]:p-2 h-auto overflow-hidden">
        <div className="flex flex-col w-full p-6 max-[870px]:p-4 border border-alhatab-stroke-strong bg-alhatab-surface-base rounded">
          <div className="flex flex-col justify-center items-center gap-6 max-[870px]:gap-4 max-[480px]:gap-3 flex-1 bg-[rgba(212,213,214,0.2)] rounded p-6 max-[870px]:p-4 max-[480px]:p-3 overflow-y-auto">
            {/* Terminal Illustration */}
            <div className="flex flex-col justify-center items-center flex-shrink-0">
              <img
                src={getAssetUrl('terminal.png')}
                alt="Payment Terminal"
                className="w-[180px] h-[180px] max-[870px]:w-[120px] max-[870px]:h-[120px] max-[480px]:w-[100px] max-[480px]:h-[100px] object-contain"
              />
            </div>

            {/* Main Heading */}
            <div className="flex flex-col items-center gap-3 max-[870px]:gap-2 max-[480px]:gap-1 self-stretch flex-shrink-0">
              <h1
                className={`text-alhatab-text-quantity text-center ${languageFontClass} font-bold text-[32px] max-[870px]:text-[24px] max-[480px]:text-[20px] leading-tight`}
              >
                {isRTL ? 'من فضلك ادفع الآن.' : 'Please pay now.'}
              </h1>

              {/* Status Line */}
              <div className="flex items-center gap-2 max-[480px]:gap-1">
                {(paymentState.status === 'waiting' ||
                  paymentState.status === 'processing') && (
                  <div className="animate-spin h-4 w-4 max-[480px]:h-3 max-[480px]:w-3 border-2 border-alhatab-text-quantity border-t-transparent rounded-full"></div>
                )}
                {paymentState.status === 'approved' && (
                  <div className="h-4 w-4 max-[480px]:h-3 max-[480px]:w-3 bg-green-500 rounded-full flex items-center justify-center">
                    <svg
                      className="w-2 h-2 text-white"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                )}
                <span
                  className={`text-alhatab-text-quantity ${languageFontClass} text-[16px] max-[870px]:text-[14px] max-[480px]:text-[12px]`}
                >
                  {getStatusText(paymentState.status)}
                </span>
              </div>
            </div>

            {/* Total Amount */}
            <div className="flex items-center gap-4 max-[870px]:gap-3 max-[480px]:gap-2 px-4 py-0 max-[870px]:p-3 max-[480px]:p-2 border-t border-b border-alhatab-stroke-strong max-[640px]:flex-col max-[640px]:text-center flex-shrink-0">
              <span
                className={`text-alhatab-text-default ${languageFontClass} font-bold text-[24px] max-[870px]:text-[20px] max-[480px]:text-[16px] leading-tight`}
              >
                {isRTL ? 'إجمالي المبلغ المستحق' : 'TOTAL AMOUNT DUE'}
              </span>
              <div className="flex items-center">
                <Price
                  amount={paymentState.total}
                  size="large"
                  className={`text-alhatab-text-default ${languageFontClass} font-bold text-[28px] max-[870px]:text-[24px] max-[480px]:text-[20px] leading-tight`}
                />
              </div>
            </div>

            {/* Helper Text */}
            <p
              className={`text-alhatab-text-quantity text-center ${languageFontClass} text-[20px] max-[870px]:text-[16px] max-[480px]:text-[14px] leading-relaxed self-stretch mb-5 flex-shrink-0`}
            >
              {isRTL ? (
                <>
                  انقر على بطاقتك أو هاتفك، ثم أدخل بطاقتك،
                  <br />
                  أو ادفع باستخدام ابل باي.
                </>
              ) : (
                'Tap your card or phone, insert your card, or pay with Apple Pay.'
              )}
            </p>

            {/* Payment Method Icons */}
            <div className="flex items-center gap-4 max-[870px]:gap-3 max-[480px]:gap-2 flex-wrap justify-center flex-shrink-0">
              {/* Apple Pay */}
              <div className="w-[50px] h-[35px] max-[870px]:w-[45px] max-[870px]:h-[30px] max-[480px]:w-[40px] max-[480px]:h-[26px] rounded-[8px] bg-white flex items-center justify-center border border-gray-200">
                <img
                  src={getAssetUrl('apple_pay.webp')}
                  alt="Apple Pay"
                  className="w-full h-full object-contain p-1"
                />
              </div>

              {/* American Express */}
              <div className="w-[50px] h-[35px] max-[870px]:w-[45px] max-[870px]:h-[30px] max-[480px]:w-[40px] max-[480px]:h-[26px] rounded-[8px] bg-white flex items-center justify-center border border-gray-200">
                <img
                  src={getAssetUrl('american_express.webp')}
                  alt="American Express"
                  className="w-full h-full object-contain p-1"
                />
              </div>

              {/* mada */}
              <div className="w-[50px] h-[35px] max-[870px]:w-[45px] max-[870px]:h-[30px] max-[480px]:w-[40px] max-[480px]:h-[26px] rounded-[8px] bg-white flex items-center justify-center border border-gray-200">
                <img
                  src={getAssetUrl('mada_pay.webp')}
                  alt="mada"
                  className="w-full h-full object-contain p-1"
                />
              </div>

              {/* VISA */}
              <div className="w-[50px] h-[35px] max-[870px]:w-[45px] max-[870px]:h-[30px] max-[480px]:w-[40px] max-[480px]:h-[26px] rounded-[8px] bg-white flex items-center justify-center border border-gray-200">
                <img
                  src={getAssetUrl('visa.webp')}
                  alt="Visa"
                  className="w-full h-full object-contain p-1"
                />
              </div>

              {/* Mastercard */}
              <div className="w-[50px] h-[35px] max-[870px]:w-[45px] max-[870px]:h-[30px] max-[480px]:w-[40px] max-[480px]:h-[26px] rounded-[8px] bg-white flex items-center justify-center border border-gray-200">
                <img
                  src={getAssetUrl('mastercard.webp')}
                  alt="Mastercard"
                  className="w-full h-full object-contain p-1"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Modal */}
      {showError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-[#D9D9D9]"
            style={{ opacity: 0.7 }}
          />

          {/* Modal */}
          <div className="relative bg-white w-[450px] max-w-[90vw] max-[870px]:w-[350px] h-auto max-h-[90vh] flex flex-col rounded">
            <div className="flex flex-col p-6 max-[870px]:p-4 gap-6 max-[870px]:gap-4">
              {/* Error Title */}
              <h2
                className={`text-[#101820] text-center ${languageFontClass} font-bold text-[24px] max-[870px]:text-[20px] leading-[48px] max-[870px]:leading-8`}
              >
                {getErrorTitle(paymentState.status)}
              </h2>

              {/* Error Message */}
              <p
                className={`text-[#8D8D8C] text-center ${languageFontClass} text-[20px] max-[870px]:text-[16px] leading-normal m-0 p-0`}
              >
                {paymentState.error ||
                  (isRTL
                    ? 'حدث خطأ أثناء معالجة الدفع.'
                    : 'An error occurred while processing your payment.')}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleTryAgain}
                  className="flex py-[17px] max-[870px]:py-[14px] px-8 max-[870px]:px-6 justify-center items-center rounded bg-[#47701F] active:bg-[#47701F]/90 active:scale-95 transition-all duration-150 ease-in-out"
                  style={{ border: 'none', outline: 'none' }}
                >
                  <span
                    className={`text-white text-center ${languageFontClass} font-bold text-[24px] max-[870px]:text-[20px] leading-7`}
                  >
                    {isRTL ? 'حاول مرة أخرى' : 'Try Again'}
                  </span>
                </button>

                <button
                  onClick={handleBackToSummary}
                  className="flex py-[17px] max-[870px]:py-[14px] px-8 max-[870px]:px-6 justify-center items-center rounded bg-[rgba(71,112,31,0.2)] active:bg-[rgba(71,112,31,0.3)] active:scale-95 transition-all duration-150 ease-in-out"
                  style={{ border: 'none', outline: 'none' }}
                >
                  <span
                    className={`text-[#284734] text-center ${languageFontClass} font-bold text-[24px] max-[870px]:text-[20px] leading-7`}
                  >
                    {isRTL ? 'العودة إلى الملخص' : 'Back to Summary'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
