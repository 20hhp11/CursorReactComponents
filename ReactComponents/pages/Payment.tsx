import {
  useState,
  useCallback,
  useRef,
  useEffect,
  LegacyRef,
  MutableRefObject
} from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import KioskHeader from '../components/KioskHeader';
import { usePosEventManager } from '../contexts/PosEventManagerContext';
import { usePosStateManager } from '../contexts/PosStateManagerContext';
import ArrowLeftIcon from '../icons/ArrowLeftIcon';
import CheckIcon from '../icons/CheckIcon';
import TrashIcon from '../icons/TrashIcon';
import SearchKeyboard from '../components/SearchKeyboard';
import { Keyboard } from '../components/Keyboard/Keyboard';
import Price from '../components/Price';
import CurrencyWhiteIcon from '../icons/CurrencyWhiteIcon';
import { useTranslation } from '../hooks/useTranslation';
import { CustomEvents } from '../../../Constants/CustomEvents';
import { CountryCode } from '@/types';
import { splitPhoneByCountryCode } from '../helpers/splitPhoneByCountryCode';
import { ScanMembershipBarcodeModal } from '../components/ScanMembershipBarcodeModal';
import { useLanguage } from '../contexts/LanguageContext';

const COUNTRY_CODES: CountryCode[] = [
  { code: '+966', icon: 'sa.webp', country: 'Saudi Arabia' }
];

