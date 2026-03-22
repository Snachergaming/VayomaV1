import type { Location } from '@/types';

/**
 * Live Tracking Link Generation
 */

// Generate a shareable tracking link
export const generateTrackingLink = (
  location: Location,
  userName: string = 'User'
): string => {
  const baseUrl = window.location.origin;
  const params = new URLSearchParams({
    lat: location.latitude.toString(),
    lng: location.longitude.toString(),
    name: userName,
    address: location.address || 'Unknown location',
    ts: Date.now().toString(),
  });

  return `${baseUrl}/track?${params.toString()}`;
};

// Generate SMS message with tracking link
export const generateTrackingMessage = (
  location: Location,
  userName: string = 'User'
): string => {
  const trackingUrl = generateTrackingLink(location, userName);
  return `🔵 Live Location from ${userName}\n\nI'm sharing my live location with you via Vyoma Safety App.\n\n📍 Track me here:\n${trackingUrl}\n\n⚠️ This is a live tracking link. Open it to see my current location.`;
};

// Generate SOS message with tracking link
export const generateSOSWithTrackingMessage = (
  location: Location,
  userName: string = 'User'
): string => {
  const trackingUrl = generateTrackingLink(location, userName);
  const googleMapsUrl = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;

  return `🚨 EMERGENCY SOS from ${userName}!\n\nI need help immediately!\n\n📍 My Location:\n${googleMapsUrl}\n\n🔴 Live Tracking:\n${trackingUrl}\n\nAddress: ${location.address || 'Unknown'}\n\nThis is an automated SOS alert from Vyoma Safety App.`;
};

// Share location via Web Share API or fallback
export const shareLocation = async (
  location: Location,
  userName: string = 'User'
): Promise<boolean> => {
  const trackingUrl = generateTrackingLink(location, userName);
  const message = generateTrackingMessage(location, userName);

  if (navigator.share) {
    try {
      await navigator.share({
        title: `${userName}'s Live Location - Vyoma`,
        text: message,
        url: trackingUrl,
      });
      return true;
    } catch (error) {
      console.log('Share cancelled or failed:', error);
      return false;
    }
  } else {
    // Fallback: Copy to clipboard
    try {
      await navigator.clipboard.writeText(message);
      return true;
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      return false;
    }
  }
};

const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;

const normalizeSmsNumber = (phone: string) => {
  const trimmed = phone.trim();
  // Keep leading + for international numbers, strip everything else to digits
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/[^0-9]/g, '');
  return hasPlus ? `+${digits}` : digits;
};

const buildSmsUrl = (numbers: string, message: string) => {
  const encoded = encodeURIComponent(message);

  // iOS uses `&body=` when there is a recipient.
  // Android/others typically support `?body=`.
  const bodyParamPrefix = isIOS() ? '&body=' : '?body=';
  return `sms:${numbers}${bodyParamPrefix}${encoded}`;
};

const openDeepLink = (url: string) => {
  try {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_self';
    a.rel = 'noreferrer';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch {
    // Fallback
    window.location.href = url;
  }
};

// Share via SMS
export const shareViaSMS = (
  contacts: { phone: string }[],
  message: string
): void => {
  const cleaned = contacts
    .map((c) => normalizeSmsNumber(c.phone))
    .filter(Boolean);

  // Different platforms behave differently with multiple recipients.
  // iOS is most reliable with `;` separator; others with `,`.
  const separator = isIOS() ? ';' : ',';
  const numbers = cleaned.join(separator);

  const smsUrl = buildSmsUrl(numbers, message);
  openDeepLink(smsUrl);
};

// Share via WhatsApp to a single contact
export const shareViaWhatsApp = (
  phone: string,
  message: string
): void => {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const whatsappUrl = buildWhatsAppUrl(cleanPhone, message);
  openExternal(whatsappUrl);
};

// Share via WhatsApp to multiple contacts (opens one at a time)
export const shareViaWhatsAppMultiple = (
  contacts: { phone: string }[],
  message: string
): { openedFirst: boolean; attempted: number } => {
  if (contacts.length === 0) return { openedFirst: false, attempted: 0 };

  // NOTE:
  // - Desktop should use web.whatsapp.com to avoid wa.me -> api.whatsapp.com redirects.
  // - Browsers may block opening multiple tabs; we do best-effort.

  const normalizePhone = (raw: string) => raw.replace(/[^0-9]/g, '');
  const urls = contacts
    .map((c) => normalizePhone(c.phone))
    .filter(Boolean)
    .map((digits) => buildWhatsAppUrl(digits, message));

  const openedFirst = openExternal(urls[0]);

  // Best-effort open remaining contacts with delays (often blocked by popup blockers).
  urls.slice(1).forEach((url, index) => {
    setTimeout(() => {
      openExternal(url);
    }, (index + 1) * 1500);
  });

  return { openedFirst, attempted: urls.length };
};

const isMobileDevice = () => {
  const ua = navigator.userAgent || '';
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
};

const buildWhatsAppUrl = (digitsOnlyPhone: string, message: string) => {
  const encoded = encodeURIComponent(message);
  // Mobile: wa.me opens WhatsApp app when installed.
  // Desktop: use web.whatsapp.com to avoid api.whatsapp.com blocks/redirects.
  return isMobileDevice()
    ? `https://wa.me/${digitsOnlyPhone}?text=${encoded}`
    : `https://web.whatsapp.com/send?phone=${digitsOnlyPhone}&text=${encoded}`;
};

const openExternal = (url: string): boolean => {
  try {
    // Prefer new tab/window. If blocked, fall back to same-tab navigation.
    const w = window.open(url, '_blank', 'noopener,noreferrer');
    if (w) return true;
    window.location.href = url;
    return true;
  } catch {
    try {
      window.location.href = url;
      return true;
    } catch {
      return false;
    }
  }
};
