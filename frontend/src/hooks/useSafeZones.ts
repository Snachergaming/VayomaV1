import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface SafeZone {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
}

interface DbSafeZone {
  id: string;
  user_id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
  created_at: string;
  updated_at: string;
}

const mapDbToZone = (db: DbSafeZone): SafeZone => ({
  id: db.id,
  name: db.name,
  latitude: db.latitude,
  longitude: db.longitude,
  radius: db.radius,
});

export const useSafeZones = () => {
  const { user, isAuthenticated } = useAuth();
  const [zones, setZones] = useState<SafeZone[]>([]);
  const [loading, setLoading] = useState(true);
  const isMountedRef = useRef(true);
  const hasFetchedRef = useRef(false);

  const fetchZones = useCallback(async () => {
    if (!user?.id) {
      setZones([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('safe_zones')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (!isMountedRef.current) return;

      if (error) {
        console.error('Error fetching zones:', error);
        setLoading(false);
        return;
      }

      setZones((data || []).map(mapDbToZone));
    } catch (error) {
      console.error('Error fetching zones:', error);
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
      fetchZones();
    } else if (!isAuthenticated) {
      setZones([]);
      setLoading(false);
      hasFetchedRef.current = false;
    }

    return () => {
      isMountedRef.current = false;
    };
  }, [isAuthenticated, user?.id]);

  const addZone = useCallback(async (zone: Omit<SafeZone, 'id'>): Promise<boolean> => {
    if (!user?.id) return false;

    try {
      const { error } = await supabase
        .from('safe_zones')
        .insert({
          user_id: user.id,
          name: zone.name,
          latitude: zone.latitude,
          longitude: zone.longitude,
          radius: zone.radius,
        });

      if (error) {
        console.error('Error adding zone:', error);
        return false;
      }

      await fetchZones();
      return true;
    } catch (error) {
      console.error('Error adding zone:', error);
      return false;
    }
  }, [user?.id, fetchZones]);

  const updateZone = useCallback(async (id: string, updates: Partial<SafeZone>): Promise<boolean> => {
    if (!user?.id) return false;

    try {
      const { error } = await supabase
        .from('safe_zones')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error updating zone:', error);
        return false;
      }

      await fetchZones();
      return true;
    } catch (error) {
      console.error('Error updating zone:', error);
      return false;
    }
  }, [user?.id, fetchZones]);

  const deleteZone = useCallback(async (id: string): Promise<boolean> => {
    if (!user?.id) return false;

    try {
      const { error } = await supabase
        .from('safe_zones')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error deleting zone:', error);
        return false;
      }

      if (isMountedRef.current) {
        setZones((prev) => prev.filter((z) => z.id !== id));
      }
      return true;
    } catch (error) {
      console.error('Error deleting zone:', error);
      return false;
    }
  }, [user?.id]);

  const refetch = useCallback(() => {
    hasFetchedRef.current = false;
    return fetchZones();
  }, [fetchZones]);

  return {
    zones,
    loading,
    addZone,
    updateZone,
    deleteZone,
    refetch,
  };
};
