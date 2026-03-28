import { ProxyEntities } from 'PosApi/Entities';

import { getLocalizedNameFromExtProps } from './getLocalizedNameFromExtProps';

export const getLocalizedProductName = (
  product:
    | ProxyEntities.SimpleProduct
    | ProxyEntities.ProductSearchResult
    | null,
  locale: string
): string | undefined => {
  if (!product) {
    return;
  }

  const localizedName = getLocalizedNameFromExtProps(
    product.ExtensionProperties,
    locale
  );

  if (localizedName) {
    return localizedName;
  }

  if (locale === 'ar') {
    return product.Name || product.Description;
  }

  return product.Description || product.Name;
};

export const getLocalizedProductNameFromCartLine = (
  cartLine: ProxyEntities.CartLine | null,
  locale: string
): string | undefined => {
  if (!cartLine) {
    return;
  }

  const localizedName = getLocalizedNameFromExtProps(
    cartLine.ExtensionProperties,
    locale
  );

  if (localizedName) {
    return localizedName;
  }

  return cartLine.Description;
};
