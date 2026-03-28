import { useEffect } from 'react';

import { ProxyEntities } from 'PosApi/Entities';
import { CustomEvents } from '../../../Constants/CustomEvents';
import { useLanguage } from '../contexts/LanguageContext';
import { usePosStateManager } from '../contexts/PosStateManagerContext';
import { usePosEvent } from './usePosEvent';
import { useTranslation } from './useTranslation';

interface UseBarcodeScannedEventParams {
  onSuccess?: (scanResult?: Partial<ProxyEntities.ScanResult>) => void;
  onError?: () => void;
  isScanLoyaltyAllowed?: boolean;
  isScanProductAllowed?: boolean;
}

export const useBarcodeScannedEvent = ({
  onSuccess,
  onError,
  isScanLoyaltyAllowed = false,
  isScanProductAllowed = true
}: UseBarcodeScannedEventParams = {}) => {
  const { pendingEvent, resolveEventResponse, rejectEventResponse } =
    usePosEvent<string, string>(CustomEvents.BarcodeScanned, (barcode) => {
      console.log('BarcodeScanned event!', barcode);
    });
  const { language } = useLanguage();
  const { t } = useTranslation(language);
  const {
    addProductByBarcodeToCart,
    getProductByBarcode,
    posStateManager,
    getLoyaltyCardByBarcode
  } = usePosStateManager();

  useEffect(() => {
    const fetchDataByBarcode = async (barcode: string) => {
      if (!isScanLoyaltyAllowed && !isScanProductAllowed) {
        rejectEventResponse();
        console.error('No allowed scan types specified');
        return;
      }

      try {
        if (isScanProductAllowed) {
          const product = await getProductByBarcode(barcode);

          if (product) {
            const updatedCart = await addProductByBarcodeToCart(product);

            if (updatedCart) {
              resolveEventResponse();
              onSuccess?.();
            } else {
              rejectEventResponse();
              if (updatedCart === undefined)
                await posStateManager.showInfoMessage(
                  t(language, 'productWasNotAdded'),
                  t(language, 'addProductErrorMessage')
                );
            }
          } else {
            rejectEventResponse();
            await posStateManager.showInfoMessage(
              t(language, 'productNotFound'),
              t(language, 'scanBarcodeErrorMessage', { barcode })
            );
          }
        }

        if (isScanLoyaltyAllowed) {
          const loyaltyCard = await getLoyaltyCardByBarcode(barcode);

          onSuccess?.({ LoyaltyCard: loyaltyCard });
          resolveEventResponse();
        }
      } catch (error) {
        console.error('Error fetching data by barcode:', error);

        if (onError) {
          onError();
        } else {
          await posStateManager.showInfoMessage(
            t(language, 'error'),
            t(language, 'scanBarcodeErrorMessage', { barcode })
          );
        }
      }
    };

    if (pendingEvent?.detail) {
      fetchDataByBarcode(pendingEvent.detail);
    }
  }, [pendingEvent]);

  return { pendingEvent };
};
