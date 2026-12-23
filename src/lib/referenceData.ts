// System-level reference lists only (ISO countries, dialing codes, currencies).
// Zero personal, professional, business, or directory data is stored here.

export interface CountryOption {
  code: string;
  name: string;
  dial: string;
  currency: string;
}

export const WORLD_COUNTRIES: CountryOption[] = [
  { code: 'PK', name: 'Pakistan', dial: '+92', currency: 'PKR' },
  { code: 'AE', name: 'United Arab Emirates', dial: '+971', currency: 'AED' },
  { code: 'SA', name: 'Saudi Arabia', dial: '+966', currency: 'SAR' },
  { code: 'GB', name: 'United Kingdom', dial: '+44', currency: 'GBP' },
  { code: 'US', name: 'United States', dial: '+1', currency: 'USD' },
  { code: 'CA', name: 'Canada', dial: '+1', currency: 'CAD' },
  { code: 'AU', name: 'Australia', dial: '+61', currency: 'AUD' },
  { code: 'DE', name: 'Germany', dial: '+49', currency: 'EUR' },
  { code: 'FR', name: 'France', dial: '+33', currency: 'EUR' },
  { code: 'IT', name: 'Italy', dial: '+39', currency: 'EUR' },
  { code: 'ES', name: 'Spain', dial: '+34', currency: 'EUR' },
  { code: 'NL', name: 'Netherlands', dial: '+31', currency: 'EUR' },
  { code: 'TR', name: 'Türkiye', dial: '+90', currency: 'TRY' },
  { code: 'QA', name: 'Qatar', dial: '+974', currency: 'QAR' },
  { code: 'OM', name: 'Oman', dial: '+968', currency: 'OMR' },
  { code: 'KW', name: 'Kuwait', dial: '+965', currency: 'KWD' },
  { code: 'BH', name: 'Bahrain', dial: '+973', currency: 'BHD' },
  { code: 'MY', name: 'Malaysia', dial: '+60', currency: 'MYR' },
  { code: 'SG', name: 'Singapore', dial: '+65', currency: 'SGD' },
  { code: 'IN', name: 'India', dial: '+91', currency: 'INR' },
  { code: 'BD', name: 'Bangladesh', dial: '+880', currency: 'BDT' },
  { code: 'AF', name: 'Afghanistan', dial: '+93', currency: 'AFN' },
  { code: 'IR', name: 'Iran', dial: '+98', currency: 'IRR' },
  { code: 'CN', name: 'China', dial: '+86', currency: 'CNY' },
  { code: 'JP', name: 'Japan', dial: '+81', currency: 'JPY' },
  { code: 'KR', name: 'South Korea', dial: '+82', currency: 'KRW' },
  { code: 'ID', name: 'Indonesia', dial: '+62', currency: 'IDR' },
  { code: 'EG', name: 'Egypt', dial: '+20', currency: 'EGP' },
  { code: 'ZA', name: 'South Africa', dial: '+27', currency: 'ZAR' },
  { code: 'NG', name: 'Nigeria', dial: '+234', currency: 'NGN' },
  { code: 'KE', name: 'Kenya', dial: '+254', currency: 'KES' },
  { code: 'BR', name: 'Brazil', dial: '+55', currency: 'BRL' },
  { code: 'MX', name: 'Mexico', dial: '+52', currency: 'MXN' },
  { code: 'SE', name: 'Sweden', dial: '+46', currency: 'SEK' },
  { code: 'NO', name: 'Norway', dial: '+47', currency: 'NOK' },
  { code: 'CH', name: 'Switzerland', dial: '+41', currency: 'CHF' },
  { code: 'NZ', name: 'New Zealand', dial: '+64', currency: 'NZD' },
  { code: 'IE', name: 'Ireland', dial: '+353', currency: 'EUR' },
  { code: 'PL', name: 'Poland', dial: '+48', currency: 'PLN' },
  { code: 'ES', name: 'Spain', dial: '+34', currency: 'EUR' },
].filter((item, index, arr) => arr.findIndex((x) => x.code === item.code) === index);

export const CURRENCY_CODES = [
  'PKR',
  'USD',
  'EUR',
  'GBP',
  'AED',
  'SAR',
  'QAR',
  'CAD',
  'AUD',
  'TRY',
  'MYR',
  'SGD',
  'INR',
  'BDT',
  'CNY',
  'JPY',
  'CHF',
];

export const PROFILE_TYPE_LABELS: Record<string, { en: string; ur: string }> = {
  individual: { en: 'Individual', ur: 'فرد' },
  professional: { en: 'Independent Professional', ur: 'آزاد پیشہ ور' },
  skilled_worker: { en: 'Skilled Worker', ur: 'ہنر مند کاریگر' },
  freelancer: { en: 'Freelancer', ur: 'فری لانسر' },
  business: { en: 'Business / Shop', ur: 'کاروبار / دکان' },
  organization: { en: 'Organization', ur: 'تنظیم' },
  institution: { en: 'Institution', ur: 'ادارہ' },
};

export const VERIFICATION_TYPE_LABELS: Record<string, { en: string; ur: string }> = {
  identity: { en: 'Identity Verification', ur: 'شناخت کی تصدیق' },
  qualification: { en: 'Qualification Verification', ur: 'تعلیمی اسناد کی تصدیق' },
  license: { en: 'Professional License', ur: 'پیشہ ورانہ لائسنس کی تصدیق' },
  business: { en: 'Business Verification', ur: 'کاروبار کی تصدیق' },
  organization: { en: 'Organization Verification', ur: 'ادارے کی تصدیق' },
};
