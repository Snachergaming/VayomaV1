import { useState, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import type { Location, EmergencyContact } from '@/types';
import { triggerVibration } from '@/lib/sos';
import { generateSOSWithTrackingMessage, shareViaWhatsAppMultiple } from '@/lib/live-tracking';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface SOSButtonProps {
  location: Location | null;
  userName?: string;
}

const SOSButton = ({ location, userName = 'User' }: SOSButtonProps) => {
  const [isActive, setIsActive] = useState(false);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);

  // Fetch contacts from database
  useEffect(() => {
    const fetchContacts = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('emergency_contacts')
        .select('*')
        .eq('user_id', user.id);

      if (!error && data) {
        setContacts(data.map(c => ({
          id: c.id,
          name: c.name,
          phone: c.phone,
          relationship: c.relationship,
          isPrimary: c.is_primary,
        })));
      }
    };

    fetchContacts();
  }, []);


  const handleSOS = () => {
    if (!location) {
      toast.error('Location not available. Please enable GPS.');
      return;
    }

    setIsActive(true);
    toast.warning('SOS Activated! Sending alerts...');
    
    try {
      // Trigger vibration for haptic feedback
      void triggerVibration();
      
      if (contacts.length > 0) {
        // Generate SOS message with live tracking link
        const message = generateSOSWithTrackingMessage(location, userName);
        
        // Send WhatsApp messages to all contacts
        const result = shareViaWhatsAppMultiple(contacts, message);
        toast.success('Opening WhatsApp to send emergency alerts to all contacts!');

        // If WhatsApp was blocked, at least copy the message so the user can paste it manually.
        if (!result.openedFirst) {
          if (navigator.clipboard?.writeText) {
            void navigator.clipboard
              .writeText(message)
              .then(() => toast.info('WhatsApp was blocked. Message copied to clipboard.'))
              .catch(() => toast.info('WhatsApp was blocked. Please copy the SOS message manually.'));
          } else {
            toast.info('WhatsApp was blocked. Please copy the SOS message manually.');
          }
        }
      } else {
        // If no contacts, show error
        toast.error('No emergency contacts saved. Please add contacts first.');
      }
    } catch (error) {
      console.error('SOS error:', error);
      toast.error('Failed to send SOS. Please try again.');
    }
    
    setTimeout(() => setIsActive(false), 5000);
  };

  return (
    <button
      onClick={handleSOS}
      className={`w-32 h-32 rounded-full gradient-sos text-white font-display font-bold text-xl shadow-2xl flex flex-col items-center justify-center transition-transform active:scale-95 ${
        isActive ? 'sos-pulse' : ''
      }`}
    >
      <AlertTriangle className="w-10 h-10 mb-1" />
      SOS
    </button>
  );
};

export default SOSButton;
