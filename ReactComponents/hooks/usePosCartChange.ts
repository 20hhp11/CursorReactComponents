import { ProxyEntities } from 'PosApi/Entities';

import { CustomEvents } from '../../../Constants/CustomEvents';
import { usePosStateManager } from '../contexts/PosStateManagerContext';
import { usePosEvent } from './usePosEvent';

export const usePosCartChange = () => {
  const { setCart } = usePosStateManager();

  usePosEvent<ProxyEntities.Cart>(
    CustomEvents.CartUpdatedAction,
    (updatedCart) => {
      if (updatedCart) {
        setCart(updatedCart);
      }
    }
  );
};
