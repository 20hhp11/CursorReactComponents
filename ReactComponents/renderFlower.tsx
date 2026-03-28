import { MemoryRouter } from 'react-router-dom';
import { createRoot } from 'react-dom/client';

import App from './App';
import { PosStateManagerProvider } from './contexts/PosStateManagerContext';
import { PosEventManagerProvider } from './contexts/PosEventManagerContext';
import { IFlowerViewSettings } from '../../DataModel';

export const renderFlower = (
  element: HTMLElement,
  settings: Required<IFlowerViewSettings>
): void => {
  if (!element) {
    throw new Error('Invalid element. Element cannot be null or undefined.');
  }

  const root = createRoot(element);
  const { kioskStateManager, posStateManager, posEventManager } = settings;

  root.render(
    <MemoryRouter>
      <PosStateManagerProvider
        kioskStateManager={kioskStateManager}
        posStateManager={posStateManager || {}}
      >
        <PosEventManagerProvider posEventManager={posEventManager || {}}>
          <App kioskStateManager={kioskStateManager} />
        </PosEventManagerProvider>
      </PosStateManagerProvider>
    </MemoryRouter>
  );
};
