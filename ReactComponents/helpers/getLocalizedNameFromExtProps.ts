import { ProxyEntities } from 'PosApi/Entities';

import { ExtensionPropertyNames } from '../../../Constants/ExtensionPropertyNames';

export const getLocalizedNameFromExtProps = (
  extProperties: ProxyEntities.CommerceProperty[] = [],
  locale: string
): string | undefined => {
  if (!extProperties?.length) {
    return;
  }

  const translationKey = `${ExtensionPropertyNames.productTranslations}_${locale}`;

  const productNameFromExtProp = extProperties.find(
    (property) => property?.Key && property.Key.includes(translationKey)
  )?.Value?.StringValue;

  return productNameFromExtProp;
};
