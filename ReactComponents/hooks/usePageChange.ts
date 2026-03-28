import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { CustomEvents } from '../../../Constants/CustomEvents';
import { NavigateToPageEventData } from '../../../Flows/Interfaces';
import { KioskStateManager } from '../../../Managers/KioskStateManager';
import { usePosEvent } from './usePosEvent';

/**
 * Hook to listen for pageChange events from the POS app and navigate accordingly.
 * When the POS app dispatches a pageChange event, this hook will navigate the React app
 * to the specified page with the provided parameters.
 *
 * @example
 * ```tsx
 * // In your App component or a top-level component
 * usePageChange();
 *
 * // POS app can trigger navigation like this:
 * posEventManager.dispatchEvent(CustomEvents.PageChange, {
 *   path: '/catalog/123',
 *   params: { categoryId: '123' },
 *   state: { from: 'pos' }
 * });
 */
export const usePageChange = (kioskStateManager: KioskStateManager) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { pendingEvent, unsubscribeFromEvent } =
    usePosEvent<NavigateToPageEventData>(
      CustomEvents.NavigateToPageAction,
      (eventData) => {
        console.log('PageChange event received!', eventData);
      }
    );

  useEffect(() => {
    if (pendingEvent?.detail) {
      const eventData = pendingEvent.detail;

      if (!eventData.path) {
        console.warn(
          'PageChange event received but no path specified:',
          eventData
        );

        return;
      }

      let targetPath = eventData.path;

      // Replace path parameters if params are provided
      // Supports both template paths (e.g., '/catalog/:category') and direct paths (e.g., '/catalog/123')
      if (eventData.params) {
        Object.entries(eventData.params).forEach(([key, value]) => {
          // Replace :paramName with value
          targetPath = targetPath.replace(`:${key}`, value);
          // Replace {paramName} with value
          targetPath = targetPath.replace(`{${key}}`, value);
          // Replace [paramName] with value
          targetPath = targetPath.replace(`[${key}]`, value);
        });
      }

      // Navigate to the specified path
      navigate(targetPath, {
        state: eventData.state,
        replace: false
      });

      unsubscribeFromEvent();

      console.log('Navigated to:', targetPath, 'with state:', eventData.state);
    }
  }, [pendingEvent, navigate]);

  useEffect(() => {
    const page = location.pathname.split('/').filter(Boolean)[0] ?? '';

    kioskStateManager.setPage(page);
  }, [location]);

  return { pendingEvent };
};
