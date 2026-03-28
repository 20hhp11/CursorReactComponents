interface SearchKeyboardProps {
  onKeyPress: (button: string) => void;
  onEnter: () => void;
  layoutName: string;
  inputValue: string;
  onBack: () => void;
  onHide?: () => void;
  showHideButton?: boolean;
  showBackButton?: boolean;
  inline?: boolean;
}

import React, { useCallback, useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

export default function SearchKeyboard({
  onKeyPress,
  onEnter,
  layoutName,
  inputValue,
  onBack,
  onHide,
  showHideButton = false,
  showBackButton = true,
  inline = false
}: SearchKeyboardProps) {
  const containerStyle: React.CSSProperties = inline
    ? {
        display: 'flex',
        padding: '12px 24px 24px 24px',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        width: '100%',
        background: '#ECEBE4',
        boxSizing: 'border-box'
      }
    : ({
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        display: 'flex',
        padding: '12px 24px 24px 24px',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        width: '100%',
        background: '#ECEBE4',
        backdropFilter: 'blur(5px)',
        boxSizing: 'border-box'
      } as React.CSSProperties);

  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const { language } = useLanguage();

  // Ensure we clear pressed state when the pointer/touch ends anywhere (release outside the button)
  useEffect(() => {
    const clearPressed = () => setPressedKey(null);
    window.addEventListener('pointerup', clearPressed);
    window.addEventListener('pointercancel', clearPressed);
    window.addEventListener('mouseup', clearPressed);
    window.addEventListener('touchend', clearPressed);
    window.addEventListener('touchcancel', clearPressed);
    return () => {
      window.removeEventListener('pointerup', clearPressed);
      window.removeEventListener('pointercancel', clearPressed);
      window.removeEventListener('mouseup', clearPressed);
      window.removeEventListener('touchend', clearPressed);
      window.removeEventListener('touchcancel', clearPressed);
    };
  }, []);

  const handleKeyPress = useCallback(
    (key: string) => {
      if (key === 'Apply') {
        onEnter();
        // Hide keyboard after applying
        onHide?.();
      } else if (key === 'Back') {
        onBack();
      } else if (key === 'Delete') {
        onKeyPress('{bksp}');
      } else if (key === 'Shift') {
        onKeyPress('{shift}');
      } else if (key === 'Space') {
        onKeyPress('{space}');
      } else if (key === 'Hide') {
        onHide?.();
      } else {
        onKeyPress(key);
      }
    },
    [onKeyPress, onEnter, onBack, onHide]
  );

  // Determine if we should show uppercase (shift active or first character auto-capitalization)
  const isFirstCharacter = inputValue.trim().length === 0;
  const shouldShowUppercase = layoutName === 'shift' || isFirstCharacter;

  // Define keyboard layouts based on Figma design
  const getLastRow = () => {
    if (showBackButton && showHideButton) {
      return ['Back', 'Space', 'Apply', 'Hide'];
    } else if (showBackButton && !showHideButton) {
      return ['Back', 'Space', 'Apply'];
    } else if (!showBackButton && showHideButton) {
      return ['Space', 'Apply', 'Hide'];
    } else {
      return ['Space', 'Apply'];
    }
  };

  const isRTLKeyboard = language === 'ar';

  const latinLayouts = {
    default: [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Delete'],
      shouldShowUppercase
        ? ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P']
        : ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
      shouldShowUppercase
        ? ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', '/', '-']
        : ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', '/', '-'],
      shouldShowUppercase
        ? ['Shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '.', "'"]
        : ['Shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', '.', "'"],
      getLastRow()
    ],
    shift: [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Delete'],
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', '/', '-'],
      ['Shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '.', "'"],
      getLastRow()
    ]
  };

  const arabicLayouts = {
    default: [
      ['Delete', '0', '9', '8', '7', '6', '5', '4', '3', '2', '1'],
      ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
      ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط'],
      ['ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز', 'ظ'],
      getLastRow()
    ],
    shift: [
      ['Delete', '0', '9', '8', '7', '6', '5', '4', '3', '2', '1'],
      ['َ', 'ً', 'ُ', 'ٌ', 'ِ', 'ٍ', 'ّ', 'ْ', 'ـ', '،', '؟', '؛'],
      ['َ', 'ِ', 'ُ', 'ً', 'ٌ', 'َ', 'ِ', 'ُ', 'ّ', 'ْ', 'ـ'],
      ['؟', '،', '؛', 'ـ', 'ء', 'ئ', 'ؤ', 'أ', 'إ', 'آ'],
      getLastRow()
    ]
  };

  const dedupeLayout = (layout: string[][]) => {
    const seen = new Set<string>();
    return layout.map((row) =>
      row.filter((key) => {
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
    );
  };

  const layouts = isRTLKeyboard
    ? {
        default: dedupeLayout(arabicLayouts.default),
        shift: dedupeLayout(arabicLayouts.shift)
      }
    : latinLayouts;

  const currentLayout =
    layouts[layoutName as keyof typeof layouts] || layouts.default;

  const getButtonStyle = (
    key: string,
    rowIndex: number
  ): React.CSSProperties => {
    const baseStyle = {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '4px',
      height: '50px',
      fontFamily:
        '"HvDTrial Brandon Grotesque", -apple-system, Roboto, Helvetica, sans-serif',
      fontSize: '28px',
      fontWeight: '500',
      lineHeight: 'normal',
      border: 'none',
      cursor: 'pointer',
      userSelect: 'none' as const,
      color: '#284734',
      margin: '0',
      padding: '5px 0'
    };

    // Last row has different widths
    if (rowIndex === 4) {
      switch (key) {
        case 'Back':
          return {
            ...baseStyle,
            width: 'auto',
            // make border transparent so background shows (visual handled by classes)
            border: '1px solid rgba(0, 0, 0, 0)',
            flexGrow: 0,
            padding: '5px 16px 5px 12px',
            gap: '10px',
            font: '700 26px/28px "HvDTrial Brandon Grotesque", -apple-system, Roboto, Helvetica, sans-serif ',
            position: 'absolute',
            left: '24px'
          };
        case 'Space':
          return {
            ...baseStyle,
            width: showBackButton ? '444px' : '618px' // Wider when no Back button
          };
        case 'Apply':
          return {
            ...baseStyle,
            width: '174px',
            color: '#FFF',
            fontSize: '26px',
            fontWeight: '700',
            lineHeight: '28px',
            padding: '11px 55px',
            animationDuration: '0.15s',
            animationTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
            marginLeft: '8px'
          };
        case 'Hide':
          return {
            ...baseStyle,
            width: '74px',
            padding: '7px 19px'
          };
        default:
          return { ...baseStyle, width: '74px' };
      }
    }

    // Special styling for other keys
    switch (key) {
      case 'Delete':
        return {
          ...baseStyle,
          width: '74px'
        };
      case 'Shift':
        return {
          ...baseStyle,
          width: '74px',
          padding: '5px 17px'
        };
      default:
        return { ...baseStyle, width: '74px' };
    }
  };

  const getKeyDisplay = (key: string) => {
    switch (key) {
      case 'Delete':
        return (
          <svg
            width="74"
            height="50"
            viewBox="0 0 74 50"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ marginRight: '0px' }}
          >
            <path
              d="M35.3822 22.0061C34.9655 21.5926 34.9655 20.9222 35.3822 20.5087C35.7991 20.0952 36.4748 20.0952 36.8914 20.5087L40.4132 24.0027L43.9347 20.5087C44.3514 20.0952 45.0271 20.0952 45.4439 20.5087C45.8606 20.9221 45.8606 21.5926 45.4439 22.0061L41.9222 25.5L45.4439 28.994C45.8606 29.4074 45.8606 30.0779 45.4439 30.4913C45.0271 30.9048 44.3514 30.9048 43.9347 30.4913L40.4132 26.9974L36.8914 30.4913C36.4748 30.9048 35.7991 30.9048 35.3824 30.4913C34.9655 30.0778 34.9655 29.4074 35.3824 28.9939L38.9039 25.5001L35.3822 22.0061Z"
              fill="#284734"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M30.9811 14.7405L20.1365 25.5L30.9811 36.2595C31.7816 37.0538 32.8674 37.5 33.9996 37.5H48.595C50.9526 37.5 52.8637 35.6038 52.8637 33.2647V17.7353C52.8637 15.3962 50.9526 13.5 48.595 13.5H33.9996C32.8674 13.5 31.7816 13.9463 30.9811 14.7405ZM48.595 35.6647H33.9996C33.3579 35.6647 32.7427 35.4118 32.289 34.9618L22.7525 25.5L32.289 16.0382C32.7427 15.5882 33.3579 15.3353 33.9996 15.3353H48.595C49.9309 15.3353 51.0139 16.4098 51.0139 17.7353V33.2647C51.0139 34.5902 49.9309 35.6647 48.595 35.6647Z"
              fill="#284734"
            />
          </svg>
        );
      case 'Shift':
        // Show filled icon when shift is active, stroked when inactive
        if (layoutName === 'shift') {
          return (
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M14.5461 22.0542H8.75085C8.19905 22.0542 7.91826 21.3901 8.30245 20.9934L19.5515 9.37755C19.7969 9.12415 20.2031 9.12415 20.4485 9.37755L31.6975 20.9934C32.0817 21.3901 31.801 22.0542 31.2491 22.0542H25.4532V28.9371C25.4532 29.2825 25.1735 29.5625 24.8285 29.5625H15.1708C14.8258 29.5625 14.5461 29.2825 14.5461 28.9371V22.0542Z"
                fill="#284734"
              />
            </svg>
          );
        } else {
          return (
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M14.5461 22.0542H8.75085C8.19905 22.0542 7.91826 21.3901 8.30245 20.9934L19.5515 9.37755C19.7969 9.12415 20.2031 9.12415 20.4485 9.37755L31.6975 20.9934C32.0817 21.3901 31.801 22.0542 31.2491 22.0542H25.4532V28.9371C25.4532 29.2825 25.1735 29.5625 24.8285 29.5625H15.1708C14.8258 29.5625 14.5461 29.2825 14.5461 28.9371V22.0542Z"
                stroke="#284734"
                strokeWidth="2"
                fill="none"
              />
            </svg>
          );
        }
      case 'Apply':
        return (
          <span
            style={{
              fontFamily:
                '"HvDTrial Brandon Grotesque", -apple-system, Roboto, Helvetica, sans-serif',
              fontWeight: '700',
              fontSize: '26px',
              lineHeight: '28px',
              color: '#FFF'
            }}
          >
            {showBackButton ? (
              <span style={{ whiteSpace: 'pre-wrap' }}>
                {isRTLKeyboard ? 'ابحث' : 'Search'}
              </span>
            ) : isRTLKeyboard ? (
              'تأكيد'
            ) : (
              'Apply'
            )}
          </span>
        );
      case 'Back':
        return (
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: '10px',
              direction: 'ltr'
            }}
          >
            <svg
              width="48"
              height="48"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15.65 26L26.85 37.2L24 40L8 24L24 8L26.85 10.8L15.65 22H40V26H15.65Z"
                fill="#284734"
              />
            </svg>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                color: '#284734',
                fontSize: '26px',
                fontWeight: '700',
                lineHeight: '28px'
              }}
            >
              <span style={{ whiteSpace: 'pre-wrap' }}>
                {isRTLKeyboard ? 'العودة' : 'Back'}
              </span>
            </div>
          </div>
        );
      case 'Hide':
        return (
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ margin: '0px', padding: '0px', marginRight: '0px' }}
          >
            <path
              d="M5.0625 10.125H7.3125V12.375H5.0625V10.125Z"
              fill="#284734"
            />
            <path d="M11.25 10.125H9V12.375H11.25V10.125Z" fill="#284734" />
            <path
              d="M12.9375 10.125H15.1875V12.375H12.9375V10.125Z"
              fill="#284734"
            />
            <path
              d="M23.0625 10.125H20.8125V12.375H23.0625V10.125Z"
              fill="#284734"
            />
            <path
              d="M28.6875 10.125H30.9375V12.375H28.6875V10.125Z"
              fill="#284734"
            />
            <path d="M27 10.125H24.75V12.375H27V10.125Z" fill="#284734" />
            <path
              d="M16.875 10.125H19.125V12.375H16.875V10.125Z"
              fill="#284734"
            />
            <path d="M7.3125 13.95H5.0625V16.2H7.3125V13.95Z" fill="#284734" />
            <path d="M9 13.95H11.25V16.2H9V13.95Z" fill="#284734" />
            <path
              d="M15.1875 13.95H12.9375V16.2H15.1875V13.95Z"
              fill="#284734"
            />
            <path
              d="M20.8125 13.95H23.0625V16.2H20.8125V13.95Z"
              fill="#284734"
            />
            <path
              d="M30.9375 13.95H28.6875V16.2H30.9375V13.95Z"
              fill="#284734"
            />
            <path d="M24.75 13.95H27V16.2H24.75V13.95Z" fill="#284734" />
            <path d="M19.125 13.95H16.875V16.2H19.125V13.95Z" fill="#284734" />
            <path d="M5.0625 18H7.3125V20.25H5.0625V18Z" fill="#284734" />
            <path d="M27 18H9V20.25H27V18Z" fill="#284734" />
            <path d="M28.6875 18H30.9375V20.25H28.6875V18Z" fill="#284734" />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M2.25 6.1875C1.62872 6.1875 1.125 6.69115 1.125 7.3125V23.0625C1.125 23.6838 1.62872 24.1875 2.25 24.1875H33.75C34.3713 24.1875 34.875 23.6838 34.875 23.0625V7.3125C34.875 6.69115 34.3713 6.1875 33.75 6.1875H2.25ZM2.8125 7.875V22.5H33.1875V7.875H2.8125Z"
              fill="#284734"
            />
            <path
              d="M18 32.227L13.1907 27.5181L12.1498 28.5375L18.0022 34.2681L23.8497 28.5375L22.8087 27.5181L18 32.227Z"
              fill="#284734"
            />
          </svg>
        );
      case 'Space':
        return (
          <div
            style={{ display: 'block', fontWeight: '400', userSelect: 'none' }}
          />
        );
      default:
        return key;
    }
  };

  const getRowStyle = (rowIndex: number): React.CSSProperties => {
    return {
      display: 'flex',
      justifyContent: 'center',
      alignItems: rowIndex === 3 ? 'flex-start' : 'center',
      gap: '8px',
      width: '100%',
      position: rowIndex === 4 ? ('relative' as const) : undefined
    } as React.CSSProperties;
  };

  return (
    <div style={containerStyle}>
      {currentLayout.map((row, rowIndex) => (
        <div key={rowIndex} style={getRowStyle(rowIndex)}>
          {row.map((key) => {
            const getButtonClasses = (key: string) => {
              // Base classes for all buttons
              const baseClasses =
                'transition-all duration-200 ease-in-out active:scale-95';

              if (key === 'Apply') {
                return `${baseClasses} bg-[#47701F] active:bg-[#3d5f1a] focus:bg-[#3d5f1a]`;
              }
              if (key === 'Back') {
                // Match other back buttons in the app: subtle green background and stronger on active
                return `${baseClasses} bg-[rgba(71,112,31,0.2)] active:bg-[rgba(71,112,31,0.4)]`;
              }
              if (['Delete', 'Shift', 'Hide'].includes(key)) {
                return `${baseClasses} bg-[#E4CEAB] active:bg-amber-200 focus:bg-amber-200`;
              }
              if (key === 'Space') {
                return `${baseClasses} bg-white active:bg-[#F4F6F6]`;
              }
              // Default for letters and numbers (white background)
              return `${baseClasses} bg-white active:bg-[#F4F6F6]`;
            };

            return (
              <button
                key={key}
                onClick={(e) => {
                  handleKeyPress(key);
                  setPressedKey(null);
                  (e.currentTarget as HTMLButtonElement).blur();
                }}
                onPointerDown={() => setPressedKey(String(key))}
                onPointerUp={() => setPressedKey(null)}
                onPointerCancel={() => setPressedKey(null)}
                onPointerLeave={() => setPressedKey(null)}
                className={getButtonClasses(key)}
                style={{
                  ...getButtonStyle(key, rowIndex),
                  border: 'none',
                  outline: 'none',
                  ...(pressedKey === String(key)
                    ? ['Shift', 'Delete', 'Hide'].includes(key)
                      ? { backgroundColor: '#BC852E', color: '#FFFFFF' }
                      : key === 'Back'
                        ? { backgroundColor: 'rgba(71,112,31,0.4)' }
                        : key === 'Apply'
                          ? { backgroundColor: '#3d5f1a', color: '#FFFFFF' }
                          : { backgroundColor: '#F4F6F6' }
                    : {})
                }}
              >
                {['Delete', 'Shift', 'Apply', 'Hide', 'Back', 'Space'].includes(
                  key
                ) ? (
                  getKeyDisplay(key)
                ) : (
                  <span
                    style={{
                      fontFamily:
                        '"HvDTrial Brandon Grotesque", -apple-system, Roboto, Helvetica, sans-serif',
                      fontWeight: '400',
                      fontSize: '28px',
                      color: '#284734'
                    }}
                  >
                    {key}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
