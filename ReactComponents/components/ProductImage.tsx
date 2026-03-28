import { useEffect, useState } from 'react';
import { ProxyEntities } from 'PosApi/Entities';

import { usePosStateManager } from '../contexts/PosStateManagerContext';
import { getLocalizedProductName } from '../helpers/getLocalizedProductName';
import { useTranslation } from '../hooks/useTranslation';
import { useLanguage } from '../contexts/LanguageContext';

interface ProductImageProps {
  className?: string;
  product: ProxyEntities.ProductSearchResult | ProxyEntities.SimpleProduct;
  size?: 'l' | 's';
}

const enum ImageState {
  Idle = 'idle',
  LoadingUrl = 'loading-url',
  LoadingBlob = 'loading-blob'
}

export default function ProductImage({
  className = '',
  product,
  size = 's'
}: ProductImageProps) {
  const [currentSrc, setCurrentSrc] = useState<string | undefined>(undefined);
  const [imageState, setImageState] = useState(ImageState.Idle);
  const spinnerSize = size === 'l' ? 'w-10 h-10 ' : 'w-6 h-6';
  const { language } = useLanguage();

  const { getAssetUrl, getProductImageUrl, getProductMediaBlobContent } =
    usePosStateManager();

  const setFallbackImage = () => {
    const fallbackSrc = getAssetUrl('product_placeholder_image.png');

    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    }
  };

  const tryGetMediaBlob = async () => {
    setImageState(ImageState.LoadingBlob);

    try {
      const mediaBlobContent = await getProductMediaBlobContent(product);

      if (mediaBlobContent) {
        setCurrentSrc(mediaBlobContent);
      } else {
        setFallbackImage();
      }
    } catch (error) {
      console.error(`Get product media blob content failed: ${error}`);
      setFallbackImage();
    }
  };

  const tryGetImageUrl = async () => {
    setImageState(ImageState.LoadingUrl);

    try {
      const productImageUrl = await getProductImageUrl(product);

      if (productImageUrl) {
        setCurrentSrc(productImageUrl);
      } else {
        await tryGetMediaBlob();
      }
    } catch (error) {
      console.error(`Get product image URL failed: ${error}`);
      await tryGetMediaBlob();
    }
  };

  const handleOnError = () => {
    switch (imageState) {
      case ImageState.Idle:
        // do nothing
        break;
      case ImageState.LoadingUrl:
        tryGetMediaBlob();
        break;
      case ImageState.LoadingBlob:
        setFallbackImage();
        break;
      default:
        setFallbackImage();
    }
  };

  const handleOnLoad = () => {
    setImageState(ImageState.Idle);
  };

  useEffect(() => {
    setCurrentSrc(undefined);
    setImageState(ImageState.Idle);
    tryGetImageUrl();
  }, [product?.RecordId]);

  return (
    <>
      {(imageState === ImageState.LoadingBlob ||
        imageState === ImageState.LoadingUrl) && (
        <div className="relative">
          <div
            className={`${spinnerSize} border-4 border-alhatab-stroke-strong border-t-alhatab-pay-button rounded-full animate-spin`}
          ></div>
          <div
            className={`${spinnerSize} absolute inset-0 border-4 border-transparent border-b-alhatab-pay-button rounded-full animate-spin animation-delay-150`}
          ></div>
        </div>
      )}
      <img
        src={currentSrc}
        alt={getLocalizedProductName(product, language)}
        className={className}
        onError={handleOnError}
        onLoad={handleOnLoad}
        style={{ display: imageState === ImageState.Idle ? 'block' : 'none' }}
      />
    </>
  );
}
