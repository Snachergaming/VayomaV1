// User types
export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  photoUrl?: string;
  createdAt: Date;
}

// Emergency contact types
export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
}

// Location types
export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  timestamp: Date;
  accuracy?: number;
}

// Danger zone types
export type ZoneStatus = 'safe' | 'warning' | 'danger';

export interface DangerZone {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius: number; // in meters
  status: ZoneStatus;
  riskScore: number; // 0-100
}

export interface SafetyAssessment {
  status: ZoneStatus;
  riskScore: number;
  message: string;
  factors: string[];
}

// Settings types
export interface AppSettings {
  alertsEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  autoShareLocation: boolean;
  theme: 'light' | 'dark';
}

// SOS types
export interface SOSAlert {
  id: string;
  timestamp: Date;
  location: Location;
  status: 'active' | 'resolved' | 'cancelled';
  contacts: EmergencyContact[];
}
