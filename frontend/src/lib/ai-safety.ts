import type { Location, SafetyAssessment, ZoneStatus } from '@/types';

/**
 * AI-based danger zone detection using crime rate simulation
 * In production, this would use real crime data APIs
 */

// Risk factors weights - increased crime rate weight
const RISK_WEIGHTS = {
  crimeRate: 0.40,      // Primary factor - crime rate
  time: 0.25,           // Time-based risk
  isolation: 0.20,      // Population density
  lightingConditions: 0.15,
};

// Simulated crime rate zones (In production, use real crime data API)
// Format: { lat_min, lat_max, lng_min, lng_max, crimeRate (0-100) }
const CRIME_ZONES = [
  // High crime areas (simulated)
  { latMin: 18.9, latMax: 19.1, lngMin: 72.8, lngMax: 73.0, rate: 85 },
  { latMin: 28.6, latMax: 28.7, lngMin: 77.1, lngMax: 77.3, rate: 75 },
  { latMin: 12.9, latMax: 13.0, lngMin: 77.5, lngMax: 77.7, rate: 70 },
  // Medium crime areas
  { latMin: 22.5, latMax: 22.6, lngMin: 88.3, lngMax: 88.4, rate: 55 },
  { latMin: 17.3, latMax: 17.5, lngMin: 78.4, lngMax: 78.5, rate: 50 },
];

// Get crime rate for location
const getCrimeRate = (lat: number, lng: number): number => {
  // Check if location falls within known crime zones
  for (const zone of CRIME_ZONES) {
    if (lat >= zone.latMin && lat <= zone.latMax && 
        lng >= zone.lngMin && lng <= zone.lngMax) {
      return zone.rate;
    }
  }
  
  // Generate pseudo-random crime rate based on coordinates
  // This simulates varying crime rates across different areas
  const hash = Math.abs(Math.sin(lat * 1234.567 + lng * 789.123) * 10000) % 100;
  
  // Most areas should be relatively safe
  if (hash < 60) return hash * 0.5; // Low crime (0-30)
  if (hash < 80) return 30 + (hash - 60) * 1.5; // Medium crime (30-60)
  return 60 + (hash - 80) * 2; // High crime (60-100)
};

// Time-based risk calculation
const getTimeRisk = (hour: number): number => {
  // Higher risk during late night (10 PM - 5 AM)
  if (hour >= 22 || hour < 5) return 80;
  // Moderate risk during evening (7 PM - 10 PM)
  if (hour >= 19 && hour < 22) return 50;
  // Lower risk during day
  if (hour >= 6 && hour < 19) return 20;
  return 30;
};

// Simulated isolation risk based on location
const getIsolationRisk = (lat: number, lng: number): number => {
  // Simulate population density variation
  const latFactor = Math.sin(lat * 50) * 50 + 50;
  const lngFactor = Math.cos(lng * 50) * 50 + 50;
  return Math.min(100, Math.max(0, (latFactor + lngFactor) / 2));
};

// Lighting conditions based on time
const getLightingRisk = (hour: number): number => {
  if (hour >= 6 && hour < 18) return 10; // Daytime - well lit
  if (hour >= 18 && hour < 20) return 40; // Evening - dimming
  return 70; // Night - poor lighting
};

// Get status from risk score
const getStatusFromScore = (score: number): ZoneStatus => {
  if (score < 35) return 'safe';
  if (score < 65) return 'warning';
  return 'danger';
};

// Get message based on status
const getMessageForStatus = (status: ZoneStatus, factors: string[]): string => {
  switch (status) {
    case 'safe':
      return 'You are in a safe zone. Stay aware of your surroundings.';
    case 'warning':
      return `Caution advised. Risk factors: ${factors.slice(0, 2).join(', ')}.`;
    case 'danger':
      return `⚠️ High risk area detected! ${factors[0]}. Consider moving to a safer location immediately.`;
    default:
      return 'Unable to assess safety level.';
  }
};

/**
 * Assess the safety of a given location based on crime rate and other factors
 */
export const assessSafety = (location: Location): SafetyAssessment => {
  const now = new Date();
  const hour = now.getHours();
  
  // Calculate individual risk scores
  const crimeRate = getCrimeRate(location.latitude, location.longitude);
  const timeRisk = getTimeRisk(hour);
  const isolationRisk = getIsolationRisk(location.latitude, location.longitude);
  const lightingRisk = getLightingRisk(hour);
  
  // Calculate weighted risk score
  const riskScore = Math.round(
    crimeRate * RISK_WEIGHTS.crimeRate +
    timeRisk * RISK_WEIGHTS.time +
    isolationRisk * RISK_WEIGHTS.isolation +
    lightingRisk * RISK_WEIGHTS.lightingConditions
  );
  
  // Collect risk factors in order of severity
  const factors: string[] = [];
  if (crimeRate > 60) factors.push('High crime rate area');
  if (crimeRate > 40 && crimeRate <= 60) factors.push('Moderate crime rate');
  if (timeRisk > 50) factors.push('Late night hours');
  if (isolationRisk > 60) factors.push('Isolated area');
  if (lightingRisk > 50) factors.push('Poor lighting conditions');
  
  // Default factor if none detected
  if (factors.length === 0) factors.push('Normal conditions');
  
  const status = getStatusFromScore(riskScore);
  const message = getMessageForStatus(status, factors);
  
  return {
    status,
    riskScore,
    message,
    factors,
  };
};

/**
 * Check if user should be alerted based on safety assessment
 */
export const shouldTriggerAlert = (assessment: SafetyAssessment): boolean => {
  return assessment.status === 'danger' || assessment.riskScore >= 70;
};

/**
 * Get color for zone status
 */
export const getStatusColor = (status: ZoneStatus): string => {
  switch (status) {
    case 'safe':
      return 'hsl(142, 76%, 36%)'; // Green
    case 'warning':
      return 'hsl(45, 93%, 47%)'; // Yellow
    case 'danger':
      return 'hsl(0, 79%, 55%)'; // Red
    default:
      return 'hsl(0, 0%, 50%)';
  }
};
