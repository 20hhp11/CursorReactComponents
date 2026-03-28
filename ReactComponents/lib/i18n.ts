export type Language = 'en' | 'ar';
const translations = {
  en: {
    ok: 'Ok',
    logo: 'alHatab FOODS',
    getAssistance: 'Get Assistance',
    language: 'العربية',
    welcome: 'Welcome',
    start: 'Start',
    scanProduct: 'Please scan your first product or press Start',
    scanFirstProductOrStart: 'Please scan your first product or press Start',
    scanProductShort: 'Please scan your first product',
    hotDrinks: 'Hot Drinks',
    coldDrinks: 'Cold Drinks',
    pastry: 'Pastry',
    cart: 'Cart',
    subtotal: 'SUBTOTAL',
    tax: 'TAX',
    discounts: 'DISCOUNTS',
    totalAmountDue: 'TOTAL AMOUNT DUE',
    pay: 'Pay',
    searchItems: 'Search items',
    search: 'Search',
    back: 'Back',
    other: 'Other',
    icedVanillaCappuccino: 'Iced Vanilla Cappuccino',
    subDescription: 'sub description',
    chooseSize: 'Choose Size',
    small: 'Small',
    medium: 'Medium',
    large: 'Large',
    quantity: 'Quantity',
    total: 'TOTAL',
    addToCart: 'Add to Cart',
    Apply: 'Apply',
    addCouponCodePlaceholder: 'Add coupon code',
    productNotFound: 'Product not found',
    scanBarcodeErrorMessage:
      'We couldn’t find any product with barcode {{barcode}}. Please scan again.',
    productWasNotAdded: 'Product was not added to cart due to an error',
    addProductErrorMessage:
      'We couldn’t add the product because of an error. Please try again.',
    loading: 'Loading...',
    membershipNotFound: 'Number not found. Sign up at:',
    error: 'Error',
    scanYourMembershipBarcode: 'to scan your membership barcode',
    or: 'or',
    clickHere: 'Click Here',
    scanYourMembershipBarcodeTitle: 'Scan Your Membership Barcode',
    membershipId: 'Membership ID',
    addMembershipErrorMessage:
      'We couldn’t add the membership to cart because of an error. Please try again.',
    FinalAppliedDiscount: 'Final applied discount',
    Discount: 'Discount',
    Loading: 'Loading'
  },
  ar: {
    ok: 'تمام',
    logo: 'الحطب للأطعمة',
    getAssistance: 'اطلب المساعدة',
    language: 'English',
    welcome: 'يا هلا بك',
    start: 'ابدأ',
    scanProduct: 'امسح كود المنتج لبدء التسوق أو اضغط على ابدأ',
    scanFirstProductOrStart: 'امسح كود المنتج لبدء التسوق أو اضغط على ابدأ',
    scanProductShort: 'امسح كود المنتج لبدء التسوق',
    hotDrinks: 'المشروبات الساخنة',
    coldDrinks: 'المشروبات الباردة',
    pastry: 'المعجّنات',
    cart: 'عربة التسوق',
    subtotal: 'المجموع الفرعي',
    tax: 'الضريبة',
    discounts: 'الخصومات',
    totalAmountDue: 'إجمالي المبلغ المستحق',
    pay: 'ادفع',
    searchItems: 'البحث عن العناصر',
    search: 'بحث',
    back: 'العودة',
    other: 'أخرى',
    icedVanillaCappuccino: 'كابتشينو الفانيليا المثلج',
    subDescription: 'وصف فرعي',
    chooseSize: 'اختر الحجم',
    small: 'صغير',
    medium: 'متوسط',
    large: 'كبير',
    quantity: 'الكمية',
    total: 'المجموع',
    addToCart: 'أضف إلى السلة',
    Apply: 'تأكيد',
    addCouponCodePlaceholder: 'أضف رمز القسيمة',
    productNotFound: 'لم يتم العثور على المنتج',
    scanBarcodeErrorMessage:
      'لم نعثر على أي منتج يحمل الرمز الشريطي {{barcode}}. يرجى المسح مرة أخرى.',
    productWasNotAdded: 'لم تتم إضافة المنتج إلى سلة التسوق بسبب خطأ',
    addProductErrorMessage:
      'لم نتمكن من إضافة المنتج بسبب خطأ. يُرجى المحاولة مرة أخرى',
    loading: '...تحميل',
    membershipNotFound: 'الرقم غير مسجل. سجّل عبر:',
    error: 'خطأ',
    scanYourMembershipBarcode: 'لمسح رقم عضويتك',
    or: 'أو',
    clickHere: 'اضغط هنا',
    scanYourMembershipBarcodeTitle: 'امسح رقم عضويتك',
    membershipId: 'رقم عضويتك',
    addMembershipErrorMessage:
      'لم نتمكن من إضافة العضوية إلى سلة التسوق بسبب خطأ ما. يرجى المحاولة مرة أخرى.',
    FinalAppliedDiscount: 'خصم التطبيق النهائي',
    Discount: 'تخفيض',
    Loading: 'تحميل'
  }
} as const;

export type TranslationKey = keyof typeof translations.en;
type ReplacementValues = Record<string, string | number>;
const DEFAULT_LANGUAGE: Language = 'en';

function formatTranslation(
  value: string,
  replacements?: ReplacementValues
): string {
  if (!replacements) {
    return value;
  }

  return value.replace(/\{(\w+)\}/g, (_, token: string) => {
    if (Object.prototype.hasOwnProperty.call(replacements, token)) {
      return String(replacements[token]);
    }
    return `{${token}}`;
  });
}

export function getTranslation(lang: Language, key: TranslationKey): string {
  const languagePack = translations[lang] ?? translations[DEFAULT_LANGUAGE];
  return (languagePack[key] ??
    translations[DEFAULT_LANGUAGE][key] ??
    key) as string;
}

export function t(
  lang: Language,
  key: TranslationKey,
  replacements?: ReplacementValues
): string {
  const template = getTranslation(lang, key);
  return formatTranslation(template, replacements);
}
