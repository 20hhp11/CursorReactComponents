import { useEffect, useState } from 'react';

import { ProxyEntities } from 'PosApi/Entities';
import { getLocalizedProductName } from '../helpers/getLocalizedProductName';
import { useTranslation } from '../hooks/useTranslation';
import { usePosStateManager } from '../contexts/PosStateManagerContext';
import Price from './Price';
import ProductImage from './ProductImage';
import { useLanguage } from '../contexts/LanguageContext';
import Discount from './Discount';

interface ProductDisplayProps {
  cartLine: ProxyEntities.CartLine;
}

export default function ProductDisplay({ cartLine }: ProductDisplayProps) {
  const [product, setProduct] = useState<ProxyEntities.SimpleProduct | null>(
    null
  );

  const { language } = useLanguage();
  const { t, languageFontClass } = useTranslation(language);
  const { getProductById } = usePosStateManager();

  useEffect(() => {
    const fetchProduct = async (productId: number) => {
      const fetchedProduct = await getProductById(productId);

      if (fetchedProduct) {
        setProduct(fetchedProduct);
      }
    };

    if (cartLine.ProductId) {
      fetchProduct(Number(cartLine.ProductId));
    }
  }, [cartLine.ProductId]);

  return (
    <div className="flex flex-col flex-1 w-full min-h-0 overflow-hidden bg-alhatab-surface-base rounded">
      {/* Product Header */}
      <div className="flex justify-start items-center mb-3 flex-shrink-0">
        <div className="flex flex-col gap-3 flex-1">
          <h1
            className={`text-alhatab-text-default ${languageFontClass} font-bold text-[36px] leading-9 m-0 break-words`}
          >
            {getLocalizedProductName(product, language)}
          </h1>
          <Discount cartLine={cartLine} />
          <p
            className={`text-alhatab-text-muted ${languageFontClass} text-[24px] leading-7 m-0`}
          >
            {cartLine.ItemId || ''}
          </p>
        </div>
        <div className="flex items-center gap-6 flex-shrink-0">
          <Price
            amount={cartLine.Price || 0}
            size="large"
            className={`text-alhatab-text-default ${languageFontClass} font-bold text-[48px] leading-9`}
          />
        </div>
      </div>

      {/* Product Image */}
      <div className="flex flex-1 min-h-0 w-full p-6 md:p-12 justify-center items-center rounded bg-alhatab-stroke-strong/20 overflow-hidden">
        {product ? (
          <ProductImage
            className="h-full w-auto mx-auto"
            product={product}
            size="l"
          />
        ) : null}
      </div>
    </div>
  );
}
