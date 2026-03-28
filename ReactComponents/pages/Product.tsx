import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';

import { ProxyEntities } from 'PosApi/Entities';
import { usePosStateManager } from '../contexts/PosStateManagerContext';
import { getLocalizedProductName } from '../helpers';
import { useTranslation } from '../hooks/useTranslation';
import ArrowLeftIcon from '../icons/ArrowLeftIcon';
import MinusIcon from '../icons/MinusIcon';
import PlusIcon from '../icons/PlusIcon';
import ShoppingCartWhiteIcon from '../icons/ShoppingCartWhiteIcon';
import KioskHeader from '../components/KioskHeader';
import Price from '../components/Price';
import ProductImage from '../components/ProductImage';
import { useLanguage } from '../contexts/LanguageContext';

interface ProductSize {
  id: string;
  name: string;
  priceMultiplier: number;
}

export default function Product() {
  const { language } = useLanguage();
  const { t, languageFontClass, isRTL } = useTranslation(language);
  const navigate = useNavigate();
  const location = useLocation();
  const { productId } = useParams<{ productId: string }>();
  const { addProductToCart, getProductById, state } = usePosStateManager();
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Get state from navigation or URL
  const productSearchResult = location.state?.productSearchResult as
    | ProxyEntities.ProductSearchResult
    | undefined;
  const selectedCategory = location.state?.selectedCategory || 'hot-drinks';

  // Product state
  const [product, setProduct] = useState<ProxyEntities.SimpleProduct | null>(
    null
  );
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // UI state - persistent during session
  const [selectedSize, setSelectedSize] = useState<string>('medium');
  const [qty, setQty] = useState<number>(1);

  // Available sizes
  const sizes: ProductSize[] = [
    {
      id: 'small',
      name: t(language, 'small') || 'Small',
      priceMultiplier: 0.8
    },
    {
      id: 'medium',
      name: t(language, 'medium') || 'Medium',
      priceMultiplier: 1.0
    },
    { id: 'large', name: t(language, 'large') || 'Large', priceMultiplier: 1.2 }
  ];

  // Computed values
  const basePrice =
    product?.Price ||
    productSearchResult?.Price ||
    productSearchResult?.BasePrice ||
    0.0;
  const selectedSizeData =
    sizes.find((size) => size.id === selectedSize) || sizes[1];
  const unitPrice = basePrice * selectedSizeData.priceMultiplier;
  const total = unitPrice * qty;

  useEffect(() => {
    const fetchProduct = async () => {
      const recordId =
        productSearchResult?.RecordId ||
        (productId ? parseInt(productId, 10) : null);

      if (recordId) {
        const loadedProduct = await getProductById(recordId);

        if (loadedProduct) {
          setProduct(loadedProduct);
        }
      }
    };

    fetchProduct();
  }, [productSearchResult, productId]);

  // Handlers
  const handleBack = () => {
    navigate(`/catalog/${selectedCategory}`, {
      state: { selectedCategory }
    });
  };

  const handleSizeChange = (sizeId: string) => {
    setSelectedSize(sizeId);
  };

  const handleQuantityChange = (change: number) => {
    setError(null);
    const newQty = qty + change;
    if (newQty >= 1 && newQty <= 99) {
      setQty(newQty);
    }
  };

  const handleAddToCart = async () => {
    setIsAddingToCart(true);
    if (!product) {
      /*setError(
            'Failed to load product information. Please call for assistance.'
          );*/
      console.error('No product information available');
      return;
    }

    setError(null);
    try {
      await addProductToCart(product.RecordId, qty, product);
      navigate('/kiosk');
    } catch (error) {
      /*setError(
            'Failed to add product to cart. Please try again or call for assistance.'
          );*/
      console.error('Failed to add product to cart:', error);
    } finally {
      setIsAddingToCart(false);
    }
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
        className="flex flex-1 items-stretch gap-2.5 overflow-hidden"
        style={{ width: '100%' }}
      >
        {/* Left Panel - Product Image */}
        <div
          className="flex flex-col flex-1 p-2.5 pb-0 pl-2.5 mb-2.5"
          style={{ width: '100%' }}
        >
          <div
            className="flex flex-col flex-1 p-3 border border-alhatab-stroke-strong bg-alhatab-surface-base"
            style={{ border: '1px solid rgba(212, 213, 214, 1)' }}
          >
            <div className="flex min-h-[300px] p-12 justify-center items-center flex-1 overflow-hidden bg-alhatab-stroke-strong/20">
              {isLoadingProduct || !product ? (
                <div className="text-alhatab-text-muted">Loading...</div>
              ) : (
                <ProductImage
                  className="w-full max-full object-cover"
                  product={product}
                  size="l"
                />
              )}
            </div>
          </div>
        </div>

        {/* Right Panel - Product Details */}
        <div
          className="flex flex-col flex-1 p-3 border-l border-alhatab-stroke-strong bg-alhatab-surface-base overflow-y-auto"
          style={{ width: '100%', maxHeight: '100%' }}
        >
          {/* Main Info */}
          <div
            className="flex flex-col w-full border-b border-alhatab-stroke-strong pb-3"
            style={{
              gap: '12px',
              borderBottom: '1px solid rgba(212, 213, 214, 1)'
            }}
          >
            <h1
              className={`text-alhatab-text-default ${languageFontClass} font-bold text-[28px] leading-8`}
              style={{ margin: 0, marginTop: '12px' }}
            >
              {getLocalizedProductName(product, language)}
            </h1>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <Price
                  amount={unitPrice}
                  size="large"
                  className={`text-alhatab-text-default ${languageFontClass} font-bold text-[36px] leading-9`}
                />
              </div>
            </div>
          </div>

          {/* Quantity */}
          <div className="flex flex-col py-2 gap-2 flex-grow-0 h-auto">
            <h2
              className={`text-alhatab-text-default ${languageFontClass} text-[24px] font-medium leading-[30px]`}
            >
              {t(language, 'quantity') || 'Quantity'}
            </h2>
            <div
              className="flex justify-center items-center rounded-sm w-fit"
              style={{ direction: isRTL ? 'ltr' : undefined }}
            >
              <button
                onClick={() => handleQuantityChange(-1)}
                disabled={qty <= 1}
                className={`flex w-11 h-11 p-1 justify-center items-center bg-alhatab-stroke-strong transition-all duration-150 ease-in-out ${
                  qty <= 1
                    ? 'opacity-50 cursor-not-allowed'
                    : 'active:bg-alhatab-stroke-strong/80 active:scale-95'
                }`}
                style={{ border: 'none', outline: 'none' }}
              >
                <MinusIcon className="w-6 h-6" />
              </button>
              <div className="flex w-11 h-11 min-w-8 px-3 justify-center items-center bg-[rgba(212,213,214,0.3)]">
                <span
                  className={`text-alhatab-text-quantity ${languageFontClass} font-bold text-[18px] leading-5`}
                >
                  {qty}
                </span>
              </div>
              <button
                onClick={() => handleQuantityChange(1)}
                disabled={qty >= 99}
                className={`flex w-11 h-11 p-1 justify-center items-center bg-alhatab-stroke-strong transition-all duration-150 ease-in-out ${
                  qty >= 99
                    ? 'opacity-50 cursor-not-allowed'
                    : 'active:bg-alhatab-stroke-strong/80 active:scale-95'
                }`}
                style={{ border: 'none', outline: 'none' }}
              >
                <PlusIcon className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Bottom Section - Total and Buttons */}
          <div className="flex flex-col flex-shrink-0 mt-auto">
            {/* Error */}
            {error && (
              <div
                className="flex py-[14px] items-start gap-3 self-stretch"
                style={{ borderTop: '1px solid rgb(212, 213, 214)' }}
              >
                <span
                  className="text-alhatab-text-default font-brandon text-[24px] font-medium leading-[24px] red"
                  style={{ color: 'red' }}
                >
                  {error}
                </span>
              </div>
            )}
            {/* Total Summary */}
            <div
              className="flex py-[14px] items-start gap-3 self-stretch"
              style={{ borderTop: '1px solid rgba(212, 213, 214, 1)' }}
            >
              <span
                className={`text-alhatab-text-default ${languageFontClass} text-[24px] font-medium leading-[24px]`}
              >
                {t(language, 'total')?.toUpperCase() || 'TOTAL'}
              </span>
              <div className="flex justify-end items-center flex-1">
                <div className="flex items-center">
                  <Price
                    amount={total}
                    size="small"
                    className={`text-alhatab-text-default ${languageFontClass} font-bold text-[20px] leading-5`}
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex py-3 items-start gap-4 self-stretch bg-alhatab-surface-base">
              <button
                onClick={handleBack}
                className="flex justify-center items-center gap-2.5 rounded bg-[rgba(71,112,31,0.2)] active:bg-[rgba(71,112,31,0.4)] active:scale-95 transition-all duration-150 ease-in-out"
                style={{
                  padding: '10px 16px 10px 10px',
                  width: 'auto',
                  border: 'none',
                  outline: 'none'
                }}
              >
                <ArrowLeftIcon className="w-12 h-12" />
                <span
                  className={`text-alhatab-text-default ${languageFontClass} font-bold text-[26px] leading-6`}
                >
                  {t(language, 'back') || 'Back'}
                </span>
              </button>

              <button
                onClick={handleAddToCart}
                disabled={isLoadingProduct || isAddingToCart}
                className={`flex w-full p-[0_34px] justify-center items-center gap-2.5 self-stretch rounded transition-all duration-150 ease-in-out ${
                  isLoadingProduct || isAddingToCart
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-[#47701F] active:bg-[#47701F]/95 active:scale-95'
                }`}
                style={{ border: 'none', outline: 'none' }}
              >
                <ShoppingCartWhiteIcon className="w-12 h-12" />
                <span
                  className={`text-alhatab-text-inverse ${languageFontClass} font-bold text-[26px] leading-6`}
                >
                  {isLoadingProduct || isAddingToCart
                    ? t(language, 'Loading') || 'Loading...'
                    : t(language, 'addToCart') || 'Add to Cart'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
