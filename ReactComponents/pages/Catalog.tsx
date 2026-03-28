import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import { usePosStateManager } from '../contexts/PosStateManagerContext';
import { getLocalizedProductName } from '../helpers/getLocalizedProductName';
import { useTranslation } from '../hooks/useTranslation';
import ArrowLeftIcon from '../icons/ArrowLeftIcon';
import KioskHeader from '../components/KioskHeader';
import ProductImage from '../components/ProductImage';
import CategoryButtons from '../components/CategoryButtons';
import { useLanguage } from '../contexts/LanguageContext';

export default function Catalog() {
  const { language } = useLanguage();
  const { t, languageFontClass, isRTL } = useTranslation(language);
  const navigate = useNavigate();
  const location = useLocation();
  const { category = '' } = useParams<{ category: string }>();
  const { state, setCategoryProducts, setProductsByCategories } =
    usePosStateManager();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    category || ''
  );
  const [isPressed, setIsPressed] = useState<boolean>(false);

  const handleBackClick = () => {
    navigate('/kiosk');
  };

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
  };

  const handleSearch = () => {
    // Navigate to search page with current context
    navigate('/search', {
      state: {
        from: `/catalog/${selectedCategoryId}`,
        previousState: {
          selectedCategoryId
        }
      }
    });
  };

  useEffect(() => {
    const category = state.categories?.find(
      (cat) => cat.actionId === selectedCategoryId
    );

    if (category?.categoryRecordIds) {
      const recordIds =
        typeof category.categoryRecordIds === 'number'
          ? category.categoryRecordIds.toString()
          : category.categoryRecordIds;
      const categoryRecordIds =
        recordIds
          .split(',')
          .map((str) => str.trim())
          .filter((str) => str.length > 0) ?? [];

      const categoryProducts = categoryRecordIds.map((recId) => {
        const products = state.productsByCategories?.[recId];
        return products ?? [];
      });

      if (categoryProducts?.length) {
        setCategoryProducts(categoryProducts.flat());
      }
    }
  }, [state.productsByCategories, selectedCategoryId]);

  useEffect(() => {
    const locationState = location?.state as {
      productsByCategoriesMap: Record<
        string,
        Commerce.Proxy.Entities.ProductSearchResult[]
      >;
    };

    if (locationState?.productsByCategoriesMap) {
      setProductsByCategories(locationState.productsByCategoriesMap);
    }
  }, []);

  return (
    <div
      className="flex flex-col bg-alhatab-surface-muted w-full h-screen"
      style={{ margin: 0, padding: 0, borderRadius: 0, boxShadow: 'none' }}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <KioskHeader />

      {/* Search Bar */}
      <div
        className={`search-row flex justify-center items-flex-start gap-4 self-stretch`}
        style={{
          margin: isRTL ? '12px 12px 12px 32px' : '12px 32px 12px 12px'
        }}
      >
        <div
          className="flex items-center flex-1 rounded bg-white transition-colors relative"
          onPointerDown={() => setIsPressed(true)}
          onPointerUp={() => setIsPressed(false)}
          onPointerCancel={() => setIsPressed(false)}
          onPointerLeave={() => setIsPressed(false)}
          onClick={handleSearch}
          style={{
            padding: '14px 24px',
            border: '1px solid rgba(212, 213, 214, 1)',
            boxShadow: 'none',
            boxSizing: 'border-box',
            outline: 'none',
            backgroundColor: isPressed ? '#F4F6F6' : '#FFFFFF',
            height: '62px'
          }}
        >
          <input
            type="text"
            placeholder={t(language, 'searchItems') || 'Search items'}
            value=""
            readOnly
            className={`w-full text-[#101820] ${languageFontClass} text-2xl font-normal leading-normal bg-transparent outline-none placeholder:text-[rgba(16,24,32,0.5)] transition-all duration-150 ease-in-out`}
            style={{
              height: '36px',
              flexGrow: 1,
              border: 'none',
              boxShadow: 'none',
              outline: 'none',
              WebkitAppearance: 'none',
              appearance: 'none'
            }}
            onClick={handleSearch}
          />
        </div>

        <button
          onClick={handleSearch}
          className={`flex w-[224px] p-[17px_32px] flex-col justify-center items-center rounded bg-[#47701F]`}
          style={{
            border: 'none',
            outline: 'none',
            height: '62px',
            padding: '0 32px',
            alignSelf: 'stretch'
          }}
        >
          <span
            className={`text-white text-center ${languageFontClass} text-2xl font-medium leading-7`}
          >
            {t(language, 'search') || 'Search'}
          </span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 items-stretch self-stretch overflow-hidden">
        {/* Sidebar */}
        <div className="flex w-[277px] h-auto p-3 flex-col items-center gap-4 bg-white self-stretch">
          {/* Category Buttons */}
          <CategoryButtons
            categoryId={selectedCategoryId}
            vertical
            onClick={(category) => {
              if (category.actionId) {
                handleCategoryClick(category.actionId);
              }
            }}
          />

          {/* Back Button */}
          <button
            onClick={handleBackClick}
            className="flex w-full p-3 justify-center items-center gap-[10px] bg-[rgba(71,112,31,0.2)] active:bg-[rgba(71,112,31,0.4)] active:scale-95 transition-all duration-150 ease-in-out"
            style={{ border: 'none', outline: 'none' }}
          >
            <ArrowLeftIcon className="w-12 h-12 flex-shrink-0" />
            <div
              className={`text-[#284734] text-center ${languageFontClass} text-[26px] font-bold leading-7`}
            >
              {t(language, 'back') || 'Back'}
            </div>
          </button>
        </div>

        {/* Products Grid */}
        <div
          className="flex-1 self-stretch overflow-y-auto overflow-x-hidden"
          style={{ padding: '0 12px 12px' }}
        >
          <div className="grid grid-cols-3 xl:grid-cols-4 gap-4 h-auto w-full">
            {state.categoryProducts?.map((product) => (
              <div
                key={product.RecordId}
                className="flex p-3 h-[225px] flex-col justify-center items-center gap-[6px] border border-alhatab-stroke-strong bg-white cursor-pointer transition-all duration-150 ease-in-out active:bg-gray-50 active:scale-95"
                style={{ border: '1px solid rgba(212, 213, 214, 1)' }}
                onClick={() =>
                  navigate(`/product/${product.RecordId}`, {
                    state: {
                      selectedCategory: selectedCategoryId,
                      productSearchResult: {
                        ...product
                      }
                    }
                  })
                }
              >
                <div className="flex w-full h-[150px] justify-center items-center rounded bg-alhatab-stroke-strong/20">
                  <ProductImage
                    className="h-[150px] object-cover flex-shrink-0"
                    product={product}
                  />
                </div>
                <div
                  className={`truncate w-[200px] text-[#101820] text-center ${languageFontClass} text-[16px] font-bold leading-7`}
                >
                  {getLocalizedProductName(product, language)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
