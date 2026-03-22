import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Location, SafetyAssessment } from '@/types';
import { getStatusColor } from '@/lib/ai-safety';

interface LocationMapProps {
  location: Location | null;
  assessment?: SafetyAssessment | null;
  showZones?: boolean;
}

const LocationMap = ({ location, assessment, showZones }: LocationMapProps) => {
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const defaultLat = location?.latitude || 28.6139;
    const defaultLng = location?.longitude || 77.209;

    mapRef.current = L.map(containerRef.current).setView([defaultLat, defaultLng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    }).addTo(mapRef.current);

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !location) return;

    const { latitude, longitude } = location;
    mapRef.current.setView([latitude, longitude], 15);

    if (markerRef.current) {
      markerRef.current.setLatLng([latitude, longitude]);
    } else {
      const icon = L.divIcon({
        className: 'custom-marker',
        html: `<div style="width:20px;height:20px;background:hsl(340,86%,66%);border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
      markerRef.current = L.marker([latitude, longitude], { icon }).addTo(mapRef.current);
    }

    if (showZones && assessment) {
      const color = getStatusColor(assessment.status);
      if (circleRef.current) {
        circleRef.current.setLatLng([latitude, longitude]);
        circleRef.current.setStyle({ color, fillColor: color });
      } else {
        circleRef.current = L.circle([latitude, longitude], {
          radius: 200,
          color,
          fillColor: color,
          fillOpacity: 0.2,
          weight: 2,
        }).addTo(mapRef.current);
      }
    }
  }, [location, assessment, showZones]);

  return (
    <div ref={containerRef} className="w-full h-full bg-muted" />
  );
};

export default LocationMap;
