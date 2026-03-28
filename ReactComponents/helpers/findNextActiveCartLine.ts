import { ProxyEntities } from 'PosApi/Entities';

export const findNextActiveCartLine = (
  cartLines: ProxyEntities.CartLine[],
  selectedCartLine: ProxyEntities.CartLine
): ProxyEntities.CartLine | null => {
  const currentIndex = cartLines.findIndex(
    (cartLine) => cartLine.LineId === selectedCartLine.LineId
  );

  if (currentIndex < 0 || currentIndex >= cartLines.length) {
    return null;
  }

  // 1) Search forward from currentIndex+1 to end
  for (let i = currentIndex + 1; i < cartLines.length; i += 1) {
    if (cartLines[i].IsVoided === false) {
      return cartLines[i];
    }
  }

  // 2) Search backward from currentIndex-1 down to 0
  for (let i = currentIndex - 1; i >= 0; i -= 1) {
    if (cartLines[i].IsVoided === false) {
      return cartLines[i];
    }
  }

  // Not found in both directions
  return null;
};
