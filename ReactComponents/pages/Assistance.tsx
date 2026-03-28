import KioskHeader from '../components/KioskHeader';
import { useTranslation } from '../hooks/useTranslation';
import { usePosEventManager } from '../contexts/PosEventManagerContext';
import { usePosStateManager } from '../contexts/PosStateManagerContext';
import { CustomEvents } from '../../../Constants/CustomEvents';
import { useLanguage } from '../contexts/LanguageContext';

export default function Assistance() {
  const { language } = useLanguage();
  const { languageFontClass, isRTL } = useTranslation(language);
  const { posEventManager } = usePosEventManager();
  const { getAssetUrl } = usePosStateManager();

  const handleCancelAssistance = () => {
    posEventManager.dispatchEvent(CustomEvents.WaitToCloseAction, {});
  };

  // TODO: move all texts to locale
  return (
    <div
      className="flex flex-col bg-[#F1F0EB] w-full h-screen"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      <KioskHeader />

      {/* Main Content */}
      <div className="flex flex-1 items-stretch overflow-hidden max-lg:flex-col">
        {/* Left Panel - Assistance Status */}
        <div className="flex flex-col flex-1 p-3 min-h-0 max-lg:flex-none">
          <div className="flex flex-col flex-1 p-6 max-md:p-4 border border-[#D4D5D6] bg-white rounded">
            {/* Content Container */}
            <div className="flex flex-col justify-between items-center gap-4 flex-1 min-h-0 w-full">
              {/* Title */}
              <h1
                className={`text-[#101820] text-center ${languageFontClass} font-bold text-[36px] max-md:text-[28px] leading-7 self-stretch`}
              >
                {isRTL ? 'المساعدة في الطريق اليك' : 'Assistance is on the way'}
              </h1>

              {/* Image and Status Section */}
              <div className="flex flex-col justify-center items-center gap-0 max-md:gap-4 flex-1 min-h-0 w-full rounded bg-[rgba(212,213,214,0.2)] p-0 max-md:p-4">
                {/* Assistant Image */}
                <div className="flex justify-center items-center">
                  <img
                    src={getAssetUrl('assistant.webp')}
                    alt="Customer Service Representative"
                    className="w-[174px] h-[272px] max-md:w-[120px] max-md:h-[188px] object-contain"
                  />
                </div>

                {/* Status Messages */}
                <div className="flex flex-col items-center gap-0 max-md:gap-4 text-center">
                  <p
                    className={`text-[#7D8185] ${languageFontClass} text-[32px] max-md:text-[24px] leading-7 mt-8 mb-0`}
                  >
                    {isRTL
                      ? 'تم إخطار أحد أعضاء الفريق.'
                      : 'A team member has been notified.'}
                  </p>
                  <p
                    className={`text-[#7D8185] ${languageFontClass} text-[32px] max-md:text-[24px] leading-7 my-8`}
                  >
                    {isRTL
                      ? 'يرجى الانتظار للحصول على المساعدة.'
                      : 'Please wait for assistance.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Cancel Button */}
            <div className="flex py-3 px-0 items-start gap-6 self-stretch bg-white flex-shrink-0">
              <button
                onClick={handleCancelAssistance}
                className="flex h-[68px] max-md:h-[56px] p-[10px] justify-center items-center gap-2 flex-1 rounded border border-[rgba(212,213,214,0.5)] bg-[rgba(71,112,31,0.2)] active:bg-[rgba(71,112,31,0.4)] active:scale-95 transition-all duration-150 ease-in-out"
                style={{
                  border: '1px solid rgba(212, 213, 214, 0.50)',
                  outline: 'none'
                }}
              >
                <span
                  className={`text-[#284734] text-center ${languageFontClass} font-bold text-[26px] max-md:text-[20px] leading-7`}
                >
                  {isRTL ? 'إلغاء طلب المساعدة' : 'Cancel Assistance'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Panel - Contact Information */}
        <div className="flex flex-col flex-1 pt-8 max-md:pt-4 border-l max-lg:border-l-0 max-lg:border-t border-[#D4D5D6] min-h-0 max-lg:flex-none">
          <div className="flex flex-col justify-center items-center gap-6 max-md:gap-4 flex-1 px-6 max-md:px-4 pt-0 pb-[100px]">
            {/* Title */}
            <h2
              className={`text-[#101820] text-center ${languageFontClass} font-bold text-[36px] max-md:text-[28px] leading-8 self-stretch my-[30px]`}
            >
              {isRTL ? 'هل لديك أسئلة؟' : 'Still have questions?'}
            </h2>

            {/* Contact Information */}
            <div className="flex flex-col items-center gap-4 max-md:gap-3 text-center">
              <p
                className={`text-[#284734] ${languageFontClass} text-[28px] max-md:text-[22px] leading-8 self-stretch`}
              >
                {isRTL
                  ? 'اتصل بفريق تجربة العملاء لدينا'
                  : 'Contact our customer experience team'}
              </p>

              <p
                className={`text-[#284734] ${languageFontClass} text-[28px] max-md:text-[22px] leading-8 self-stretch font-bold my-0`}
              >
                {isRTL ? <span dir="ltr">+966920002281</span> : '+966920002281'}
              </p>

              <p
                className={`text-[#284734] ${languageFontClass} text-[28px] max-md:text-[22px] leading-8 self-stretch`}
              >
                {isRTL ? (
                  <>
                    أو امسح رمز الاستجابة السريعة للتحدث
                    <span className="block w-auto self-center">
                      مع أحد ممثلي تجربة العملاء عبر واتساب
                    </span>
                  </>
                ) : (
                  <>
                    or scan the QR code to chat with
                    <span className="block w-auto self-center">
                      one of our agents via WhatsApp
                    </span>
                  </>
                )}
              </p>
            </div>

            {/* QR Code */}
            <div className="flex justify-center items-center">
              <img
                src={getAssetUrl('qr_code.png')}
                alt="WhatsApp QR Code"
                className="w-[200px] h-[200px] max-md:w-[160px] max-md:h-[160px] object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
