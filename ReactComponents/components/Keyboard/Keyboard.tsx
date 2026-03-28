import { Dispatch, forwardRef, SetStateAction, useEffect, useRef } from 'react';

import { AlphaNumericKeyboard } from './AlphaNumericKeyboard/AlphaNumericKeyboard';
import { NumericKeyboard } from './NumericKeyboard/NumericKeyboard';
import KeyboardIcon from '../../icons/KeyboardIcon';
import './Keyboard.css';

type KeyboardProps = {
  maxLength?: number;
  isNumeric?: boolean;
  keyboardVisible?: boolean;
  showHideButton?: boolean;
  onApplyClick: () => void;
  onBackClick?: () => void;
  setInputValue: Dispatch<SetStateAction<string>>;
  setKeyboardVisible?: Dispatch<SetStateAction<boolean>>;
  inputValue?: string;
};

export const Keyboard = forwardRef<
  React.MutableRefObject<HTMLInputElement | null>,
  KeyboardProps
>(
  (
    {
      maxLength,
      isNumeric = false,
      keyboardVisible = true,
      showHideButton = false,
      onApplyClick,
      onBackClick,
      setInputValue,
      setKeyboardVisible,
      inputValue = ''
    },
    inputRef
  ) => {
    const keyboardRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      const mutableInputRef =
        inputRef as React.MutableRefObject<HTMLInputElement | null>;

      const handleClickOutside = (event: MouseEvent) => {
        if (
          mutableInputRef?.current &&
          !mutableInputRef.current.contains(event.target as Node) &&
          keyboardRef.current &&
          !keyboardRef.current.contains(event.target as Node) &&
          setKeyboardVisible
        ) {
          setKeyboardVisible(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);

      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, []);

    return (
      <div>
        <div
          ref={keyboardRef}
          className={`keyboard-wrapper ${keyboardVisible ? 'visible' : ''}`}
          dir={isNumeric ? 'ltr' : 'rtl'}
        >
          {isNumeric ? (
            <NumericKeyboard
              maxLength={maxLength}
              onApplyClick={onApplyClick}
              setInputValue={setInputValue}
              setKeyboardVisible={setKeyboardVisible}
              inputValue={inputValue}
              keyboardVisible={keyboardVisible}
            />
          ) : (
            <AlphaNumericKeyboard
              maxLength={maxLength}
              onApplyClick={onApplyClick}
              onBackClick={onBackClick}
              setInputValue={setInputValue}
              setKeyboardVisible={setKeyboardVisible}
            />
          )}

          {showHideButton && setKeyboardVisible && (
            <button
              onClick={() => setKeyboardVisible((prevState) => !prevState)}
              className="hide-keyboard-button"
            >
              <KeyboardIcon />
            </button>
          )}
        </div>
      </div>
    );
  }
);
