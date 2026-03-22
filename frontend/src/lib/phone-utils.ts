import { z } from 'zod';

export interface CountryCode {
  code: string;
  name: string;
  dial: string;
  flag: string;
}

export const countryCodes: CountryCode[] = [
  { code: 'IN', name: 'India', dial: '+91', flag: '🇮🇳' },
  { code: 'US', name: 'United States', dial: '+1', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', dial: '+44', flag: '🇬🇧' },
  { code: 'CA', name: 'Canada', dial: '+1', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', dial: '+61', flag: '🇦🇺' },
  { code: 'AE', name: 'UAE', dial: '+971', flag: '🇦🇪' },
  { code: 'SG', name: 'Singapore', dial: '+65', flag: '🇸🇬' },
  { code: 'NZ', name: 'New Zealand', dial: '+64', flag: '🇳🇿' },
  { code: 'ZA', name: 'South Africa', dial: '+27', flag: '🇿🇦' },
  { code: 'DE', name: 'Germany', dial: '+49', flag: '🇩🇪' },
  { code: 'FR', name: 'France', dial: '+33', flag: '🇫🇷' },
  { code: 'IT', name: 'Italy', dial: '+39', flag: '🇮🇹' },
  { code: 'ES', name: 'Spain', dial: '+34', flag: '🇪🇸' },
  { code: 'JP', name: 'Japan', dial: '+81', flag: '🇯🇵' },
  { code: 'CN', name: 'China', dial: '+86', flag: '🇨🇳' },
  { code: 'BR', name: 'Brazil', dial: '+55', flag: '🇧🇷' },
  { code: 'MX', name: 'Mexico', dial: '+52', flag: '🇲🇽' },
  { code: 'RU', name: 'Russia', dial: '+7', flag: '🇷🇺' },
  { code: 'KR', name: 'South Korea', dial: '+82', flag: '🇰🇷' },
  { code: 'PH', name: 'Philippines', dial: '+63', flag: '🇵🇭' },
  { code: 'MY', name: 'Malaysia', dial: '+60', flag: '🇲🇾' },
  { code: 'ID', name: 'Indonesia', dial: '+62', flag: '🇮🇩' },
  { code: 'TH', name: 'Thailand', dial: '+66', flag: '🇹🇭' },
  { code: 'VN', name: 'Vietnam', dial: '+84', flag: '🇻🇳' },
  { code: 'PK', name: 'Pakistan', dial: '+92', flag: '🇵🇰' },
  { code: 'BD', name: 'Bangladesh', dial: '+880', flag: '🇧🇩' },
  { code: 'NG', name: 'Nigeria', dial: '+234', flag: '🇳🇬' },
  { code: 'EG', name: 'Egypt', dial: '+20', flag: '🇪🇬' },
  { code: 'KE', name: 'Kenya', dial: '+254', flag: '🇰🇪' },
  { code: 'SA', name: 'Saudi Arabia', dial: '+966', flag: '🇸🇦' },
];

// Validation schema for phone numbers
export const phoneSchema = z
  .string()
  .min(6, 'Phone number is too short')
  .max(15, 'Phone number is too long')
  .regex(/^\d+$/, 'Phone number must contain only digits');

export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name is too long'),
  countryCode: z.string().min(1, 'Country code is required'),
  phoneNumber: phoneSchema,
  relationship: z.string().optional(),
  isPrimary: z.boolean().default(false),
});

export type ContactFormData = z.infer<typeof contactSchema>;

// Format full phone number with country code
export const formatFullPhone = (countryCode: string, phoneNumber: string): string => {
  const cleanNumber = phoneNumber.replace(/\D/g, '');
  return `${countryCode}${cleanNumber}`;
};

// Parse existing phone number to extract country code and number
export const parsePhoneNumber = (fullPhone: string): { countryCode: string; phoneNumber: string } => {
  // Try to match known country codes
  for (const country of countryCodes) {
    if (fullPhone.startsWith(country.dial)) {
      return {
        countryCode: country.dial,
        phoneNumber: fullPhone.slice(country.dial.length),
      };
    }
  }
  
  // Default to India if no match
  if (fullPhone.startsWith('+')) {
    // Try to extract dial code
    const match = fullPhone.match(/^(\+\d{1,4})/);
    if (match) {
      return {
        countryCode: match[1],
        phoneNumber: fullPhone.slice(match[1].length),
      };
    }
  }
  
  return {
    countryCode: '+91',
    phoneNumber: fullPhone.replace(/^\+/, ''),
  };
};
