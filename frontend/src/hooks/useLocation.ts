import { useState, useEffect, useCallback, useRef } from 'react';
import { Geolocation, type Position } from '@capacitor/geolocation';
import type { Location } from '@/types';

interface UseLocationReturn {
  location: Location | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  watchPosition: () => void;
  stopWatching: () => void;
}

// Reverse geocoding using Nominatim (OpenStreetMap)
const getAddressFromCoords = async (lat: number, lng: number): Promise<string> => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'VyomaSafetyApp/1.0',
        },
      }
    );
    const data = await response.json();
    return data.display_name || 'Address not found';
  } catch (error) {
    console.error('Geocoding error:', error);
    return 'Unable to fetch address';
  }
};

export const useLocation = (): UseLocationReturn => {
  const [location, setLocation] = useState<Location | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const watchIdRef = useRef<string | null>(null);
  const isMountedRef = useRef(true);
  const hasInitialized = useRef(false);

  const processPosition = useCallback(async (position: Position) => {
    if (!isMountedRef.current) return;
    
    const { latitude, longitude, accuracy } = position.coords;
    
    // Get address in background, don't block
    const address = await getAddressFromCoords(latitude, longitude);
    
    if (!isMountedRef.current) return;
    
    const newLocation: Location = {
      latitude,
      longitude,
      address,
      timestamp: new Date(),
      accuracy: accuracy ?? undefined,
    };
    
    setLocation(newLocation);
    setLoading(false);
    setError(null);
  }, []);

  const getCurrentPosition = useCallback(async () => {
    if (!isMountedRef.current) return;
    
    setLoading(true);
    setError(null);

    try {
      // Try Capacitor Geolocation first
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });
      await processPosition(position);
    } catch (capacitorError) {
      console.warn('Capacitor geolocation failed, trying web API:', capacitorError);
      
      // Fallback to Web Geolocation API
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            await processPosition(position);
          },
          (geoError) => {
            if (isMountedRef.current) {
              setError(geoError.message);
              setLoading(false);
            }
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000,
          }
        );
      } else {
        if (isMountedRef.current) {
          setError('Geolocation is not supported by this device');
          setLoading(false);
        }
      }
    }
  }, [processPosition]);

  const watchPosition = useCallback(async () => {
    if (watchIdRef.current) return; // Already watching
    
    try {
      const id = await Geolocation.watchPosition(
        { enableHighAccuracy: true },
        async (position, err) => {
          if (!isMountedRef.current) return;
          if (err) {
            setError(err.message);
            return;
          }
          if (position) {
            await processPosition(position);
          }
        }
      );
      watchIdRef.current = id;
    } catch (error) {
      console.warn('Watch position failed:', error);
      
      // Fallback to web API
      if ('geolocation' in navigator) {
        const id = navigator.geolocation.watchPosition(
          async (position) => {
            await processPosition(position);
          },
          (geoError) => {
            if (isMountedRef.current) {
              setError(geoError.message);
            }
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 5000,
          }
        );
        watchIdRef.current = String(id);
      }
    }
  }, [processPosition]);

  const stopWatching = useCallback(async () => {
    if (watchIdRef.current) {
      try {
        await Geolocation.clearWatch({ id: watchIdRef.current });
      } catch {
        // Fallback for web API
        navigator.geolocation.clearWatch(Number(watchIdRef.current));
      }
      watchIdRef.current = null;
    }
  }, []);

  const refresh = useCallback(async () => {
    await getCurrentPosition();
  }, [getCurrentPosition]);

  // Initial fetch - only once
  useEffect(() => {
    isMountedRef.current = true;
    
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      getCurrentPosition();
    }
    
    return () => {
      isMountedRef.current = false;
      if (watchIdRef.current) {
        stopWatching();
      }
    };
  }, []);

  return {
    location,
    loading,
    error,
    refresh,
    watchPosition,
    stopWatching,
  };
};
