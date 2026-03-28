import { ProxyEntities } from '../../../DataService/DataServiceEntities.g';
import { useLanguage } from '../contexts/LanguageContext';
import { useTranslation } from '../hooks/useTranslation';
interface DiscountProps {
  cartLine: ProxyEntities.CartLine;
}

export default function Discount({ cartLine }: DiscountProps) {
  const calculateTotalPercentage = (cartLine: ProxyEntities.CartLine) => {
    const totalDiscount = cartLine.DiscountAmount || 0;
    const totalPrice = (cartLine.Price || 0) * (cartLine.Quantity || 0);

    return (totalDiscount / totalPrice) * 100;
  };
  const { language } = useLanguage();
  const { t, languageFontClass } = useTranslation(language);
  if (cartLine.DiscountLines && cartLine.DiscountLines.length > 0) {
    return (
      <div>
        {cartLine.DiscountLines.map((line, index) => (
          <div
            key={index}
            className={`text-alhatab-text-default ${languageFontClass} text-[20px] leading-7 m-0`}
          >
            {line.OfferName || t(language, 'Discount')}:{' '}
            {line.Percentage !== 0
              ? Number(line.EffectivePercentage || 0).toFixed(2) + '%'
              : Number(line.Amount || 0).toFixed(2)}
          </div>
        ))}
        <div
          className={`text-alhatab-text-default ${languageFontClass} text-[20px] leading-7 m-0`}
        >
          {t(language, 'FinalAppliedDiscount')}:{' '}
          {Number(cartLine.DiscountAmount || 0).toFixed(2)} (
          {Number(calculateTotalPercentage(cartLine)).toFixed(2)}%)
        </div>
      </div>
    );
  }
  return null;
}
