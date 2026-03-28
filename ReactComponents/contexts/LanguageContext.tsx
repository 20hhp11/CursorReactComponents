import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode
} from 'react';
import type { Language } from '@/lib/i18n';
import { LocalStoragePropertyNames } from '../../../Constants/LocalStoragePropertyNames';

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
}

interface LanguageProviderProps {
  initialLanguage?: Language;
  children: ReactNode;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

export function LanguageProvider({
  initialLanguage = (localStorage.getItem(
    LocalStoragePropertyNames.defaultLanguage
  ) as Language | null) || 'en',
  children
}: LanguageProviderProps) {
  const [language, setLanguage] = useState<Language>(initialLanguage);

  const value = useMemo(
    () => ({
      language,
      setLanguage
    }),
    [language]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
