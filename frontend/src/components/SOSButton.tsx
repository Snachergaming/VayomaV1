// SOS Button Component for Vyoma Women Safety App
// Full emergency alert system with SMS and Call

import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import {
  EmergencyContact,
  LocationData,
  normalizePhone,
  getCurrentLocation,
  generateEmergencyMessage,
  triggerEmergencyVibration,
  playAlarmSound,
  sendSMSToMultiple,
  makeEmergencyCall,
  canTriggerSOS,
  getRemainingCooldown,
} from '@/lib/emergency-sos';

interface SOSButtonProps {
  location?: LocationData | null;
  userName?: string;
}

const SOSButton = ({ location: propLocation, userName = 'User' }: SOSButtonProps) => {
  const [isActive, setIsActive] = useState(false);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [primaryContact, setPrimaryContact] = useState<EmergencyContact | null>(null);
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(propLocation || null);

  // Fetch emergency contacts from Supabase
  const fetchContacts = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.warn('No user logged in');
        return;
      }

      const { data, error } = await supabase
        .from('emergency_contacts')
        .select('*')
        .eq('user_id', user.id)
        .order('is_primary', { ascending: false });

      if (error) {
        console.error('Failed to fetch contacts:', error);
        return;
      }

      if (data && data.length > 0) {
        const mappedContacts: EmergencyContact[] = data.map(c => ({
          id: c.id,
          name: c.name,
          phone: c.phone,
          relationship: c.relationship || '',
          isPrimary: c.is_primary || false,
        }));

        setContacts(mappedContacts);

        // Find primary contact (first marked as primary, or first in list)
        const primary = mappedContacts.find(c => c.isPrimary) || mappedContacts[0];
        setPrimaryContact(primary);
        
        console.log(`📋 Loaded ${mappedContacts.length} contacts, primary: ${primary?.name}`);
      }
    } catch (error) {
      console.error('Error fetching contacts:', error);
    }
  }, []);

  // Fetch contacts on mount
  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  // Update location from props
  useEffect(() => {
    if (propLocation) {
      setCurrentLocation(propLocation);
    }
  }, [propLocation]);

  // Handle SOS button press
  const handleSOS = async () => {
    // Check cooldown
    if (!canTriggerSOS()) {
      const remaining = getRemainingCooldown();
      toast.warning(`Please wait ${remaining} seconds before triggering SOS again.`);
      return;
    }

    // Validate contacts
    if (contacts.length === 0) {
      toast.error('No emergency contacts saved. Please add contacts first.');
      return;
    }

    if (!primaryContact) {
      toast.error('No primary contact set. Please set a primary contact.');
      return;
    }

    setIsActive(true);

    // Show SOS activated toast
    toast.error('🚨 SOS ACTIVATED!', {
      duration: 5000,
      style: { background: '#dc2626', color: 'white', fontWeight: 'bold' },
    });

    try {
      // STEP 1: Trigger strong vibration
      console.log('📳 Triggering vibration...');
      await triggerEmergencyVibration();

      // STEP 2: Play alarm sound
      console.log('🔊 Playing alarm...');
      playAlarmSound();

      // STEP 3: Get current location if not available
      let location = currentLocation;
      if (!location) {
        console.log('📍 Getting location...');
        toast.info('Getting your location...');
        location = await getCurrentLocation();
        if (location) {
          setCurrentLocation(location);
        }
      }

      // STEP 4: Generate emergency message
      const emergencyMessage = generateEmergencyMessage(userName, location);
      console.log('📝 Emergency message generated');

      // STEP 5: Get all phone numbers (normalized)
      const phoneNumbers = contacts
        .map(c => normalizePhone(c.phone))
        .filter(phone => phone.length >= 10);

      if (phoneNumbers.length === 0) {
        throw new Error('No valid phone numbers found');
      }

      // STEP 6: Send SMS to ALL contacts
      console.log(`📱 Sending SMS to ${phoneNumbers.length} contacts...`);
      toast.info(`Sending SMS to ${contacts.length} contacts...`);

      // Small delay to show toast
      await new Promise(resolve => setTimeout(resolve, 500));

      // Open SMS app with all contacts and message
      sendSMSToMultiple(phoneNumbers, emergencyMessage);

      // STEP 7: After SMS, call primary contact
      // Using setTimeout to allow SMS to be handled first
      const callDelay = 3000; // 3 seconds
      
      toast.success(`SMS sent! Calling ${primaryContact.name} in 3 seconds...`, {
        duration: 3000,
      });

      setTimeout(() => {
        console.log(`📞 Calling primary contact: ${primaryContact.name}`);
        toast.info(`📞 Calling ${primaryContact.name}...`, {
          duration: 2000,
          style: { background: '#16a34a', color: 'white' },
        });
        makeEmergencyCall(primaryContact.phone);
      }, callDelay);

    } catch (error) {
      console.error('SOS Error:', error);
      toast.error('SOS Error! Calling emergency contact...', {
        style: { background: '#dc2626', color: 'white' },
      });

      // Emergency fallback - call primary contact immediately
      if (primaryContact) {
        makeEmergencyCall(primaryContact.phone);
      }
    }

    // Reset button state after all actions
    setTimeout(() => {
      setIsActive(false);
    }, 8000);
  };

  return (
    <button
      onClick={handleSOS}
      disabled={isActive}
      data-testid="sos-button"
      aria-label="Emergency SOS Button"
      className={`
        relative w-32 h-32 rounded-full 
        bg-gradient-to-br from-red-500 to-red-700
        text-white font-bold text-xl 
        shadow-2xl shadow-red-500/50
        flex flex-col items-center justify-center 
        transition-all duration-200
        active:scale-95 
        disabled:opacity-75
        ${isActive ? 'animate-pulse' : 'hover:scale-105 hover:shadow-red-500/70'}
      `}
      style={{
        boxShadow: isActive 
          ? '0 0 40px rgba(239, 68, 68, 0.8), 0 0 80px rgba(239, 68, 68, 0.4)' 
          : '0 10px 40px rgba(239, 68, 68, 0.5)',
      }}
    >
      {/* Pulse rings when active */}
      {isActive && (
        <>
          <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-30" />
          <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-20" style={{ animationDelay: '0.5s' }} />
        </>
      )}
      
      {/* Button content */}
      <AlertTriangle className="w-10 h-10 mb-1" />
      <span className="text-lg font-bold tracking-wider">
        {isActive ? 'SENDING...' : 'SOS'}
      </span>
    </button>
  );
};

export default SOSButton;
