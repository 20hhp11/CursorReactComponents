import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import KioskHeader from '../components/KioskHeader';
import { analytics } from '../services/analytics';
import { useTranslation } from '../hooks/useTranslation';
import { usePosEventManager } from '../contexts/PosEventManagerContext';
import { CustomEvents } from '../../../Constants/CustomEvents';
import ReceiptPlaceholder from '@/icons/ReceiptPlaceholder';
import { useLanguage } from '../contexts/LanguageContext';

interface PaymentSuccessState {
  amount: number;
  maskedCard: string;
  authCode: string;
  receiptId: string;
}

export default function PaymentSuccess() {
  const { language } = useLanguage();
  const { languageFontClass, isRTL } = useTranslation(language);
  const navigate = useNavigate();
  const location = useLocation();

  const { posEventManager } = usePosEventManager();
  const handlePageTouch = () => {
    posEventManager.dispatchEvent(CustomEvents.WaitToCloseAction, {});
  };

  // Get payment details from navigation state
  const paymentDetails = (location.state as PaymentSuccessState) || {
    amount: 150.36,
    maskedCard: '**** **** **** 1234',
    authCode: 'A1B2C3',
    receiptId: 'R-123456'
  };

  // Analytics hook - already tracked in PaymentProcessing, but log page view
  useEffect(() => {
    console.log('Analytics: payment_success_page_viewed', paymentDetails);
  }, [paymentDetails]);

  const [secondsLeft, setSecondsLeft] = useState<number>(10);
  const countdownRef = useRef<number | null>(null);
  const lastInteractionRef = useRef<number>(Date.now());

  const resetCountdown = useCallback(() => {
    // reset timer to full 10 seconds
    setSecondsLeft(10);
    lastInteractionRef.current = Date.now();
  }, []);

  const clearCountdown = useCallback(() => {
    if (countdownRef.current !== null) {
      window.clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  }, []);

  const handleStartAgain = useCallback(() => {
    // Analytics tracking
    // analytics.paymentEvents.newOrderStarted();

    handlePageTouch();

    // Navigate back to home
    // clearCountdown();
    // navigate('/welcome');
  }, [clearCountdown, navigate]);

  useEffect(() => {
    // Start countdown interval
    clearCountdown();
    countdownRef.current = window.setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);

    // Reset countdown on interactions
    const onInteraction = () => {
      // resetCountdown();
    };

    window.addEventListener('pointerdown', onInteraction);
    window.addEventListener('touchstart', onInteraction);
    window.addEventListener('mousemove', onInteraction);
    window.addEventListener('keydown', onInteraction);

    return () => {
      clearCountdown();
      window.removeEventListener('pointerdown', onInteraction);
      window.removeEventListener('touchstart', onInteraction);
      window.removeEventListener('mousemove', onInteraction);
      window.removeEventListener('keydown', onInteraction);
    };
  }, [clearCountdown, navigate, resetCountdown]);

  // When countdown reaches zero, navigate to home
  useEffect(() => {
    if (secondsLeft === 0) {
      // clearCountdown();
      analytics.paymentEvents.newOrderStarted();
      // navigate in effect to avoid state updates during render
      // navigate('/welcome');
    }
  }, [secondsLeft, clearCountdown, navigate]);

  const getCurrentDateTime = () => {
    const now = new Date();
    return now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Mock receipt items for display
  const receiptItems = [
    { name: 'Item', price: 1.5 },
    { name: 'Item', price: 2.5 },
    { name: 'Item', price: 3.0 },
    { name: 'Item', price: 4.5 },
    { name: 'Item', price: 5.0 }
  ];

  const subtotal = receiptItems.reduce((sum, item) => sum + item.price, 0);
  const tax = subtotal * 0.15; // 15% tax
  const discounts = 0.0;
  const total = subtotal + tax - discounts;

  return (
    <div
      className="flex flex-col bg-[#F1F0EB] w-full h-screen"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      <KioskHeader />

      {/* Main Content */}
      <div className="flex flex-1 h-[676px] items-center">
        <div className="flex w-full h-full">
          {/* Left Sidebar - Receipt */}
          <div className="flex flex-1 min-w-[280px] max-[768px]:w-full p-3 max-[480px]:p-2 flex-col justify-center items-center bg-[#F1F0EB] box-border">
            <div className="flex p-4 max-[768px]:p-3 max-[480px]:p-2 flex-col justify-center items-center flex-1 w-full rounded border border-[rgba(212,213,214,1)] bg-white box-border">
              <div className="flex flex-col justify-center items-center gap-4 max-[768px]:gap-3 max-[480px]:gap-2 w-full h-full">
                {/* Title */}
                <h1
                  className={`w-full text-[#101820] text-center ${languageFontClass} font-bold text-[32px] max-[768px]:text-[24px] max-[480px]:text-[20px] leading-tight flex-shrink-0`}
                >
                  {isRTL ? 'تم الدفع بنجاح' : 'Payment Successful'}
                </h1>

                {/* Receipt */}
                <div className="flex flex-col justify-center items-center flex-1 w-full h-auto rounded bg-[rgba(212,213,214,0.2)] p-4 max-[768px]:p-3 max-[480px]:p-2 box-border">
                  <div className="flex justify-center items-center max-w-[300px] w-full h-auto">
                    <ReceiptPlaceholder className="max-w-full max-h-full w-auto h-auto object-contain block" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Content - Thank You Message */}
          <div className="flex flex-1 max-[768px]:hidden flex-col items-center gap-6 p-6 justify-center">
            {/* Text */}
            <div className="flex flex-col items-start gap-4 w-full h-auto flex-grow-0">
              <h2
                className={`w-full text-[#101820] text-center ${languageFontClass} font-bold text-[36px] max-[1024px]:text-[28px] leading-[54px] m-0`}
              >
                {isRTL ? (
                  <>
                    شكرًا لتسوقكم
                    <br />
                    في الحطب!
                  </>
                ) : (
                  'Thank you for shopping at Al Hatab!'
                )}
              </h2>
              <p
                className={`w-full text-[#101820] text-center ${languageFontClass} text-[28px] max-[1024px]:text-[20px] leading-9 m-0`}
              >
                {isRTL
                  ? 'استلم الأصناف الخاصة بك وإيصال الدفع'
                  : 'Collect your items & payment receipt'}
              </p>
            </div>

            {/* Start Again Button */}
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={handleStartAgain}
                className="flex min-w-[320px] min-h-[120px] max-[1024px]:min-h-[80px] p-9 max-[1024px]:p-6 justify-center items-center gap-6 rounded bg-[#47701F] active:bg-[#47701F]/90 active:scale-95 transition-all duration-150 ease-in-out"
                style={{ border: 'none', outline: 'none' }}
              >
                <span
                  className={`text-white text-center ${languageFontClass} font-bold text-[30px] max-[1024px]:text-[24px] leading-9`}
                >
                  {isRTL ? 'ابدأ من جديد' : 'Start Again'}
                </span>
              </button>
              <div
                className={`text-[#7D8185] text-center ${languageFontClass} text-[16px]`}
              >
                {secondsLeft > 0
                  ? isRTL
                    ? `العودة إلى البداية خلال ${secondsLeft} ثوانٍ`
                    : `Returning to start in ${secondsLeft}s`
                  : isRTL
                    ? 'العودة...'
                    : 'Returning...'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
