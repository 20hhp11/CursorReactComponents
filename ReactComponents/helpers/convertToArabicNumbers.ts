export const convertToArabicNumbers = (string: string): string =>
  string.replace(/\d/g, (match) => Number(match).toLocaleString('ar-SA')); // Not used anymore for now

export const convertLayoutToArabicNumbers = (layout: string[]): string[] =>
  layout.map(convertToArabicNumbers);
