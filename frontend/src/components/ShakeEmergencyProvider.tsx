// Shake Emergency Provider for Vyoma Women Safety App
// Provides shake detection for quick emergency call (NO SMS, ONLY CALL)

import { useEffect, useCallback, useState, useRef, createContext, useContext, ReactNode } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useShakeDetection } from '@/hooks/useShakeDetection';
import {
  EmergencyContact,
  triggerShakeVibration,
  makeEmergencyCall,
} from '@/lib/emergency-sos';

interface ShakeEmergencyContextType {
  isShakeEnabled: boolean;
  isListening: boolean;
  toggleShakeDetection: () => void;
  primaryContact: EmergencyContact | null;
}

const ShakeEmergencyContext = createContext<ShakeEmergencyContextType>({
  isShakeEnabled: false,
  isListening: false,
  toggleShakeDetection: () => {},
  primaryContact: null,
});

export const useShakeEmergency = () => useContext(ShakeEmergencyContext);

interface ShakeEmergencyProviderProps {
  children: ReactNode;
}

export const ShakeEmergencyProvider = ({ children }: ShakeEmergencyProviderProps) => {
  const [primaryContact, setPrimaryContact] = useState<EmergencyContact | null>(null);
  const [isShakeEnabled, setIsShakeEnabled] = useState(true);
  
  // Use ref to always have latest contact in callback
  const primaryContactRef = useRef<EmergencyContact | null>(null);

  // Update ref when state changes
  useEffect(() => {
    primaryContactRef.current = primaryContact;
  }, [primaryContact]);

  // Fetch primary contact from Supabase
  const fetchPrimaryContact = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log('No user logged in for shake detection');
        return;
      }

      const { data, error } = await supabase
        .from('emergency_contacts')
        .select('*')
        .eq('user_id', user.id)
        .order('is_primary', { ascending: false })
        .limit(1);

      if (error) {
        console.error('Error fetching primary contact:', error);
        return;
      }

      if (data && data.length > 0) {
        const contact = data[0];
        const mappedContact: EmergencyContact = {
          id: contact.id,
          name: contact.name,
          phone: contact.phone,
          relationship: contact.relationship || '',
          isPrimary: contact.is_primary || false,
        };
        setPrimaryContact(mappedContact);
        primaryContactRef.current = mappedContact;
        console.log('📱 Shake: Primary contact loaded:', contact.name, contact.phone);
      } else {
        console.log('No emergency contacts found');
      }
    } catch (error) {
      console.error('Failed to fetch primary contact:', error);
    }
  }, []);

  // Handle shake detection - ONLY CALL, NO SMS
  const handleShakeDetected = useCallback(() => {
    console.log('🚨 SHAKE DETECTED! Initiating emergency call...');
    
    // Use ref to get latest contact
    const contact = primaryContactRef.current;

    if (!contact) {
      toast.error('No emergency contact saved. Please add a contact first.');
      console.log('No primary contact available for shake call');
      return;
    }

    console.log(`📞 Calling primary contact: ${contact.name} - ${contact.phone}`);

    // STEP 1: Trigger vibration feedback
    triggerShakeVibration();

    // STEP 2: Show notification
    toast.warning(`🚨 SHAKE DETECTED! Calling ${contact.name}...`, {
      duration: 3000,
      style: { background: '#f59e0b', color: 'white', fontWeight: 'bold' },
    });

    // STEP 3: Make DIRECT CALL to primary contact (NO SMS!)
    setTimeout(() => {
      console.log(`📞 Making call to: ${contact.phone}`);
      makeEmergencyCall(contact.phone);
    }, 500);

  }, []);

  // Initialize shake detection
  const { isListening, startListening, stopListening, error } = useShakeDetection(
    handleShakeDetected,
    {
      threshold: 20,        // Lower threshold for easier detection
      shakeCount: 3,        // Require 3 shakes
      shakeWindow: 2000,    // Within 2 seconds
      cooldown: 10000,      // 10 second cooldown
      enabled: isShakeEnabled,
    }
  );

  // Fetch primary contact on mount
  useEffect(() => {
    fetchPrimaryContact();
  }, [fetchPrimaryContact]);

  // Start shake detection when user is logged in
  useEffect(() => {
    const initShakeDetection = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user && isShakeEnabled) {
        await fetchPrimaryContact();
        if (!isListening) {
          console.log('🔔 Starting shake detection...');
          startListening();
        }
      }
    };

    initShakeDetection();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user && isShakeEnabled) {
        await fetchPrimaryContact();
        if (!isListening) {
          console.log('🔔 Auth change: Starting shake detection...');
          startListening();
        }
      } else if (!session?.user) {
        console.log('🔕 User logged out: Stopping shake detection');
        stopListening();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isShakeEnabled, fetchPrimaryContact, isListening, startListening, stopListening]);

  // Log errors
  useEffect(() => {
    if (error) {
      console.error('Shake detection error:', error);
    }
  }, [error]);

  // Toggle shake detection
  const toggleShakeDetection = useCallback(() => {
    if (isShakeEnabled) {
      stopListening();
      setIsShakeEnabled(false);
      toast.info('Shake detection disabled');
    } else {
      setIsShakeEnabled(true);
      startListening();
      toast.success('Shake detection enabled');
    }
  }, [isShakeEnabled, startListening, stopListening]);

  return (
    <ShakeEmergencyContext.Provider
      value={{
        isShakeEnabled,
        isListening,
        toggleShakeDetection,
        primaryContact,
      }}
    >
      {children}
    </ShakeEmergencyContext.Provider>
  );
};

export default ShakeEmergencyProvider;
