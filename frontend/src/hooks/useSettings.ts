import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import type { AppSettings } from '@/types';

interface DbSettings {
  id: string;
  user_id: string;
  alerts_enabled: boolean;
  sound_enabled: boolean;
  vibration_enabled: boolean;
  auto_share_location: boolean;
  theme: string;
  created_at: string;
  updated_at: string;
}

const defaultSettings: AppSettings = {
  alertsEnabled: true,
  soundEnabled: true,
  vibrationEnabled: true,
  autoShareLocation: true,
  theme: 'light',
};

const mapDbToSettings = (db: DbSettings): AppSettings => ({
  alertsEnabled: db.alerts_enabled,
  soundEnabled: db.sound_enabled,
  vibrationEnabled: db.vibration_enabled,
  autoShareLocation: db.auto_share_location,
  theme: db.theme as 'light' | 'dark',
});

export const useSettings = () => {
  const { user, isAuthenticated } = useAuth();
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const isMountedRef = useRef(true);
  const hasFetchedRef = useRef(false);

  const fetchSettings = useCallback(async () => {
    if (!user?.id) {
      setSettings(defaultSettings);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (!isMountedRef.current) return;

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching settings:', error);
        setLoading(false);
        return;
      }

      if (data) {
        const mapped = mapDbToSettings(data);
        setSettings(mapped);
        // Apply theme
        document.documentElement.classList.toggle('dark', mapped.theme === 'dark');
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [user?.id]);

  useEffect(() => {
    isMountedRef.current = true;
    
    if (isAuthenticated && user?.id && !hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchSettings();
    } else if (!isAuthenticated) {
      setSettings(defaultSettings);
      setLoading(false);
      hasFetchedRef.current = false;
    }

    return () => {
      isMountedRef.current = false;
    };
  }, [isAuthenticated, user?.id]);

  const updateSettings = useCallback(async <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ): Promise<boolean> => {
    if (!user?.id) return false;

    const dbKeyMap: Record<keyof AppSettings, string> = {
      alertsEnabled: 'alerts_enabled',
      soundEnabled: 'sound_enabled',
      vibrationEnabled: 'vibration_enabled',
      autoShareLocation: 'auto_share_location',
      theme: 'theme',
    };

    try {
      const { error } = await supabase
        .from('user_settings')
        .update({ [dbKeyMap[key]]: value })
        .eq('user_id', user.id);

      if (error) {
        console.error('Error updating settings:', error);
        return false;
      }

      if (isMountedRef.current) {
        setSettings((prev) => ({ ...prev, [key]: value }));
      }
      
      // Apply theme change immediately
      if (key === 'theme') {
        document.documentElement.classList.toggle('dark', value === 'dark');
      }
      
      return true;
    } catch (error) {
      console.error('Error updating settings:', error);
      return false;
    }
  }, [user?.id]);

  const refetch = useCallback(() => {
    hasFetchedRef.current = false;
    return fetchSettings();
  }, [fetchSettings]);

  return {
    settings,
    loading,
    updateSettings,
    refetch,
  };
};
