import { useEffect, useRef } from 'react';
import { getSettings } from '@/lib/storage';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import type { SafetyAssessment } from '@/types';

interface UseDangerAlertProps {
  assessment: SafetyAssessment | null;
}

export const useDangerAlert = ({ assessment }: UseDangerAlertProps) => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const hasAlertedRef = useRef<string | null>(null);

  const playDangerSound = () => {
    const settings = getSettings();
    if (!settings.soundEnabled) return;

    try {
      // Stop any existing sound
      if (oscillatorRef.current) {
        oscillatorRef.current.stop();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;

      const oscillator = audioContext.createOscillator();
      oscillatorRef.current = oscillator;

      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 600;
      oscillator.type = 'sawtooth';
      gainNode.gain.value = 0.4;

      oscillator.start();

      // Create warning pattern
      let count = 0;
      const interval = setInterval(() => {
        count++;
        oscillator.frequency.value = oscillator.frequency.value === 600 ? 800 : 600;
        if (count >= 10) {
          clearInterval(interval);
          oscillator.stop();
          audioContext.close();
          oscillatorRef.current = null;
          audioContextRef.current = null;
        }
      }, 250);
    } catch (error) {
      console.warn('Audio not supported:', error);
    }
  };

  const triggerDangerVibration = async () => {
    const settings = getSettings();
    if (!settings.vibrationEnabled) return;

    try {
      // Use Capacitor Haptics for native vibration
      await Haptics.impact({ style: ImpactStyle.Heavy });
      await Haptics.impact({ style: ImpactStyle.Heavy });

      // Fallback to web Vibration API - danger pattern
      if ('vibrate' in navigator) {
        navigator.vibrate([
          500, 200, 500, 200, 500, // Long vibrations
          100, 100, 100, 100, 100, // Quick pulses
          500, 200, 500, // More long vibrations
        ]);
      }
    } catch (error) {
      console.warn('Vibration not supported:', error);
    }
  };

  useEffect(() => {
    if (!assessment) return;

    const settings = getSettings();
    if (!settings.alertsEnabled) return;

    // Only alert for danger zones and only once per location change
    const alertKey = `${assessment.status}-${assessment.riskScore}`;
    if (assessment.status === 'danger' && hasAlertedRef.current !== alertKey) {
      hasAlertedRef.current = alertKey;
      playDangerSound();
      triggerDangerVibration();
    } else if (assessment.status !== 'danger') {
      // Reset alert state when leaving danger zone
      hasAlertedRef.current = null;
    }

    return () => {
      // Cleanup audio on unmount
      if (oscillatorRef.current) {
        try {
          oscillatorRef.current.stop();
        } catch (e) {
          // Already stopped
        }
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [assessment]);

  return {
    playDangerSound,
    triggerDangerVibration,
  };
};
