import { createContext, useContext, ReactNode } from 'react';
import { PosEventManager } from '../../../Managers/PosEventManager';

const PosEventManagerContext = createContext<{
  posEventManager: PosEventManager;
} | null>(null);

interface PosEventManagerProviderProps {
  children: ReactNode;
  posEventManager: PosEventManager;
}

export function PosEventManagerProvider({
  children,
  posEventManager
}: PosEventManagerProviderProps) {
  return (
    <PosEventManagerContext.Provider
      value={{
        posEventManager
      }}
    >
      {children}
    </PosEventManagerContext.Provider>
  );
}

export function usePosEventManager() {
  const context = useContext(PosEventManagerContext);

  if (!context) {
    throw new Error(
      'usePosEventManager must be used within a PosEventManagerProvider'
    );
  }

  return context;
}
