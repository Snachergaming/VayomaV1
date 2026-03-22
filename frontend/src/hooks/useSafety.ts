import { useState, useEffect, useCallback } from 'react';
import type { Location, SafetyAssessment } from '@/types';
import { assessSafety, shouldTriggerAlert } from '@/lib/ai-safety';
import { getSettings } from '@/lib/storage';

interface UseSafetyReturn {
  assessment: SafetyAssessment | null;
  loading: boolean;
  checkSafety: (location: Location) => void;
  shouldAlert: boolean;
}

export const useSafety = (): UseSafetyReturn => {
  const [assessment, setAssessment] = useState<SafetyAssessment | null>(null);
  const [loading, setLoading] = useState(false);
  const [shouldAlert, setShouldAlert] = useState(false);

  const checkSafety = useCallback((location: Location) => {
    setLoading(true);
    
    // Simulate AI processing time
    setTimeout(() => {
      const result = assessSafety(location);
      setAssessment(result);
      
      const settings = getSettings();
      if (settings.alertsEnabled && shouldTriggerAlert(result)) {
        setShouldAlert(true);
      } else {
        setShouldAlert(false);
      }
      
      setLoading(false);
    }, 500);
  }, []);

  return {
    assessment,
    loading,
    checkSafety,
    shouldAlert,
  };
};
