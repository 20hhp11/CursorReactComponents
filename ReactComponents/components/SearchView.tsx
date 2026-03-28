import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo
} from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { usePosStateManager } from '../contexts/PosStateManagerContext';
import { highlightMatches } from '../lib/search';
import { getLocalizedProductName } from '../helpers/getLocalizedProductName';
import { useTranslation } from '../hooks/useTranslation';
import KioskHeader from './KioskHeader';
import SearchKeyboard from './SearchKeyboard';
import ProductImage from './ProductImage';
import { useLanguage } from '../contexts/LanguageContext';

interface SearchItem {
  id: string;
  name: string;
  image: string;
  price: number;
  category: string;
  subtitle?: string;
}

interface SearchViewProps {
  onBack: () => void;
}

export default function SearchView({ onBack }: SearchViewProps) {
  const { language } = useLanguage();
  const { t, languageFontClass, isRTL } = useTranslation(language);
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = usePosStateManager();

  // Get initial query from navigation state
  const initialQuery = location.state?.initialQuery || '';

  const [query, setQuery] = useState<string>(initialQuery);
  const [results, setResults] = useState<
    Commerce.Proxy.Entities.ProductSearchResult[]
  >([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [layoutName, setLayoutName] = useState<string>('default');
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [isPressed, setIsPressed] = useState<boolean>(false);
  const [keyboardVisible, setKeyboardVisible] = useState<boolean>(true);
  const inputRef = useRef<HTMLInputElement>(null);

  const allProductsFlat = useMemo(
    () => Object.values(state.productsByCategories).flat(),
    [state.productsByCategories]
  );

  // Debounced search function
  const performSearch = (searchQuery: string) => {
    const trimmedQuery = searchQuery.trim();

    if (!trimmedQuery || trimmedQuery.length < 2) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    const filteredProducts = allProductsFlat.filter((product) => {
      const productName = getLocalizedProductName(product, language);

      return (
        productName?.toLowerCase().includes(trimmedQuery.toLowerCase()) ?? false
      );
    });

    setResults(filteredProducts);
    setHasSearched(true);
  };

  const onProductClick = (
    product: Commerce.Proxy.Entities.ProductSearchResult
  ) => {
    let categoryId = '';

    for (const [id, products] of Object.entries(state.productsByCategories)) {
      if (products && products.some((p) => p.RecordId === product.RecordId)) {
        categoryId = id;
        break;
      }
    }

    navigate(`/product/${product.RecordId}`, {
      state: {
        selectedCategory: categoryId,
        productSearchResult: {
          ...product
        }
      }
    });
  };

  // Handle input change with debounce
  const handleInputChange = useCallback((value: string) => {
    setQuery(value);
    performSearch(value);
  }, []);

  // Handle immediate search (bypass debounce)
  const handleSearchSubmit = useCallback(() => {
    // TODO: do nothing for now
    // performSearch(query);
  }, [query, performSearch]);

  // Handle keyboard input
  const handleKeyPress = useCallback(
    (button: string) => {
      let newValue = query;

      if (button === '{space}') {
        newValue = query + ' ';
      } else if (button === '{bksp}') {
        newValue = query.slice(0, -1);
      } else if (button === '{shift}') {
        setLayoutName(layoutName === 'default' ? 'shift' : 'default');
        return;
      } else if (button === '{numbers}') {
        setLayoutName('numbers');
        return;
      } else if (button === '{abc}') {
        setLayoutName('default');
        return;
      } else if (button.length === 1) {
        // Auto-capitalization logic
        const isFirstCharacter = query.trim().length === 0;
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

        newValue = query + characterToAdd;

        // Reset to default layout after typing a character (like mobile keyboards)
        if (layoutName === 'shift') {
          setLayoutName('default');
        }
      } else {
        return;
      }

      handleInputChange(newValue);
    },
    [query, layoutName, handleInputChange]
  );

  // Handle keyboard enter
  const handleKeyboardEnter = useCallback(() => {
    handleSearchSubmit();
  }, [handleSearchSubmit]);

  // use centralized highlight helper
  const highlightMatchesLocal = useCallback(
    (text: string, searchQuery: string) => highlightMatches(text, searchQuery),
    [highlightMatches]
  );

  // Handle regular input field changes (for physical keyboard)
  const handlePhysicalInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      handleInputChange(value);
    },
    [handleInputChange]
  );

  // Handle input focus and blur
  const handleInputFocus = useCallback(() => {
    setIsFocused(true);
    setKeyboardVisible(true); // Show keyboard when input is focused
  }, []);

  const handleInputBlur = useCallback(() => {
    setIsFocused(false);
  }, []);

  // Handle clear input
  const handleClearInput = useCallback(() => {
    setQuery('');
    setResults([]);
    setHasSearched(false);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Clear pressed state when pointer/touch ends anywhere
  useEffect(() => {
    const clearPressed = () => setIsPressed(false);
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

  return (
    <div
      className="flex flex-col bg-[#F1F0EB] w-full h-screen relative"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      <KioskHeader />

      {/* Search Section */}
      <div
        className="search-row flex justify-center items-flex-start gap-4 self-stretch"
        style={{
          margin: isRTL ? '12px 12px 12px 32px' : '12px 32px 12px 12px'
        }}
      >
        {/* Search Input */}
        <div
          className="flex items-center flex-1 rounded bg-white transition-colors relative"
          onPointerDown={() => {
            setIsPressed(true);
          }}
          onPointerUp={() => {
            setIsPressed(false);
          }}
          onPointerCancel={() => {
            setIsPressed(false);
          }}
          onPointerLeave={() => {
            setIsPressed(false);
          }}
          style={{
            height: '62px',
            padding: '14px 24px',
            // Reserve 2px border to avoid layout shift; show inner 1px stroke when inactive via inset box-shadow
            border:
              '2px solid ' +
              (isFocused || query.trim() || isPressed
                ? '#47701F'
                : 'transparent'),
            boxShadow:
              isFocused || query.trim() || isPressed
                ? 'none'
                : 'inset 0 0 0 1px rgba(212, 213, 214, 1)',
            boxSizing: 'border-box',
            outline: 'none',
            backgroundColor: isPressed ? '#F4F6F6' : '#FFFFFF'
          }}
        >
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handlePhysicalInputChange}
            onFocus={handleInputFocus}
            onBlur={handleInputBlur}
            placeholder={isRTL ? 'ابحث في الأصناف' : 'Search items'}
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
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearchSubmit();
              }
            }}
            autoComplete="off"
            spellCheck="false"
          />
          {/* Clear Button */}
          {query.trim() && (
            <button
              onClick={handleClearInput}
              className={`absolute top-1/2 transform -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[rgba(16,24,32,0.5)] active:text-[#101820] transition-all duration-150 ease-in-out rounded-full active:bg-[rgba(16,24,32,0.05)] active:scale-95 ${isRTL ? 'left-3' : 'right-3'}`}
              aria-label="Clear search"
              style={{ border: 'none', outline: 'none' }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{ marginRight: '0px' }}
              >
                <path
                  d="M15 5L5 15M5 5L15 15"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
        </div>

        <button
          onClick={handleSearchSubmit}
          className="flex w-56 flex-col justify-center items-center rounded bg-[#47701F] active:bg-[#3d5f1a] active:scale-95 transition-all duration-150 ease-in-out disabled:opacity-50"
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

      {/* Results Section */}
      <div
        className="flex flex-1 items-flex-start content-flex-start gap-4 self-stretch flex-wrap overflow-y-auto"
        style={{
          padding: '0 12px'
        }}
      >
        {hasSearched && results.length === 0 && (
          <div className="flex w-full justify-center items-center py-20">
            <div className="text-center" style={{ width: 'auto', flexGrow: 0 }}>
              <h3
                className={`text-[#101820] ${languageFontClass} text-4xl font-medium mb-2`}
              >
                {isRTL ? (
                  <span style={{ whiteSpace: 'pre-wrap' }}>
                    لم يتم العثور على نتائج
                  </span>
                ) : (
                  'No results found'
                )}
              </h3>
            </div>
          </div>
        )}

        {results.length > 0 && (
          <div className="grid grid-cols-4 xl:grid-cols-5 gap-3">
            {results.map((product) => (
              <div
                key={product.RecordId}
                className="flex p-3 flex-col h-[225px] justify-center items-center gap-[6px] border border-alhatab-stroke-strong bg-white cursor-pointer transition-all duration-150 ease-in-out active:bg-gray-50 active:scale-95"
                style={{ border: '1px solid rgba(212, 213, 214, 1)' }}
                onClick={() => onProductClick(product)}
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
                  {highlightMatchesLocal(
                    getLocalizedProductName(product, language) ?? '',
                    query
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {!hasSearched && query.trim().length > 0 && query.trim().length < 2 && (
          <div className="flex w-full justify-center items-center py-20">
            <div className="text-center" style={{ width: 'auto', flexGrow: 0 }}>
              <h3
                className={`text-[#101820] ${languageFontClass} text-4xl font-medium mb-2`}
              >
                {isRTL ? 'تابع الكتابة للبحث' : 'Keep typing to search'}
              </h3>
            </div>
          </div>
        )}

        {!hasSearched && query.trim().length === 0 && (
          <div className="flex w-full justify-center items-center py-20" />
        )}
      </div>

      {/* On-Screen Keyboard */}
      {keyboardVisible && (
        <SearchKeyboard
          onKeyPress={handleKeyPress}
          onEnter={handleKeyboardEnter}
          layoutName={layoutName}
          inputValue={query}
          onBack={onBack}
          inline
        />
      )}

      {/* Show Keyboard Button */}
      {!keyboardVisible && (
        <div className="flex justify-center items-center p-4 bg-[#ECEBE4]">
          <button
            onClick={() => setKeyboardVisible(true)}
            className="flex items-center gap-2 px-6 py-3 bg-[#47701F] text-white rounded-lg active:bg-[#3d5f1a] active:scale-95 transition-all duration-150 ease-in-out"
            style={{ border: 'none', outline: 'none' }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="2"
                y="7"
                width="20"
                height="12"
                rx="2"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M6 11h.01M10 11h.01M14 11h.01M6 15h.01M10 15h.01M14 15h.01M18 15h.01M18 11h.01"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span className={`${languageFontClass} text-lg font-medium`}>
              Show Keyboard
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
