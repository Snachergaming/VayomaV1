import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import type { EmergencyContact } from '@/types';

interface DbContact {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  relationship: string;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

const mapDbToContact = (db: DbContact): EmergencyContact => ({
  id: db.id,
  name: db.name,
  phone: db.phone,
  relationship: db.relationship,
  isPrimary: db.is_primary,
});

export const useContacts = () => {
  const { user, isAuthenticated } = useAuth();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchContacts = useCallback(async () => {
    if (!user?.id) {
      setContacts([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('emergency_contacts')
        .select('*')
        .eq('user_id', user.id)
        .order('is_primary', { ascending: false })
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching contacts:', error);
        return;
      }

      setContacts((data || []).map(mapDbToContact));
    } catch (error) {
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchContacts();
    } else {
      setContacts([]);
      setLoading(false);
    }
  }, [isAuthenticated, fetchContacts]);

  const addContact = useCallback(async (contact: Omit<EmergencyContact, 'id'>): Promise<boolean> => {
    if (!user?.id) return false;

    try {
      // If setting as primary, unset other primaries first
      if (contact.isPrimary) {
        await supabase
          .from('emergency_contacts')
          .update({ is_primary: false })
          .eq('user_id', user.id);
      }

      const { error } = await supabase
        .from('emergency_contacts')
        .insert({
          user_id: user.id,
          name: contact.name,
          phone: contact.phone,
          relationship: contact.relationship,
          is_primary: contact.isPrimary,
        });

      if (error) {
        console.error('Error adding contact:', error);
        return false;
      }

      await fetchContacts();
      return true;
    } catch (error) {
      console.error('Error adding contact:', error);
      return false;
    }
  }, [user?.id, fetchContacts]);

  const updateContact = useCallback(async (id: string, updates: Partial<EmergencyContact>): Promise<boolean> => {
    if (!user?.id) return false;

    try {
      // If setting as primary, unset other primaries first
      if (updates.isPrimary) {
        await supabase
          .from('emergency_contacts')
          .update({ is_primary: false })
          .eq('user_id', user.id);
      }

      const dbUpdates: Partial<DbContact> = {};
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.phone !== undefined) dbUpdates.phone = updates.phone;
      if (updates.relationship !== undefined) dbUpdates.relationship = updates.relationship;
      if (updates.isPrimary !== undefined) dbUpdates.is_primary = updates.isPrimary;

      const { error } = await supabase
        .from('emergency_contacts')
        .update(dbUpdates)
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error updating contact:', error);
        return false;
      }

      await fetchContacts();
      return true;
    } catch (error) {
      console.error('Error updating contact:', error);
      return false;
    }
  }, [user?.id, fetchContacts]);

  const deleteContact = useCallback(async (id: string): Promise<boolean> => {
    if (!user?.id) return false;

    try {
      const { error } = await supabase
        .from('emergency_contacts')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error deleting contact:', error);
        return false;
      }

      setContacts((prev) => prev.filter((c) => c.id !== id));
      return true;
    } catch (error) {
      console.error('Error deleting contact:', error);
      return false;
    }
  }, [user?.id]);

  return {
    contacts,
    loading,
    addContact,
    updateContact,
    deleteContact,
    refetch: fetchContacts,
  };
};
