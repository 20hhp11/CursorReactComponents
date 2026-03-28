import { Dispatch, SetStateAction, useRef, useEffect } from 'react';
import Keyboard, { KeyboardLayoutObject } from 'react-simple-keyboard';
import 'react-simple-keyboard/build/css/index.css';
import { useLanguage } from '../../../contexts/LanguageContext';

import { useTranslation } from '../../../hooks/useTranslation';
import './NumericKeyboard.css';

type NumericKeyboardProps = {
  maxLength?: number;
  onApplyClick: () => void;
  setInputValue: Dispatch<SetStateAction<string>>;
  setKeyboardVisible?: Dispatch<SetStateAction<boolean>>;
  inputValue?: string;
  keyboardVisible?: boolean;
};

const numericLayout = {
  default: ['1 2 3', '4 5 6', '7 8 9', '+ 0 {bksp}', '{apply}']
};

export const NumericKeyboard = ({
  maxLength,
  onApplyClick,
  setInputValue,
  setKeyboardVisible,
  inputValue = '',
  keyboardVisible = true
}: NumericKeyboardProps) => {
  const { language } = useLanguage();
  const { t } = useTranslation(language);
  const keyboardRef = useRef<any>(null);
  const lastInputValueRef = useRef<string>(inputValue);
  const isInternalChangeRef = useRef<boolean>(false);
  const prevKeyboardVisibleRef = useRef<boolean>(keyboardVisible);

  const onChange = (input: string) => {
    isInternalChangeRef.current = true;
    setInputValue(input);
    lastInputValueRef.current = input;
  };

  const onKeyPress = (key: string) => {
    if (key === '{apply}') {
      onApplyClick();
      setKeyboardVisible?.(false);
    }
    // Note: {bksp} and other keys are handled by onChange callback
  };

  // Sync keyboard when it becomes visible or when inputValue changes from outside
  useEffect(() => {
    if (keyboardVisible && keyboardRef.current) {
      const justBecameVisible =
        !prevKeyboardVisibleRef.current && keyboardVisible;

      // Sync when keyboard just became visible OR when inputValue changed from outside
      if (
        justBecameVisible ||
        (inputValue !== lastInputValueRef.current &&
          !isInternalChangeRef.current)
      ) {
        keyboardRef.current.setInput(inputValue);
        lastInputValueRef.current = inputValue;
      }

      // Reset the flag after processing
      isInternalChangeRef.current = false;
      prevKeyboardVisibleRef.current = keyboardVisible;
    } else {
      prevKeyboardVisibleRef.current = keyboardVisible;
    }
  }, [inputValue, keyboardVisible]);

  const btnLabels = {
    '{apply}': t(language, 'Apply') || 'Apply',
    '{bksp}': '⌫'
  };

  return (
    <Keyboard
      keyboardRef={(r: any) => (keyboardRef.current = r)}
      layout={numericLayout}
      onChange={onChange}
      onKeyPress={onKeyPress}
      display={btnLabels}
      theme="compact-keyboard hg-theme-default hg-layout-default numeric-keyboard"
      buttonTheme={[
        { class: 'custom-key', buttons: '+ {bksp}' },
        { class: 'apply-key', buttons: '{apply}' }
      ]}
      maxLength={maxLength}
      rtl={false}
      input={inputValue}
    />
  );
};
