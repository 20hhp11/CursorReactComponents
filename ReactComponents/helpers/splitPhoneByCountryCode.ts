import { CountryCode } from '@/types';

export const splitPhoneByCountryCode = (
  phone: string,
  codes: CountryCode[]
): { countryCode: CountryCode | null; phoneNumber: string } => {
  if (typeof phone !== 'string') {
    return { countryCode: null, phoneNumber: '' };
  }

  const trimmedPhone = phone.trim();

  if (!trimmedPhone) {
    return { countryCode: null, phoneNumber: '' };
  }

  const matchedCode = codes.find(({ code }) => trimmedPhone.startsWith(code));

  if (!matchedCode) {
    return { countryCode: null, phoneNumber: trimmedPhone };
  }

  const localNumber = trimmedPhone.slice(matchedCode.code.length);

  return { countryCode: matchedCode, phoneNumber: localNumber };
};
