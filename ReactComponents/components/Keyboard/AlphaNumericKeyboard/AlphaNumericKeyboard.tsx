import { Dispatch, SetStateAction, useState } from 'react';
import SimpleKeyboard from 'react-simple-keyboard';
import 'react-simple-keyboard/build/css/index.css';

import './AlphaNumericKeyboard.css';

type AlphaNumericKeyboardProps = {
  maxLength?: number;
  onApplyClick: () => void;
  onBackClick?: () => void;
  setInputValue: Dispatch<SetStateAction<string>>;
  setKeyboardVisible?: Dispatch<SetStateAction<boolean>>;
};

enum LayoutName {
  Default,
  Shift
}

export const AlphaNumericKeyboard = ({
  maxLength,
  onApplyClick,
  onBackClick,
  setInputValue,
  setKeyboardVisible
}: AlphaNumericKeyboardProps) => {
  const [layoutName, setLayoutName] = useState(LayoutName.Default);

  const onChange = (input: string) => {
    setInputValue(input);
  };

  const onKeyPress = (key: string) => {
    switch (key) {
      case '{apply}':
        onApplyClick();
        setKeyboardVisible?.(false);
        break;
      case '{back}':
        onBackClick?.();
        break;
      case '{bksp}':
        setInputValue((prevValue) => prevValue.slice(0, -1));
        break;
      case '{shift}':
        setLayoutName?.((prevLayoutName) =>
          prevLayoutName === LayoutName.Default
            ? LayoutName.Shift
            : LayoutName.Default
        );
        break;
      case '{space}':
        setInputValue((prevValue) => prevValue + ' ');
        break;
      default:
        break;
    }
  };

  const layouts = {
    [LayoutName.Default]: {
      default: [
        '1 2 3 4 5 6 7 8 9 0 & {bksp}',
        'q w e r t y u i o p',
        'a s d f g h j k l / -',
        "{shift} z x c v b n m . '",
        '{back} {space} {apply}'
      ]
    },
    [LayoutName.Shift]: {
      default: [
        '1 2 3 4 5 6 7 8 9 0 & {bksp}',
        'Q W E R T Y U I O P',
        'A S D F G H J K L / -',
        "{shift} Z X C V B N M . '",
        '{back} {space} {apply}'
      ]
    }
  };

  return (
    <SimpleKeyboard
      layout={layouts[layoutName]}
      onChange={onChange}
      onKeyPress={onKeyPress}
      display={{
        '{apply}': 'Apply',
        '{back}': '← Back',
        '{bksp}': '⌫',
        '{shift}': '⇧',
        '{space}': 'Space'
      }}
      theme="compact-keyboard hg-theme-default hg-layout-default alpha-numeric-keyboard"
      buttonTheme={[
        { class: 'custom-key', buttons: '{bksp} {shift}' },
        { class: 'apply-key', buttons: '{apply}' },
        { class: 'back-key', buttons: '{back}' },
        { class: 'space-key', buttons: '{space}' },
        {
          class: layoutName === LayoutName.Shift ? 'shift-key' : '',
          buttons: '{shift}'
        }
      ]}
      maxLength={maxLength}
    />
  );
};