export default function Payment() {
  const { language } = useLanguage();
  const { t, languageFontClass, isRTL } = useTranslation(language);
  const {
    state,
    callBusinessFlow,
    getAssetUrl,
    getCurrentCustomer,
    loadCurrentCart
  } = usePosStateManager();
  const { posEventManager } = usePosEventManager();

  const [mobileNumber, setMobileNumber] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [isMobileApplied, setIsMobileApplied] = useState(false);
  const [isCouponApplied, setIsCouponApplied] = useState(false);
  const [appliedMobileNumber, setAppliedMobileNumber] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState('');
  const [selectedCountryCode, setSelectedCountryCode] = useState(
    COUNTRY_CODES[0]
  );
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [
    isShowScanMembershipBarcodeModal,
    setIsShowScanMembershipBarcodeModal
  ] = useState(false);

  // Coupon modal state
  const [modalCouponCode, setModalCouponCode] = useState('');

  // Error states
  const [isMobileNotFound, setIsMobileNotFound] = useState(false);
  const [isCouponNotFound, setIsCouponNotFound] = useState(false);
  const [isCouponNotAdded, setIsCouponNotAdded] = useState(false);

  // Pressed states for inputs
  const [couponIsPressed, setCouponIsPressed] = useState(false);

  // Payment loading state
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);

  // Keyboard state
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [activeInput, setActiveInput] = useState<
    'coupon' | 'modal-coupon' | null
  >(null);
  const [layoutName, setLayoutName] = useState('default');
  const couponInputRef = useRef<HTMLInputElement>(null);

  // Numeric keyboard state
  const [numericKeyboardVisible, setNumericKeyboardVisible] = useState(false);
  const [mobileInputActive, setMobileInputActive] = useState(false);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCustomerLoaded = async (
    customer: Commerce.Proxy.Entities.Customer | null | undefined
  ) => {
    if (customer?.Phone?.length) {
      const { countryCode, phoneNumber } = splitPhoneByCountryCode(
        customer.Phone,
        COUNTRY_CODES
      );

      if (countryCode) {
        setSelectedCountryCode(countryCode);
      }

      if (phoneNumber) {
        setAppliedMobileNumber(phoneNumber);
        setIsMobileApplied(true);
        setIsMobileNotFound(false);
      }
    }
  };

  // Clear pressed states globally
  useEffect(() => {
    const clearPressed = () => {
      setCouponIsPressed(false);
    };

    getCurrentCustomer().then(handleCustomerLoaded);

    const anyCoupon = !!state?.posCart?.Coupons?.length;
    const couponId = anyCoupon
      ? (state?.posCart?.Coupons?.[0]?.Code ?? '')
      : '';
    if (couponId?.length) {
      setAppliedCouponCode(couponId);
      setIsCouponApplied(true);
      setIsCouponNotFound(false);
      setIsCouponNotAdded(false);
    }

    window.addEventListener('pointerup', clearPressed);
    window.addEventListener('pointercancel', clearPressed);
    window.addEventListener('mouseup', clearPressed);
    window.addEventListener('touchend', clearPressed);
    window.addEventListener('touchcancel', clearPressed);
    return () => {
      window.removeEventListener('pointerup', clearPressed);
      window.removeEventListener('pointercancel', clearPressed);
      window.removeEventListener('mouseup', clearPressed);
      window.removeEventListener('touchend', clearPressed);
      window.removeEventListener('touchcancel', clearPressed);
    };
  }, []);

  // Close country dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      if (isCountryDropdownOpen && !target.closest('.country-code-dropdown')) {
        setIsCountryDropdownOpen(false);
      }
    };

    if (isCountryDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isCountryDropdownOpen]);

  const validateCouponCode = (code: string) => {
    const trimmedCode = code.trim();
    // Valid coupon codes
    if (trimmedCode === 'SAVE10' || trimmedCode === 'Welcome20') {
      return 'found';
    }
    // Not found coupon (and all other codes)
    return 'not_found';
  };

  const handleBack = async () => {
    await callBusinessFlow({
      event: CustomEvents.OpenCart
    });
  };

  const handleApplyMobile = async () => {
    const trimmedMobileNumber = mobileNumber.trim();

    if (selectedCountryCode?.code && trimmedMobileNumber) {
      const fullNumber = selectedCountryCode.code + trimmedMobileNumber;
      let isSuccess = false;

      try {
        await callBusinessFlow({
          event: CustomEvents.AddCustByPhone,
          params: {
            input: {
              param1: fullNumber,
              param2: '',
              param3: '',
              param4: '',
              param5: ''
            }
          },
          setLoading: true
        });

        const customer = await getCurrentCustomer();

        isSuccess = customer?.Phone === fullNumber?.trim();
      } catch (error) {
        isSuccess = false;
      }

      if (isSuccess) {
        setAppliedMobileNumber(trimmedMobileNumber);
        setIsMobileApplied(true);
        setIsMobileNotFound(false);
      } else {
        setIsMobileNotFound(true);
      }

      setNumericKeyboardVisible(false);
      setMobileInputActive(false);
    }
  };

  const handleDeleteMobile = async () => {
    await callBusinessFlow({
      event: CustomEvents.RemoveCustomerFromCart,
      setBlocked: true
    });
    setMobileNumber('');
    setAppliedMobileNumber('');
    setIsMobileApplied(false);
    setIsMobileNotFound(false);
  };

  const handleApplyCoupon = useCallback(async () => {
    if (couponCode.trim()) {
      let isSucces = false;
      let couponId = couponCode?.trim();

      try {
        await callBusinessFlow({
          event: CustomEvents.AddCouponCode,
          params: {
            input: {
              param1: couponCode.trim(),
              param2: '',
              param3: '',
              param4: '',
              param5: ''
            }
          },
          setLoading: true
        });

        const cart = await loadCurrentCart();

        isSucces = !!cart?.Coupons?.length;

        couponId = isSucces ? (cart?.Coupons?.[0]?.Code ?? '') : '';
      } catch (error) {
        isSucces = false;
      }

      if (isSucces) {
        setAppliedCouponCode(couponId);
        setIsCouponApplied(true);
        setIsCouponNotFound(false);
        setIsCouponNotAdded(false);
      } else {
        setIsCouponNotFound(true);
        setIsCouponNotAdded(false);
      }

      setKeyboardVisible(false);
      setActiveInput(null);
    }
  }, [couponCode, state.posCart?.Coupons]);

  const handleDeleteCoupon = async () => {
    await callBusinessFlow({
      event: CustomEvents.RemoveCouponCode,
      setBlocked: true
    });

    setCouponCode('');
    setAppliedCouponCode('');
    setIsCouponApplied(false);
    setIsCouponNotFound(false);
    setIsCouponNotAdded(false);
  };

  const handlePay = async () => {
    if (isPaymentLoading) return; // Prevent double clicks

    setIsPaymentLoading(true);

    // Analytics tracking
    // analytics.paymentEvents.payClicked(state.posCart?.TotalAmount || 0);

    let fullNumber = '';
    if (mobileNumber) {
      fullNumber =
        (selectedCountryCode.code ?? '') + (mobileNumber?.trim() ?? '');
    }

    // Navigate to processing screen with total amount
    const result = await callBusinessFlow({
      event: CustomEvents.PaymentExecuteAction,
      params: {
        input: {
          param1: fullNumber,
          param2: couponCode.trim(),
          param3: '',
          param4: '',
          param5: ''
        }
      }
    });
    const customer = await getCurrentCustomer();
    const trimmedMobileNumber = mobileNumber?.trim();
    if (trimmedMobileNumber) {
      if (!customer?.AccountNumber) {
        setIsMobileNotFound(true);
        setIsPaymentLoading(false);
      } else {
        setAppliedMobileNumber(trimmedMobileNumber);
        setIsMobileApplied(true);
        setIsMobileNotFound(false);
      }
    }
    const cart = await loadCurrentCart();
    if (couponCode) {
      let addedCoupon = cart?.Coupons?.[0]?.Code;
      if (addedCoupon) {
        setAppliedCouponCode(addedCoupon);
        setIsCouponApplied(true);
        setIsCouponNotFound(false);
        setIsCouponNotAdded(false);
      } else {
        if (!customer?.AccountNumber && trimmedMobileNumber) {
          setIsCouponNotAdded(true);
          setIsCouponNotFound(false);
        } else {
          setIsCouponNotFound(true);
          setIsCouponNotAdded(false);
        }
        setIsPaymentLoading(false);
      }
    }
  };

  // Input change handlers that clear error states
  const handleMobileNumberChange = (value: string) => {
    setMobileNumber(value);
    if (isMobileNotFound) {
      setIsMobileNotFound(false); // Clear error when user starts typing
    }
  };

  const handleCouponCodeChange = (value: string) => {
    setCouponCode(value);
    if (isCouponNotFound) {
      setIsCouponNotFound(false); // Clear error when user starts typing
    }
    if (isCouponNotAdded) {
      setIsCouponNotAdded(false);
    }
  };

  // Coupon modal handlers
  const handleModalApplyCoupon = useCallback(() => {
    if (modalCouponCode.trim()) {
      const validationResult = validateCouponCode(modalCouponCode);

      if (validationResult === 'found') {
        // Success in modal - apply to both modal and main screen
        setAppliedCouponCode(modalCouponCode);
        setIsCouponApplied(true);
        setCouponCode(modalCouponCode);
        setIsCouponNotFound(false); // Clear main error state
        setIsCouponNotAdded(false);
        // Close modal immediately
      }

      // Hide keyboard after applying
      setKeyboardVisible(false);
      setActiveInput(null);
      // If still not found, keep modal open (user can try again or continue without coupon)
    }
  }, [modalCouponCode, state.posCart?.SubtotalAmount]);

  // Keyboard handlers
  const handleKeyPress = useCallback(
    (button: string) => {
      const currentValue =
        activeInput === 'coupon' ? couponCode : modalCouponCode;
      const setValue =
        activeInput === 'coupon' ? setCouponCode : setModalCouponCode;
      const clearError = () => {
        setIsCouponNotFound(false);
        setIsCouponNotAdded(false);
      };

      let newValue = currentValue;

      if (button === '{space}') {
        newValue = currentValue + ' ';
      } else if (button === '{bksp}') {
        newValue = currentValue.slice(0, -1);
      } else if (button === '{shift}') {
        setLayoutName(layoutName === 'default' ? 'shift' : 'default');
        return;
      } else if (button.length === 1) {
        // Auto-capitalization logic
        const isFirstCharacter = currentValue.trim().length === 0;
        const shouldAutoCapitalize =
          isFirstCharacter && /[a-zA-Z]/.test(button);

        let characterToAdd;
        if (layoutName === 'shift') {
          // Manual shift override
          characterToAdd = button.toUpperCase();
        } else if (shouldAutoCapitalize) {
          // Auto-capitalize first letter
          characterToAdd = button.toUpperCase();
        } else {
          // Default to lowercase
          characterToAdd = button.toLowerCase();
        }

        newValue = currentValue + characterToAdd;

        // Reset to default layout after typing a character
        if (layoutName === 'shift') {
          setLayoutName('default');
        }
      } else {
        return;
      }

      setValue(newValue);
      clearError(); // Clear any existing errors
    },
    [activeInput, couponCode, modalCouponCode, layoutName]
  );

  const handleKeyboardEnter = useCallback(() => {
    if (activeInput === 'coupon') {
      handleApplyCoupon();
    } else if (activeInput === 'modal-coupon') {
      handleModalApplyCoupon();
    }
  }, [activeInput, handleApplyCoupon, handleModalApplyCoupon]);

  const handleKeyboardBack = useCallback(() => {
    // Apply also when pressing Back
    if (activeInput === 'coupon') {
      handleApplyCoupon();
    } else if (activeInput === 'modal-coupon') {
      handleModalApplyCoupon();
    }
    setKeyboardVisible(false);
    setActiveInput(null);
    setLayoutName('default');
  }, [activeInput, handleApplyCoupon, handleModalApplyCoupon]);

  const handleKeyboardHide = useCallback(() => {
    // Apply also when hiding
    if (activeInput === 'coupon') {
      handleApplyCoupon();
    } else if (activeInput === 'modal-coupon') {
      handleModalApplyCoupon();
    }
    setKeyboardVisible(false);
    setActiveInput(null);
    setLayoutName('default');
  }, [activeInput, handleApplyCoupon, handleModalApplyCoupon]);

  const handleCouponInputFocus = useCallback(() => {
    setActiveInput('coupon');
    setKeyboardVisible(true);
    // Hide numeric keyboard when coupon is focused
    setNumericKeyboardVisible(false);
    setMobileInputActive(false);
  }, []);

  const handleNumericKeyboardHide = useCallback(() => {
    handleApplyMobile(); // apply when hiding
    setNumericKeyboardVisible(false);
    setMobileInputActive(false);
  }, [handleApplyMobile]);

  const handleNumericKeyboardBack = useCallback(() => {
    handleApplyMobile(); // apply when pressing back
    setNumericKeyboardVisible(false);
    setMobileInputActive(false);
  }, [handleApplyMobile]);

  const handleMobileInputFocus = useCallback(() => {
    if (!isMobileApplied) {
      setMobileInputActive(true);
      setNumericKeyboardVisible(true);
      // Hide coupon keyboard when mobile is focused
      setKeyboardVisible(false);
      setActiveInput(null);
    }
  }, [isMobileApplied]);

  const onApplyMembershipClick = async () => {
    const currentCustomer = await getCurrentCustomer();

    if (currentCustomer) {
      handleCustomerLoaded(currentCustomer);
    }
  };

  const openScanMembershipBarcodeModal = () => {
    setIsShowScanMembershipBarcodeModal(true);
  };

  return (
    <div
      className="flex flex-col bg-alhatab-surface-muted w-full h-screen"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      <KioskHeader />

      {/* Main Content */}
      <div
        className="flex flex-1 items-stretch overflow-hidden gap-2.5 max-[870px]:flex-col"
        style={{ width: '100%' }}
      >
        {/* Left Panel - Payment Terminal */}
        <div
          className="flex flex-col flex-1 p-2.5 pb-0 pl-2.5 mb-2.5 max-[870px]:mb-0 max-[870px]:max-h-[400px]"
          style={{ width: '100%', minWidth: '320px' }}
        >
          <div
            className="flex flex-col flex-1 p-6 border border-alhatab-stroke-strong bg-alhatab-surface-base rounded max-[870px]:p-3"
            style={{ border: '1px solid rgba(212, 213, 214, 1)' }}
          >
            <div className="flex flex-col justify-center items-center gap-6 flex-1 bg-[rgba(212,213,214,0.2)] rounded min-h-[300px] p-6 max-[870px]:min-h-[200px] max-[870px]:p-3 max-[870px]:gap-3">
              {/* Payment Terminal Illustration */}
              <div className="flex flex-col justify-center items-center w-[300px]">
                <img
                  src={getAssetUrl('terminal.png')}
                  alt="Payment Terminal"
                  className="w-[200px] h-[200px] object-contain"
                />
              </div>

              {/* Payment Instructions */}
              <div className="flex flex-col items-center gap-2 self-stretch p-5 max-[870px]:p-3">
                <h1
                  className={`text-alhatab-text-quantity text-center ${languageFontClass} font-bold text-[36px] leading-10 max-[870px]:text-[28px] max-[870px]:leading-8`}
                >
                  {isRTL ? 'من فضلك ادفع الآن' : 'Please pay now'}
                </h1>
                <p
                  className={`text-alhatab-text-quantity text-center ${languageFontClass} text-[24px] leading-10 max-[870px]:text-[18px] max-[870px]:leading-6`}
                >
                  {isRTL ? (
                    <>
                      انقر على بطاقتك أو هاتفك، ثم أدخل بطاقتك،
                      <br />
                      أو ادفع باستخدام ابل باي.
                    </>
                  ) : (
                    <>
                      Tap your card or phone, insert your card, <br />
                      or pay with Apple Pay.
                    </>
                  )}
                </p>
              </div>

              {/* Payment Method Icons */}
              <div className="flex items-center gap-6 max-[870px]:gap-3 max-[870px]:flex-wrap max-[870px]:justify-center">
                {/* Apple Pay */}
                <div className="w-[60px] h-[40px] rounded-[10px] bg-white flex items-center justify-center border border-gray-200 max-[870px]:w-[50px] max-[870px]:h-[32px]">
                  <img
                    src={getAssetUrl('apple_pay.webp')}
                    alt="Apple Pay"
                    className="w-[60px] h-[40px] object-contain"
                  />
                </div>

                {/* American Express */}
                <div className="w-[60px] h-[40px] rounded-[10px] bg-white flex items-center justify-center">
                  <img
                    src={getAssetUrl('american_express.webp')}
                    alt="AMEX"
                    className="w-[60px] h-[40px] object-contain"
                  />
                </div>

                {/* mada */}
                <div className="w-[60px] h-[40px] rounded-[10px] bg-white flex items-center justify-center border border-gray-200">
                  <img
                    src={getAssetUrl('mada_pay.webp')}
                    alt="mada"
                    className="w-[60px] h-[40px] object-contain"
                  />
                </div>

                {/* VISA */}
                <div className="w-[60px] h-[40px] rounded-[10px] bg-white flex items-center justify-center border border-gray-200">
                  <img
                    src={getAssetUrl('visa.webp')}
                    alt="VISA"
                    className="w-[60px] h-[40px] object-contain"
                  />
                </div>

                {/* Mastercard */}
                <div className="w-[60px] h-[40px] rounded-[10px] bg-white flex items-center justify-center border border-gray-200">
                  <img
                    src={getAssetUrl('mastercard.webp')}
                    alt="Mastercard"
                    className="w-[60px] h-[40px] object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Rewards & Summary */}
        <div
          className="flex flex-col flex-1 min-h-0 max-[870px]:flex-none max-[870px]:h-auto"
          style={{ width: '100%' }}
        >
          <div
            className="flex flex-col justify-between items-center flex-1 min-h-0 overflow-y-auto bg-white max-[870px]:flex-none max-[870px]:gap-6"
            style={{ padding: '24px 24px 12px' }}
          >
            {/* Al Hatab Rewards Section */}
            <div className="flex flex-col justify-between items-center self-stretch h-auto gap-[14px] flex-grow-0">
              <h2
                className={`text-alhatab-text-quantity text-center ${languageFontClass} font-bold text-[24px] leading-12 self-stretch`}
                style={{ width: '100%' }}
              >
                {isRTL
                  ? 'أضف عضوية مكافآت الحطب الخاصة بك'
                  : 'Add your Al Hatab Rewards Membership'}
              </h2>

              {/* Mobile Number Input */}
              <div className="flex flex-col items-center gap-2 self-stretch">
                <div className="flex flex-col items-center self-stretch">
                  <label
                    className={`text-alhatab-text-quantity ${languageFontClass} font-bold text-[18px] leading-7 self-stretch`}
                  >
                    {isRTL ? 'أضف رقم هاتفك المحمول' : 'Add your Mobile Number'}
                  </label>
                </div>
                <div className="flex items-start gap-3 self-stretch">
                  <div
                    className="relative flex flex-1 items-center gap-0"
                    style={{
                      backgroundColor:
                        isMobileNotFound && !isMobileApplied
                          ? 'rgba(255,200,200,0.3)'
                          : 'rgba(212,213,214,0.5)',
                      border: '1px solid #D4D5D6',
                      borderRadius: '4px'
                    }}
                    dir="ltr"
                  >
                    {/* Country Code Dropdown */}
                    <div className="country-code-dropdown relative flex items-center gap-2 px-2 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          !isMobileApplied &&
                          setIsCountryDropdownOpen(!isCountryDropdownOpen)
                        }
                        disabled={isMobileApplied}
                        className="flex items-center gap-0"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          outline: 'none',
                          cursor: isMobileApplied ? 'default' : 'pointer',
                          padding: 0
                        }}
                      >
                        {selectedCountryCode && (
                          <div
                            key={selectedCountryCode.code}
                            className="flex items-center justify-center rounded overflow-hidden"
                            style={{
                              backgroundColor: '#E8F5E9',
                              width: '40px',
                              height: '27px'
                            }}
                          >
                            <img
                              src={getAssetUrl(selectedCountryCode.icon)}
                              alt={selectedCountryCode.country}
                              className="w-[40px] h-[27px] object-contain flex-shrink"
                            />
                          </div>
                        )}

                        {/* Dropdown Arrow */}
                        {isCountryDropdownOpen ? (
                          <ChevronUp />
                        ) : (
                          <ChevronDown />
                        )}
                      </button>

                      {/* Dropdown Menu */}
                      {isCountryDropdownOpen && !isMobileApplied && (
                        <div
                          className="absolute top-full left-0 mt-1 bg-white rounded shadow-lg z-50"
                          style={{
                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                            minWidth: '100px'
                          }}
                        >
                          {COUNTRY_CODES.map((code) => (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCountryCode(code);
                                setIsCountryDropdownOpen(false);
                              }}
                              className="flex items-center gap-3 w-full px-4 py-3 hover:bg-gray-100 transition-colors"
                              style={{
                                border: 'none',
                                cursor: 'pointer'
                              }}
                            >
                              <div
                                className="flex items-center justify-center w-8 h-6 rounded overflow-hidden"
                                style={{ backgroundColor: '#E8F5E9' }}
                              >
                                <img
                                  src={getAssetUrl(code.icon)}
                                  alt={code.country}
                                  className="w-[40px] h-[27px] object-contain flex-shrink"
                                />
                              </div>
                              <span
                                className={`text-[#101820] ${languageFontClass} text-[18px] font-normal`}
                                style={{ direction: 'ltr' }}
                              >
                                {code.code}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Country Code Display */}
                    <span
                      className={`text-[#101820] ${languageFontClass} text-[24px] font-normal`}
                      style={{ direction: 'ltr' }}
                    >
                      {selectedCountryCode.code}
                    </span>

                    <input
                      ref={mobileInputRef}
                      type="tel"
                      value={
                        isMobileApplied ? appliedMobileNumber : mobileNumber
                      }
                      onChange={(e) =>
                        !isMobileApplied &&
                        handleMobileNumberChange(e.target.value)
                      }
                      onFocus={
                        !isMobileApplied ? handleMobileInputFocus : undefined
                      }
                      maxLength={9}
                      placeholder={'5XXXXXXXX'}
                      readOnly={isMobileApplied}
                      className={`flex w-full py-[14px] px-2 pr-4 rounded text-[#101820] ${languageFontClass} text-[24px] placeholder:text-[rgba(16,24,32,0.5)] focus:outline-none transition-all duration-150 ease-in-out`}
                      style={{
                        outline: 'none',
                        WebkitAppearance: 'none',
                        appearance: 'none',
                        border: 'none',
                        backgroundColor:
                          isMobileNotFound && !isMobileApplied
                            ? 'rgba(255,200,200,0.05)'
                            : 'rgba(212, 213, 214, 0.05)',
                        color: 'rgb(16,24,32)',
                        direction: 'ltr',
                        unicodeBidi: 'embed'
                      }}
                    />
                    {isMobileApplied && (
                      <div
                        className={`absolute right-3 top-1/2 transform -translate-y-1/2`}
                      >
                        <CheckIcon />
                      </div>
                    )}
                  </div>
                  {isMobileApplied ? (
                    <button
                      onClick={handleDeleteMobile}
                      className={`flex py-[14px] px-8 rounded text-white ${languageFontClass} text-[24px] bg-[#BB271D] active:bg-[#BB271D]/90 active:scale-95 transition-all duration-150 ease-in-out h-auto self-stretch`}
                      style={{
                        border: 'none',
                        outline: 'none',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '44px',
                        minWidth: '120px'
                      }}
                    >
                      <TrashIcon />
                    </button>
                  ) : (
                    <button
                      onClick={handleApplyMobile}
                      disabled={!mobileNumber.trim()}
                      className={`flex py-[14px] px-8 rounded text-white ${languageFontClass} text-[24px] transition-all duration-150 ease-in-out h-auto self-stretch ${
                        mobileNumber.trim()
                          ? 'bg-[#47701F] active:bg-[#47701F]/90 active:scale-95'
                          : 'bg-[#96B07C] cursor-not-allowed'
                      }`}
                      style={{
                        border: 'none',
                        outline: 'none',
                        height: '44px',
                        minWidth: '120px'
                      }}
                    >
                      {t(language, 'Apply') || 'Apply'}
                    </button>
                  )}
                </div>
                {isMobileNotFound && !isMobileApplied && (
                  <div
                    className={`text-red-500 ${languageFontClass} font-bold text-[18px] leading-7 self-stretch`}
                  >
                    {t(language, 'membershipNotFound')
                      ? `${t(language, 'membershipNotFound')} rewards.alhatab.com.sa`
                      : 'Membership not found'}
                  </div>
                )}
              </div>

              {!!state.posCart && !state.posCart.CustomerId && (
                <p
                  className={`text-alhatab-text-default text-[#101820] ${languageFontClass} text-[18px] leading-7 m-0`}
                >
                  {t(language, 'or')}{' '}
                  <button
                    type="button"
                    onClick={openScanMembershipBarcodeModal}
                    className="font-medium text-[#101820] underline underline-offset-4 hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
                  >
                    {t(language, 'clickHere')}
                  </button>{' '}
                  {t(language, 'scanYourMembershipBarcode')}
                </p>
              )}

              {/* Coupon Code Input */}
              <div className="flex flex-col items-center gap-2 self-stretch">
                <label
                  className={`text-alhatab-text-quantity ${languageFontClass} font-bold text-[18px] leading-7 self-stretch`}
                >
                  {isRTL ? 'أضف رمز القسيمة' : 'Add Coupon Code'}
                </label>
                <div className="flex items-start gap-3 self-stretch h-auto flex-grow-0">
                  <div
                    className="relative flex flex-1"
                    onPointerDown={() => setCouponIsPressed(true)}
                    onPointerUp={() => setCouponIsPressed(false)}
                    onPointerCancel={() => setCouponIsPressed(false)}
                    onPointerLeave={() => setCouponIsPressed(false)}
                  >
                    <input
                      ref={couponInputRef}
                      type="text"
                      value={isCouponApplied ? appliedCouponCode : couponCode}
                      onChange={(e) =>
                        !isCouponApplied &&
                        handleCouponCodeChange(e.target.value)
                      }
                      onFocus={
                        !isCouponApplied ? handleCouponInputFocus : undefined
                      }
                      placeholder={
                        t(language, 'addCouponCodePlaceholder') ||
                        'Add coupon code'
                      }
                      readOnly={isCouponApplied}
                      className={`flex w-full py-[14px] px-6 ${isRTL ? 'pl-12' : 'pr-12'} rounded text-[#101820] ${languageFontClass} text-[24px] placeholder:text-[rgba(16,24,32,0.5)] focus:outline-none transition-all duration-150 ease-in-out`}
                      style={{
                        outline: 'none',
                        boxShadow: couponIsPressed
                          ? 'none'
                          : 'inset 0 0 0 1px rgba(212,213,214,1)',
                        WebkitAppearance: 'none',
                        appearance: 'none',
                        border: 'none',
                        backgroundColor: couponIsPressed
                          ? '#F4F6F6'
                          : isCouponNotFound && !isCouponApplied
                            ? 'rgba(255,200,200,0.5)'
                            : 'rgba(212,213,214,0.5)',
                        color: 'rgb(16,24,32)'
                      }}
                    />
                    {isCouponApplied && (
                      <div
                        className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 transform -translate-y-1/2`}
                      >
                        <CheckIcon />
                      </div>
                    )}
                  </div>
                  {isCouponApplied ? (
                    <button
                      onClick={handleDeleteCoupon}
                      className={`flex py-[14px] px-8 rounded text-white ${languageFontClass} text-[24px] bg-[#BB271D] active:bg-[#BB271D]/90 active:scale-95 transition-all duration-150 ease-in-out h-auto self-stretch`}
                      style={{
                        border: 'none',
                        outline: 'none',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '44px',
                        minWidth: '120px'
                      }}
                    >
                      <TrashIcon />
                    </button>
                  ) : (
                    <button
                      onClick={handleApplyCoupon}
                      disabled={!couponCode.trim()}
                      className={`flex py-[14px] px-8 rounded text-white ${languageFontClass} text-[24px] transition-all duration-150 ease-in-out h-auto self-stretch ${
                        couponCode.trim()
                          ? 'bg-[#47701F] active:bg-[#47701F]/90 active:scale-95'
                          : 'bg-[#96B07C] cursor-not-allowed'
                      }`}
                      style={{
                        border: 'none',
                        outline: 'none',
                        height: '44px',
                        minWidth: '120px'
                      }}
                    >
                      {t(language, 'Apply') || 'Apply'}
                    </button>
                  )}
                </div>
                {isCouponApplied && (
                  <div
                    className={`text-[#8D8D8C] ${languageFontClass} font-bold text-[18px] leading-7 self-stretch`}
                  >
                    {isRTL ? 'تم تطبيق القسيمة' : 'Coupon Applied'}
                  </div>
                )}
                {isCouponNotFound && !isCouponApplied && (
                  <div
                    className={`text-red-500 ${languageFontClass} font-bold text-[18px] leading-7 self-stretch`}
                  >
                    {isRTL ? 'القسيمة غير موجودة' : 'Coupon not found'}
                  </div>
                )}
                {isCouponNotAdded && !isCouponApplied && (
                  <div
                    className={`text-gray-500 ${languageFontClass} font-bold text-[18px] leading-7 self-stretch`}
                  >
                    {isRTL ? 'لم تتم إضافة القسيمة' : 'Coupon not added'}
                  </div>
                )}
              </div>
            </div>

            {/* Purchase Summary */}
            <div className="flex flex-col justify-end items-center gap-3 self-stretch">
              {/* Subtotal */}
              <div className="flex justify-between items-center self-stretch">
                <span
                  className={`text-alhatab-text-muted ${languageFontClass} text-[28px] leading-8`}
                >
                  {t(language, 'subtotal')?.toUpperCase() || 'SUBTOTAL'}
                </span>
                <div className="flex items-center gap-3">
                  <Price
                    amount={state.posCart?.SubtotalAmountWithoutTax || 0}
                    size="small"
                    className={`text-alhatab-text-default ${languageFontClass} font-bold text-[28px] leading-8`}
                  />
                </div>
              </div>

              {/* Tax */}
              <div className="flex justify-between items-center self-stretch">
                <span
                  className={`text-alhatab-text-muted ${languageFontClass} text-[28px] leading-8`}
                >
                  {t(language, 'tax')?.toUpperCase() || 'TAX'}
                </span>
                <div className="flex items-center gap-3">
                  <Price
                    amount={state.posCart?.TaxAmount || 0}
                    size="small"
                    className={`text-alhatab-text-default ${languageFontClass} font-bold text-[28px] leading-8`}
                  />
                </div>
              </div>

              {/* Discounts */}
              <div className="flex justify-between items-center self-stretch">
                <span
                  className={`text-alhatab-text-muted ${languageFontClass} text-[28px] leading-8`}
                >
                  {t(language, 'discounts')?.toUpperCase() || 'DISCOUNTS'}
                </span>
                <div className="flex items-center gap-3">
                  <Price
                    amount={state.posCart?.DiscountAmount || 0}
                    size="small"
                    className={`text-alhatab-text-default ${languageFontClass} font-bold text-[28px] leading-8`}
                  />
                </div>
              </div>

              {/* Total Amount Due */}
              <div
                className="flex pt-4 justify-between items-center self-stretch"
                style={{ borderTop: '1px solid rgba(212,213,214,1)' }}
              >
                <span
                  className={`text-alhatab-text-default ${languageFontClass} font-bold text-[28px] leading-6`}
                >
                  {t(language, 'totalAmountDue')?.toUpperCase() ||
                    'TOTAL AMOUNT DUE'}
                </span>
                <div className="flex items-center gap-3">
                  <Price
                    amount={state.posCart?.TotalAmount || 0}
                    size="large"
                    className={`text-alhatab-text-default ${languageFontClass} font-bold text-[34px] leading-[34px]`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div
            className="flex p-3 items-start gap-3 self-stretch bg-white flex-shrink-0"
            style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
          >
            {/* Back Button */}
            <button
              onClick={handleBack}
              className="flex p-2.5 justify-center items-center gap-2.5 rounded bg-[rgba(71,112,31,0.2)] active:bg-[rgba(71,112,31,0.4)] active:scale-95 transition-all duration-150 ease-in-out"
              style={{ border: 'none', outline: 'none' }}
            >
              <ArrowLeftIcon className="w-12 h-12" />
              <span
                className={`text-alhatab-text-default ${languageFontClass} font-bold text-[26px] leading-6`}
              >
                {t(language, 'back') || 'Back'}
              </span>
            </button>

            {/* Pay Button */}
            <button
              onClick={handlePay}
              disabled={isPaymentLoading}
              className={`flex flex-1 p-4 px-3 justify-between items-center self-stretch rounded transition-all duration-150 ease-in-out ${
                isPaymentLoading
                  ? 'bg-[#96B07C] cursor-not-allowed'
                  : 'bg-[#47701F] active:bg-[#47701F]/95 active:scale-95'
              }`}
              style={{ border: 'none', outline: 'none' }}
            >
              {isRTL ? (
                <>
                  <div className="flex items-center gap-2">
                    <div className="flex w-9 h-9 flex-col justify-center items-start flex-shrink-0">
                      <CurrencyWhiteIcon className="w-9 h-9" />
                    </div>
                    <span
                      className={`text-white text-center ${languageFontClass} font-bold text-[36px] leading-9`}
                    >
                      {(state.posCart?.TotalAmount || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {isPaymentLoading && (
                      <div className="animate-spin h-6 w-6 border-2 border-white border-t-transparent rounded-full"></div>
                    )}
                    <span
                      className={`text-white text-center ${languageFontClass} font-bold text-[36px] leading-9`}
                    >
                      {isPaymentLoading
                        ? isRTL
                          ? 'جارٍ المعالجة'
                          : 'Processing...'
                        : t(language, 'pay') || 'Pay'}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    {isPaymentLoading && (
                      <div className="animate-spin h-6 w-6 border-2 border-white border-t-transparent rounded-full"></div>
                    )}
                    <span
                      className={`text-white text-center ${languageFontClass} font-bold text-[36px] leading-9`}
                    >
                      {isPaymentLoading
                        ? isRTL
                          ? 'جارٍ المعالجة'
                          : 'Processing...'
                        : t(language, 'pay') || 'Pay'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex w-9 h-9 flex-col justify-center items-start flex-shrink-0">
                      <CurrencyWhiteIcon className="w-9 h-9" />
                    </div>
                    <span
                      className={`text-white text-center ${languageFontClass} font-bold text-[36px] leading-9`}
                    >
                      {(state.posCart?.TotalAmount || 0).toFixed(2)}
                    </span>
                  </div>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Coupon Code Keyboard */}
      {keyboardVisible && activeInput && (
        <>
          {/* Click outside overlay: hides keyboard when user clicks anywhere outside the keyboard */}
          <div
            onMouseDown={(e) => {
              if (e.target !== e.currentTarget) return;
              const overlay = e.currentTarget as HTMLDivElement;
              // Temporarily disable pointer events to detect underlying element
              overlay.style.pointerEvents = 'none';
              const el = document.elementFromPoint(
                e.clientX,
                e.clientY
              ) as Element | null;
              overlay.style.pointerEvents = 'auto';

              const btn = el ? el.closest('button') : null;
              const isApply =
                btn && btn.textContent && btn.textContent.trim() === 'Apply';

              if (isApply) {
                // If an Apply button under the overlay was clicked, trigger the appropriate apply handler
                if (activeInput === 'coupon') {
                  handleApplyCoupon();
                } else if (activeInput === 'modal-coupon') {
                  handleModalApplyCoupon();
                }
              } else {
                if (activeInput === 'coupon') {
                  handleApplyCoupon();
                } else if (activeInput === 'modal-coupon') {
                  handleModalApplyCoupon();
                }
              }
              // Always hide keyboard after click outside
              setKeyboardVisible(false);
              setActiveInput(null);
            }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 999,
              background: 'transparent'
            }}
          />
          <SearchKeyboard
            onKeyPress={handleKeyPress}
            onEnter={handleKeyboardEnter}
            layoutName={layoutName}
            inputValue={activeInput === 'coupon' ? couponCode : modalCouponCode}
            onBack={handleKeyboardBack}
            onHide={handleKeyboardHide}
            showHideButton={true}
            showBackButton={false}
          />
        </>
      )}

      {/* Numeric Keyboard for Mobile Number */}
      {numericKeyboardVisible && (
        <div
          onMouseDown={(e) => {
            if (e.target !== e.currentTarget) return;

            // Apply mobile number if currently being entered
            if (mobileInputActive && mobileNumber.trim()) {
              handleApplyMobile();
            } else {
              setIsMobileNotFound(false);
            }
            setNumericKeyboardVisible(false);
            setMobileInputActive(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 998, // just under the keyboard if needed
            background: 'transparent'
          }}
        />
      )}
      <Keyboard
        ref={
          mobileInputRef as LegacyRef<MutableRefObject<HTMLInputElement | null>>
        }
        maxLength={15}
        isNumeric
        keyboardVisible={numericKeyboardVisible}
        showHideButton
        onApplyClick={handleApplyMobile}
        onBackClick={handleNumericKeyboardBack}
        setInputValue={setMobileNumber}
        setKeyboardVisible={handleNumericKeyboardHide}
        inputValue={mobileNumber}
      />

      {isShowScanMembershipBarcodeModal && (
        <ScanMembershipBarcodeModal
          onApplyMembershipClick={onApplyMembershipClick}
          onDeleteMembershipClick={handleDeleteMobile}
          onCloseClick={() => setIsShowScanMembershipBarcodeModal(false)}
        />
      )}
    </div>
  );
}
