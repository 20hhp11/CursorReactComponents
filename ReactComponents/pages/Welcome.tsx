import KioskHeader from '../components/KioskHeader';
import { useTranslation } from '../hooks/useTranslation';
import { useBarcodeScannedEvent } from '../hooks/useBarcodeScannedEvent';
import { usePosEventManager } from '../contexts/PosEventManagerContext';
import { usePosStateManager } from '../contexts/PosStateManagerContext';
import { CustomEvents } from '../../../Constants/CustomEvents';
import { useLanguage } from '../contexts/LanguageContext';

export default function Welcome() {
  const { language } = useLanguage();
  const { t, languageFontClass, isRTL } = useTranslation(language);
  const { posEventManager } = usePosEventManager();
  const { getAssetUrl } = usePosStateManager();

  const handlePageTouch = () => {
    posEventManager.dispatchEvent(CustomEvents.WaitToCloseAction, {});
  };

  useBarcodeScannedEvent({
    onSuccess: handlePageTouch
  });

  return (
    <div
      className="flex flex-col min-h-screen relative overflow-hidden"
      style={{
        margin: 0,
        padding: 0,
        borderRadius: 0,
        boxShadow: 'none',
        width: '100%',
        height: '100vh'
      }}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Background Video */}
      <div
        className="absolute inset-0 w-full h-full overflow-hidden"
        style={{ zIndex: 1 }}
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          src={getAssetUrl('kiosk-background.mp4')}
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            top: 0,
            left: 0
          }}
        />
      </div>

      {/* Overlay */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          background:
            'linear-gradient(0deg, rgba(0, 0, 0, 0.40) 0%, rgba(0, 0, 0, 0.40) 100%)',
          zIndex: 2
        }}
      />
      {/* Header */}
      <div style={{ position: 'relative', zIndex: 3 }}>
        <KioskHeader />
      </div>

      {/* Main Content */}
      <div
        className="flex-1 flex flex-col justify-center items-center px-6 py-8"
        style={{ position: 'relative', zIndex: 3 }}
        onClick={handlePageTouch}
        onTouchStart={handlePageTouch}
      >
        <div className="flex flex-col items-center gap-5 w-full max-w-4xl">
          {/* Welcome Heading */}
          <div className="flex flex-col items-center">
            <h1
              className={`text-white text-center font-bold text-[48px] leading-[60px] mb-0 ${languageFontClass}`}
            >
              {t(language, 'welcome') ?? 'Welcome'}
            </h1>
          </div>

          {/* Subtitle */}
          <div
            className="flex h-12 px-4 flex-col justify-center items-center rounded"
            style={{ background: 'rgba(255, 255, 255, 0.80)' }}
          >
            <p
              className={`text-alhatab-text-default text-center text-[28px] font-normal leading-8 m-0 ${languageFontClass}`}
            >
              {t(language, 'scanFirstProductOrStart') ??
                'Please scan your first product or press Start'}
            </p>
          </div>

          {/* Start Button */}
          <div className="flex h-[120px] justify-center items-start w-full">
            <button
              onClick={handlePageTouch}
              className="flex w-[320px] min-w-[300px] min-h-[120px] px-5 py-6 justify-center items-center gap-6 rounded transition-all duration-150 ease-in-out active:scale-95"
              style={{
                background: '#47701F',
                border: 'none',
                outline: 'none'
              }}
            >
              {/* Barcode Scanner Icon */}
              <div className="w-12 h-12 flex-shrink-0">
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 48 48"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-full"
                >
                  <path
                    d="M6 14V10C6 8.93913 6.42143 7.92172 7.17157 7.17157C7.92172 6.42143 8.93913 6 10 6H14"
                    stroke="white"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M34 6H38C39.0609 6 40.0783 6.42143 40.8284 7.17157C41.5786 7.92172 42 8.93913 42 10V14"
                    stroke="white"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M42 34V38C42 39.0609 41.5786 40.0783 40.8284 40.8284C40.0783 41.5786 39.0609 42 38 42H34"
                    stroke="white"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M14 42H10C8.93913 42 7.92172 41.5786 7.17157 40.8284C6.42143 40.0783 6 39.0609 6 38V34"
                    stroke="white"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M14 24H34"
                    stroke="white"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Button Text */}
              <div className="flex flex-col items-center">
                <span
                  className={`text-white text-center font-bold text-[36px] leading-9 ${languageFontClass}`}
                >
                  {t(language, 'start') ?? 'Start'}
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
