// Shake Detection Hook for Vyoma Emergency SOS
// Detects strong phone shaking for quick emergency call

import { useState, useEffect, useCallback, useRef } from 'react';
import { Motion } from '@capacitor/motion';
import { Capacitor } from '@capacitor/core';

interface ShakeConfig {
  threshold: number;        // Acceleration threshold to detect shake
  shakeCount: number;       // Number of shakes required
  shakeWindow: number;      // Time window in ms to detect shakes
  cooldown: number;         // Cooldown between shake triggers
  enabled: boolean;         // Enable/disable shake detection
}

interface UseShakeDetectionReturn {
  isShakeDetected: boolean;
  isListening: boolean;
  error: string | null;
  startListening: () => Promise<void>;
  stopListening: () => void;
}

const DEFAULT_CONFIG: ShakeConfig = {
  threshold: 20,            // Acceleration threshold (m/s²) - lowered for easier detection
  shakeCount: 3,            // Require 3 shakes
  shakeWindow: 2000,        // Within 2 seconds
  cooldown: 10000,          // 10 second cooldown
  enabled: true,
};

export const useShakeDetection = (
  onShakeDetected: () => void,
  config: Partial<ShakeConfig> = {}
): UseShakeDetectionReturn => {
  const [isShakeDetected, setIsShakeDetected] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const shakeTimestamps = useRef<number[]>([]);
  const lastTriggerTime = useRef<number>(0);
  const listenerHandle = useRef<any>(null);
  const callbackRef = useRef(onShakeDetected);
  
  const mergedConfig = { ...DEFAULT_CONFIG, ...config };

  // Update callback ref when it changes
  useEffect(() => {
    callbackRef.current = onShakeDetected;
  }, [onShakeDetected]);

  const detectShake = useCallback((acceleration: { x: number; y: number; z: number }) => {
    if (!mergedConfig.enabled) return;
    
    const now = Date.now();
    
    // Check cooldown
    if (now - lastTriggerTime.current < mergedConfig.cooldown) {
      return;
    }
    
    // Calculate total acceleration magnitude (subtract gravity ~9.8)
    const magnitude = Math.sqrt(
      acceleration.x ** 2 + 
      acceleration.y ** 2 + 
      acceleration.z ** 2
    ) - 9.8;
    
    // Check if acceleration exceeds threshold
    if (magnitude > mergedConfig.threshold) {
      // Add timestamp
      shakeTimestamps.current.push(now);
      
      // Remove old timestamps outside the window
      shakeTimestamps.current = shakeTimestamps.current.filter(
        timestamp => now - timestamp < mergedConfig.shakeWindow
      );
      
      console.log(`Shake detected! Count: ${shakeTimestamps.current.length}/${mergedConfig.shakeCount}, Magnitude: ${magnitude.toFixed(2)}`);
      
      // Check if we have enough shakes within the window
      if (shakeTimestamps.current.length >= mergedConfig.shakeCount) {
        console.log('🚨 SHAKE THRESHOLD MET! Triggering emergency...');
        
        // Reset
        shakeTimestamps.current = [];
        lastTriggerTime.current = now;
        setIsShakeDetected(true);
        
        // Trigger callback using ref (always latest)
        callbackRef.current();
        
        // Reset shake detected state after a moment
        setTimeout(() => setIsShakeDetected(false), 1000);
      }
    }
  }, [mergedConfig]);

  const startListening = useCallback(async () => {
    if (isListening) {
      console.log('Shake detection already running');
      return;
    }

    // Check if on native platform (Android/iOS)
    if (Capacitor.isNativePlatform()) {
      try {
        // Use Capacitor Motion plugin
        listenerHandle.current = await Motion.addListener('accel', (event) => {
          detectShake({
            x: event.acceleration.x,
            y: event.acceleration.y,
            z: event.acceleration.z,
          });
        });
        
        setIsListening(true);
        setError(null);
        console.log('📱 Shake detection started (Capacitor Native)');
      } catch (err) {
        const errorMsg = 'Failed to start motion detection on native';
        setError(errorMsg);
        console.error(errorMsg, err);
      }
      return;
    }

    // Web fallback using DeviceMotion API
    if ('DeviceMotionEvent' in window) {
      try {
        // Request permission on iOS 13+
        if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
          const permission = await (DeviceMotionEvent as any).requestPermission();
          if (permission !== 'granted') {
            setError('Motion permission denied');
            return;
          }
        }
        
        const handleMotion = (event: DeviceMotionEvent) => {
          if (event.accelerationIncludingGravity) {
            detectShake({
              x: event.accelerationIncludingGravity.x || 0,
              y: event.accelerationIncludingGravity.y || 0,
              z: event.accelerationIncludingGravity.z || 0,
            });
          }
        };
        
        window.addEventListener('devicemotion', handleMotion);
        listenerHandle.current = handleMotion;
        setIsListening(true);
        setError(null);
        console.log('📱 Shake detection started (Web DeviceMotion API)');
      } catch (err) {
        setError('Failed to start motion detection');
        console.error('Motion detection error:', err);
      }
    } else {
      setError('Device motion not supported on this device');
      console.warn('DeviceMotion API not available');
    }
  }, [isListening, detectShake]);

  const stopListening = useCallback(() => {
    if (Capacitor.isNativePlatform()) {
      if (listenerHandle.current) {
        listenerHandle.current.remove();
        listenerHandle.current = null;
      }
      Motion.removeAllListeners();
    } else {
      if (listenerHandle.current) {
        window.removeEventListener('devicemotion', listenerHandle.current);
        listenerHandle.current = null;
      }
    }
    
    setIsListening(false);
    shakeTimestamps.current = [];
    console.log('📱 Shake detection stopped');
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    isShakeDetected,
    isListening,
    error,
    startListening,
    stopListening,
  };
};

export default useShakeDetection;
