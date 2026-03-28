import { useLocation } from 'react-router-dom';

import KioskHeader from '../components/KioskHeader';
import ScanningArea from '../components/ScanningArea';
import CategoryButtons from '../components/CategoryButtons';
import CartPanel from '../components/CartPanel';
import ProductDisplay from '../components/ProductDisplay';
import { usePosStateManager } from '../contexts/PosStateManagerContext';
import { useBarcodeScannedEvent } from '../hooks/useBarcodeScannedEvent';
import { useTranslation } from '../hooks/useTranslation';
import { EventParameters } from '../../../Flows/BusinessFlowActionEntitiesDataModel';
import { useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

export default function KioskHome() {
  const { language } = useLanguage();
  const { isRTL } = useTranslation(language);
  const {
    state: { selectedCartLine },
    setCategories
  } = usePosStateManager();
  const location = useLocation();

  useBarcodeScannedEvent();

  useEffect(() => {
    const locationState = location?.state as {
      productCategories: EventParameters.ProductCategory[];
    };

    if (locationState?.productCategories) {
      setCategories(locationState.productCategories);
    }
  }, []);

  return (
    <div
      className="flex flex-col bg-alhatab-surface-muted"
      style={{
        margin: 0,
        padding: 0,
        borderRadius: 0,
        boxShadow: 'none',
        width: '100%',
        height: 'auto',
        flexGrow: 0
      }}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <KioskHeader />

      <div className="main-panel">
        <div
          className="main-content flex p-3 flex-col justify-center items-start gap-3 rounded bg-alhatab-surface-base"
          style={{ border: '1px solid #D4D5D6', marginTop: '12px' }}
        >
          {selectedCartLine ? (
            <ProductDisplay cartLine={selectedCartLine} />
          ) : (
            <ScanningArea show />
          )}
        </div>

        <CategoryButtons />
      </div>

      <div className="cart-panel">
        <CartPanel />
      </div>
    </div>
  );
}
