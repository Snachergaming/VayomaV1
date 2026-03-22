// Emergency SOS Utilities for Vyoma Women Safety App
// Handles SMS, Calls, Location, and Message Generation

import { Geolocation } from '@capacitor/geolocation';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

// ============================================
// TYPES
// ============================================
export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
}

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

// ============================================
// PHONE NUMBER UTILITIES
// ============================================

/**
 * Normalize phone number - remove all non-digit characters except leading +
 */
export const normalizePhone = (phone: string): string => {
  const trimmed = phone.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/[^0-9]/g, '');
  return hasPlus ? `+${digits}` : digits;
};

/**
 * Validate phone number format
 */
export const isValidPhone = (phone: string): boolean => {
  const normalized = normalizePhone(phone);
  return normalized.length >= 10;
};

// ============================================
// LOCATION UTILITIES
// ============================================

/**
 * Get current GPS location
 */
export const getCurrentLocation = async (): Promise<LocationData | null> => {
  try {
    const position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 10000,
    });
    
    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
    };
  } catch (error) {
    console.error('Failed to get location:', error);
    return null;
  }
};

/**
 * Generate Google Maps URL from coordinates
 */
export const generateMapsUrl = (location: LocationData): string => {
  return `https://maps.google.com/?q=${location.latitude},${location.longitude}`;
};

// ============================================
// MESSAGE GENERATOR
// ============================================

/**
 * Generate emergency SOS message with location
 */
export const generateEmergencyMessage = (
  userName: string,
  location: LocationData | null
): string => {
  const mapsUrl = location ? generateMapsUrl(location) : 'Location unavailable';
  
  return `🚨 EMERGENCY ALERT

${userName} may be in danger.

📍 Location:
${mapsUrl}

⚠️ Please help immediately!

- Sent via Vyoma Safety App`;
};

// ============================================
// VIBRATION
// ============================================

/**
 * Trigger strong emergency vibration pattern
 */
export const triggerEmergencyVibration = async (): Promise<void> => {
  try {
    // Multiple strong vibrations for emergency
    await Haptics.impact({ style: ImpactStyle.Heavy });
    await new Promise(resolve => setTimeout(resolve, 100));
    await Haptics.impact({ style: ImpactStyle.Heavy });
    await new Promise(resolve => setTimeout(resolve, 100));
    await Haptics.impact({ style: ImpactStyle.Heavy });
  } catch (error) {
    console.error('Vibration failed:', error);
    // Fallback to navigator vibration
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200, 100, 200]);
    }
  }
};

/**
 * Trigger short vibration for shake detection
 */
export const triggerShakeVibration = async (): Promise<void> => {
  try {
    await Haptics.impact({ style: ImpactStyle.Heavy });
  } catch (error) {
    if ('vibrate' in navigator) {
      navigator.vibrate(300);
    }
  }
};

// ============================================
// ALARM SOUND
// ============================================

let alarmAudio: HTMLAudioElement | null = null;

/**
 * Play loud alarm sound
 */
export const playAlarmSound = (): void => {
  try {
    // Stop any existing alarm
    stopAlarmSound();
    
    // Create oscillator-based alarm for loud sound
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800; // High pitch alarm
    oscillator.type = 'square';
    gainNode.gain.value = 0.5;
    
    oscillator.start();
    
    // Modulate frequency for siren effect
    let freq = 800;
    const interval = setInterval(() => {
      freq = freq === 800 ? 600 : 800;
      oscillator.frequency.value = freq;
    }, 500);
    
    // Stop after 5 seconds
    setTimeout(() => {
      clearInterval(interval);
      oscillator.stop();
      audioContext.close();
    }, 5000);
    
  } catch (error) {
    console.error('Alarm sound failed:', error);
  }
};

/**
 * Stop alarm sound
 */
export const stopAlarmSound = (): void => {
  if (alarmAudio) {
    alarmAudio.pause();
    alarmAudio.currentTime = 0;
    alarmAudio = null;
  }
};

// ============================================
// SMS FUNCTIONS
// ============================================

/**
 * Send SMS to a single contact using native SMS capability
 * Opens SMS app with pre-filled message
 */
export const sendSMS = (phone: string, message: string): void => {
  const cleanPhone = normalizePhone(phone);
  const encodedMessage = encodeURIComponent(message);
  
  // Detect platform for correct SMS format
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const separator = isIOS ? '&body=' : '?body=';
  
  const smsUrl = `sms:${cleanPhone}${separator}${encodedMessage}`;
  window.location.href = smsUrl;
};

/**
 * Send SMS to multiple contacts
 * Opens SMS app with all recipients
 */
export const sendSMSToMultiple = (phones: string[], message: string): void => {
  const cleanPhones = phones.map(p => normalizePhone(p)).join(',');
  const encodedMessage = encodeURIComponent(message);
  
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const separator = isIOS ? '&body=' : '?body=';
  
  const smsUrl = `sms:${cleanPhones}${separator}${encodedMessage}`;
  window.location.href = smsUrl;
};

// ============================================
// CALL FUNCTIONS
// ============================================

/**
 * Make direct phone call to a contact
 */
export const makeEmergencyCall = (phone: string): void => {
  const cleanPhone = normalizePhone(phone);
  window.location.href = `tel:${cleanPhone}`;
};

// ============================================
// COOLDOWN MANAGER
// ============================================

let lastTriggerTime = 0;
const COOLDOWN_PERIOD = 10000; // 10 seconds

/**
 * Check if SOS can be triggered (cooldown check)
 */
export const canTriggerSOS = (): boolean => {
  const now = Date.now();
  if (now - lastTriggerTime < COOLDOWN_PERIOD) {
    return false;
  }
  lastTriggerTime = now;
  return true;
};

/**
 * Reset cooldown timer
 */
export const resetCooldown = (): void => {
  lastTriggerTime = 0;
};

/**
 * Get remaining cooldown time in seconds
 */
export const getRemainingCooldown = (): number => {
  const elapsed = Date.now() - lastTriggerTime;
  const remaining = Math.max(0, COOLDOWN_PERIOD - elapsed);
  return Math.ceil(remaining / 1000);
};
