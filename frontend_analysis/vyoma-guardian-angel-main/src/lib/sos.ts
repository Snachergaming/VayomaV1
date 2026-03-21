import type { Location, EmergencyContact, SOSAlert } from '@/types';
import { getContacts, getSettings } from './storage';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

/**
 * SOS Emergency System
 */

// Generate SOS alert
export const createSOSAlert = (location: Location): SOSAlert => {
  const contacts = getContacts();
  
  return {
    id: `sos_${Date.now()}`,
    timestamp: new Date(),
    location,
    status: 'active',
    contacts,
  };
};

// Generate location share URL (Google Maps link)
export const generateLocationUrl = (location: Location): string => {
  return `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
};

// Generate SMS message
export const generateSOSMessage = (location: Location, userName: string = 'User'): string => {
  const locationUrl = generateLocationUrl(location);
  return `🚨 EMERGENCY ALERT from ${userName}!\n\nI need help immediately!\n\n📍 My Location:\n${locationUrl}\n\nAddress: ${location.address || 'Unknown'}\n\nThis is an automated SOS alert from Vyoma Safety App.`;
};

// Trigger phone vibration
export const triggerVibration = async (): Promise<void> => {
  const settings = getSettings();
  
  if (!settings.vibrationEnabled) return;
  
  try {
    // Use Capacitor Haptics for native vibration
    await Haptics.impact({ style: ImpactStyle.Heavy });
    
    // Fallback to web Vibration API
    if ('vibrate' in navigator) {
      // SOS pattern: 3 short, 3 long, 3 short (Morse code for SOS)
      navigator.vibrate([
        200, 100, 200, 100, 200, // 3 short
        400, // pause
        500, 100, 500, 100, 500, // 3 long
        400, // pause
        200, 100, 200, 100, 200, // 3 short
      ]);
    }
  } catch (error) {
    console.warn('Vibration not supported:', error);
  }
};

// Play alarm sound
export const playAlarmSound = (): HTMLAudioElement | null => {
  const settings = getSettings();
  
  if (!settings.soundEnabled) return null;
  
  try {
    // Create an oscillator-based alarm for maximum compatibility
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'square';
    gainNode.gain.value = 0.5;
    
    oscillator.start();
    
    // Modulate for alarm effect
    let freq = 800;
    const interval = setInterval(() => {
      freq = freq === 800 ? 1000 : 800;
      oscillator.frequency.value = freq;
    }, 300);
    
    // Stop after 5 seconds
    setTimeout(() => {
      clearInterval(interval);
      oscillator.stop();
      audioContext.close();
    }, 5000);
    
    return null;
  } catch (error) {
    console.warn('Audio not supported:', error);
    return null;
  }
};

// Send SMS (opens native SMS app with pre-filled message)
export const sendSMS = (contacts: EmergencyContact[], message: string): void => {
  const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;

  const normalizeSmsNumber = (phone: string) => {
    const trimmed = phone.trim();
    const hasPlus = trimmed.startsWith('+');
    const digits = trimmed.replace(/[^0-9]/g, '');
    return hasPlus ? `+${digits}` : digits;
  };

  const cleaned = contacts.map((c) => normalizeSmsNumber(c.phone)).filter(Boolean);
  const separator = isIOS ? ';' : ',';
  const numbers = cleaned.join(separator);

  const encoded = encodeURIComponent(message);
  const bodyParamPrefix = isIOS ? '&body=' : '?body=';
  const smsUrl = `sms:${numbers}${bodyParamPrefix}${encoded}`;

  window.location.href = smsUrl;
};

// Make emergency call
export const makeEmergencyCall = (phoneNumber: string = '112'): void => {
  window.open(`tel:${phoneNumber}`, '_self');
};

// Full SOS trigger
export const triggerSOS = async (
  location: Location,
  userName: string = 'User'
): Promise<SOSAlert> => {
  // Create alert
  const alert = createSOSAlert(location);
  
  // Trigger vibration
  await triggerVibration();
  
  // Play alarm sound
  playAlarmSound();
  
  // Generate message
  const message = generateSOSMessage(location, userName);
  
  // Get emergency contacts
  const contacts = getContacts();
  
  if (contacts.length > 0) {
    // Send SMS to contacts
    sendSMS(contacts, message);
  } else {
    // If no contacts, show emergency call option
    console.warn('No emergency contacts configured');
  }
  
  return alert;
};
