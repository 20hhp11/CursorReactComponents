import { useLocation } from 'react-router-dom';

import { ProxyEntities } from 'PosApi/Entities';
import { usePosStateManager } from '../contexts/PosStateManagerContext';
import BasketIcon from '../icons/BasketIcon';
import CartIcon from '../icons/CartIcon';
import MinusIcon from '../icons/MinusIcon';
import PlusIcon from '../icons/PlusIcon';
import Price from './Price';
import CurrencyWhiteIcon from '../icons/CurrencyWhiteIcon';
import { getLocalizedProductNameFromCartLine } from '../helpers/getLocalizedProductName';
import { useTranslation } from '../hooks/useTranslation';
import { CustomEvents } from '../../../Constants/CustomEvents';
import { useLanguage } from '../contexts/LanguageContext';
import Discount from './Discount';

export default function CartPanel() {
  const { language } = useLanguage();
  const { t, languageFontClass, isRTL } = useTranslation(language);

  const location = useLocation();
  const { state, callBusinessFlow, setSelectedCartLine } = usePosStateManager();
  const isHomePage = location.pathname === '/kiosk';

  const activeCartLines =
    state.posCart?.CartLines?.filter(
      (cartLine) => cartLine?.IsVoided === false
    ) ?? [];
  const hasCartItems = activeCartLines.length > 0;

  const handleQuantityChange = async (
    item: ProxyEntities.CartLine,
    quantityChangeEvent: CustomEvents
  ) => {
    if (!isHomePage) {
      // Only allow quantity changes on home page
      return;
    }

    if (
      quantityChangeEvent !== CustomEvents.CartLineQtyIncrease &&
      quantityChangeEvent !== CustomEvents.CartLineQtyDecrease
    ) {
      // Protect from wrong event call
      return;
    }

    const cartLineId = item.LineId;
    const currentQuantity = item.Quantity || 0;

    if (!cartLineId) {
      console.warn('No cart line ID found for item:', item);
      return;
    }

    try {
      await callBusinessFlow({
        event: quantityChangeEvent,
        params: {
          input: {
            param1: cartLineId,
            param2: currentQuantity.toString(),
            param3: '',
            param4: '',
            param5: ''
          }
        },
        setBlocked: true
      });
    } catch (error) {
      console.error('Failed to update cart line quantity:', error);
    }
  };

  const handlePay = () => {
    if (hasCartItems) {
      callBusinessFlow({ event: CustomEvents.PaymentConfirmAction });
    }
  };

  return (
    <div
      className="flex w-full h-full flex-col items-start bg-white"
      style={{ direction: isRTL ? 'rtl' : 'ltr' }}
    >
      {/* Cart Title */}
      <div
        className="flex p-3 flex-col items-start gap-4 self-stretch"
        style={{
          borderBottom: '1px solid #D4D5D6',
          direction: isRTL ? 'rtl' : 'ltr'
        }}
      >
        <div
          className="flex items-center gap-3 self-stretch"
          style={{
            flexDirection: isRTL ? 'row-reverse' : 'row',
            justifyContent: isRTL ? 'flex-end' : 'flex-start',
            textAlign: isRTL ? 'right' : 'left'
          }}
        >
          <div
            className="flex w-6 h-6 flex-col justify-center"
            style={{
              alignItems: isRTL ? 'flex-end' : 'flex-start',
              order: isRTL ? 2 : 0
            }}
          >
            <CartIcon />
          </div>
          <span
            className={`text-[#101820] ${languageFontClass} text-[26px] font-bold leading-7`}
            style={{ whiteSpace: 'pre-wrap', order: isRTL ? 1 : 0 }}
          >
            {t(language, 'cart') || 'Cart'}
          </span>
        </div>
      </div>

      {/* Cart Items Area - Flexible space with internal scrolling */}
      <div
        className="flex-1 w-full overflow-y-auto min-h-0"
        style={{ height: 'auto', direction: isRTL ? 'rtl' : 'ltr' }}
      >
        {!activeCartLines?.length ? (
          <div className="flex-1" />
        ) : (
          <div
            className="space-y-0"
            style={{ direction: isRTL ? 'rtl' : 'ltr' }}
          >
            {activeCartLines.map((cartLine, index) => {
              const isSelectedCartLine =
                cartLine.LineId === state.selectedCartLine?.LineId;

              return (
                <div
                  key={`${cartLine.LineId || index}-${cartLine.ProductId || 'default'}`}
                  className="flex p-3 flex-col gap-3 border-b border-alhatab-stroke-strong/50"
                  style={{
                    direction: isRTL ? 'rtl' : 'ltr',
                    backgroundColor: isSelectedCartLine
                      ? '#4E801F1A'
                      : undefined
                  }}
                  onClick={() => setSelectedCartLine(cartLine)}
                >
                  {/* Product Info */}
                  <div className="flex flex-col gap-1.5">
                    <div
                      className={`text-alhatab-text-default ${languageFontClass} text-[24px] leading-normal`}
                    >
                      {getLocalizedProductNameFromCartLine(cartLine, language)}
                    </div>
                    <Discount cartLine={cartLine} />
                    <div
                      className={`text-alhatab-text-muted ${languageFontClass} text-[14px] leading-4"`}
                    >
                      {cartLine.ItemId || ''}
                    </div>
                  </div>

                  {/* Quantity and Price Controls */}
                  <div className="flex items-center gap-2">
                    {/* Quantity Controls */}
                    <div className="flex-auto">
                      <div
                        className="flex justify-center items-center rounded-sm w-fit"
                        style={{
                          direction: 'ltr',
                          flexDirection: 'row',
                          borderRadius: '2px'
                        }}
                      >
                        {(cartLine.Quantity || 0) > 1 ? (
                          <button
                            onClick={() =>
                              handleQuantityChange(
                                cartLine,
                                CustomEvents.CartLineQtyDecrease
                              )
                            }
                            disabled={!isHomePage}
                            className={`flex w-11 h-11 p-1 justify-center items-center bg-alhatab-stroke-strong transition-all duration-150 ease-in-out ${isHomePage ? 'active:bg-alhatab-stroke-strong/80 active:scale-95' : 'opacity-50 cursor-not-allowed'}`}
                            style={{ border: 'none', outline: 'none' }}
                            aria-label="Decrease quantity"
                          >
                            <MinusIcon className="w-6 h-6" />
                          </button>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQuantityChange(
                                cartLine,
                                CustomEvents.CartLineQtyDecrease
                              );
                            }}
                            disabled={!isHomePage}
                            className={`flex w-11 h-11 p-0 justify-center items-center bg-alhatab-stroke-strong transition-all duration-150 ease-in-out ${isHomePage ? 'active:bg-alhatab-stroke-strong/80 active:scale-95' : 'opacity-50 cursor-not-allowed'}`}
                            style={{ border: 'none', outline: 'none' }}
                            aria-label="Remove item"
                          >
                            <BasketIcon className="w-6 h-6" />
                          </button>
                        )}
                        <div className="flex w-11 h-11 min-w-8 px-3 justify-center items-center bg-alhatab-stroke-strong/30">
                          <span
                            className={`text-alhatab-text-quantity ${languageFontClass} font-bold text-[18px] leading-5`}
                          >
                            {cartLine.Quantity || 0}
                          </span>
                        </div>
                        <button
                          onClick={() =>
                            handleQuantityChange(
                              cartLine,
                              CustomEvents.CartLineQtyIncrease
                            )
                          }
                          disabled={!isHomePage}
                          className={`flex w-11 h-11 p-1 justify-center items-center bg-alhatab-stroke-strong transition-all duration-150 ease-in-out ${isHomePage ? 'active:bg-alhatab-stroke-strong/80 active:scale-95' : 'opacity-50 cursor-not-allowed'}`}
                          style={{ border: 'none', outline: 'none' }}
                        >
                          <PlusIcon className="w-6 h-6" />
                        </button>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="flex-auto text-right">
                      <div
                        className={`text-alhatab-text-default ${languageFontClass} text-[26px] leading-5`}
                        style={{ fontWeight: 400, direction: 'ltr' }}
                      >
                        {(cartLine.Price || 0).toFixed(2)}
                      </div>
                    </div>
                    <div className="text-right" style={{ flex: '1 1 90px' }}>
                      <Price
                        amount={
                          (cartLine.Price || 0) * (cartLine.Quantity || 0)
                        }
                        size="small"
                        className={`text-alhatab-text-default ${languageFontClass} font-bold text-[26px] leading-5`}
                        showIcon={false}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cart Summary - Fixed at bottom */}
      <div
        className="flex p-3 flex-col justify-between items-start self-stretch bg-white"
        style={{
          borderTop: '1px solid #D4D5D6',
          background:
            'linear-gradient(0deg, rgba(212, 213, 214, 0.10) 0%, rgba(212, 213, 214, 0.10) 100%), #FFF',
          height: 'auto',
          flexGrow: 0,
          gap: '20px',
          padding: '12px'
        }}
      >
        <div className="flex flex-col items-start gap-3 self-stretch">
          {/* Subtotal */}
          <div className="flex justify-between items-center self-stretch">
            <div className="flex flex-col items-start">
              <span
                className={`text-[#7D8185] ${languageFontClass} text-[18px] font-normal leading-5`}
              >
                {t(language, 'subtotal')?.toUpperCase() || 'SUBTOTAL'}
              </span>
            </div>
            <div className="flex items-center">
              <Price
                amount={state.posCart?.SubtotalAmountWithoutTax || 0}
                size="small"
                className={`text-[#284734] text-right ${languageFontClass} text-[20px] font-bold leading-5`}
              />
            </div>
          </div>

          {/* Tax */}
          <div className="flex justify-between items-center self-stretch">
            <div className="flex flex-col items-start">
              <span
                className={`text-[#7D8185] ${languageFontClass} text-[18px] font-normal leading-5`}
              >
                {t(language, 'tax')?.toUpperCase() || 'TAX'}
              </span>
            </div>
            <div className="flex items-center">
              <Price
                amount={state.posCart?.TaxAmount || 0}
                size="small"
                className={`text-[#284734] ${languageFontClass} text-[18px] font-bold leading-5`}
              />
            </div>
          </div>

          {/* Discounts */}
          <div className="flex justify-between items-center self-stretch">
            <div className="flex flex-col items-start">
              <span
                className={`text-[#7D8185] ${languageFontClass} text-[18px] font-normal leading-5`}
              >
                {t(language, 'discounts')?.toUpperCase() || 'DISCOUNTS'}
              </span>
            </div>
            <div className="flex items-center">
              <Price
                amount={state.posCart?.DiscountAmount || 0}
                size="small"
                className={`text-[#284734] text-right ${languageFontClass} text-[20px] font-bold leading-5`}
              />
            </div>
          </div>

          {/* Total Amount Due */}
          <div
            className="flex justify-between items-center self-stretch"
            style={{ borderTop: '1px solid #D4D5D6', paddingTop: '12px' }}
          >
            <div className="flex min-w-[164.08px] flex-col items-start">
              <span
                className={`text-[#284734] ${languageFontClass} text-[18px] font-bold leading-5`}
              >
                {t(language, 'totalAmountDue')?.toUpperCase() ||
                  'TOTAL AMOUNT DUE'}
              </span>
            </div>
            <div className="flex items-center">
              <Price
                amount={state.posCart?.TotalAmount || 0}
                size="small"
                className={`text-[#284734] text-right ${languageFontClass} text-[20px] font-bold leading-5`}
              />
            </div>
          </div>
        </div>

        {/* Pay Button */}
        <button
          onClick={handlePay}
          disabled={!hasCartItems}
          className={`flex px-6 py-4 justify-between items-center self-stretch rounded transition-all duration-150 ease-in-out ${
            hasCartItems
              ? 'bg-[#47701F] active:bg-[#47701F]/95 active:scale-95 cursor-pointer'
              : 'bg-[#96B07C] opacity-50 cursor-not-allowed'
          }`}
          style={{
            border: 'none',
            outline: 'none',
            direction: isRTL ? 'rtl' : 'ltr'
          }}
        >
          <div className="flex flex-col items-center">
            <span
              className={`text-white text-center ${languageFontClass} text-[36px] font-bold leading-9`}
            >
              {t(language, 'pay') || 'Pay'}
            </span>
          </div>
          <div
            className="flex items-center gap-2"
            style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
          >
            <div className="flex w-8 h-8 flex-col justify-center">
              <CurrencyWhiteIcon className="w-8 h-8" />
            </div>
            <span
              className={`text-white text-center ${languageFontClass} text-[36px] font-bold leading-9`}
              style={{ order: isRTL ? '0' : '1' }}
            >
              {(state.posCart?.TotalAmount || 0).toFixed(2)}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}
