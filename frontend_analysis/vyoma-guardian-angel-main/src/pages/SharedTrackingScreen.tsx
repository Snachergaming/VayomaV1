import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Shield, MapPin, Navigation, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import LocationMap from '@/components/LocationMap';
import type { Location } from '@/types';

const SharedTrackingScreen = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [location, setLocation] = useState<Location | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleBack = () => {
    // Prefer true back navigation; fallback to the tracking screen.
    if (window.history.length > 1) navigate(-1);
    else navigate('/tracking');
  };

  useEffect(() => {
    // Parse location from URL parameters
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const name = searchParams.get('name');
    const address = searchParams.get('address');
    const timestamp = searchParams.get('ts');

    if (lat && lng) {
      setLocation({
        latitude: parseFloat(lat),
        longitude: parseFloat(lng),
        address: address || 'Location shared via Vyoma',
        timestamp: timestamp ? new Date(parseInt(timestamp)) : new Date(),
      });
      setUserName(name || 'User');
      setLoading(false);
    } else {
      setError('Invalid tracking link. Location data not found.');
      setLoading(false);
    }
  }, [searchParams]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center animate-pulse">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <p className="text-muted-foreground">Loading location...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background safe-env-padding">
        <div className="gradient-primary p-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20"
            onClick={handleBack}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-white font-display font-bold text-xl">Live Tracking</h1>
            <p className="text-white/70 text-sm">Invalid link</p>
          </div>
        </div>

        <div className="p-4 flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6 text-center">
              <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <h2 className="text-xl font-display font-semibold mb-2">Invalid Link</h2>
              <p className="text-muted-foreground">{error}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background safe-env-padding">
      {/* Header */}
      <div className="gradient-primary p-4 flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/20"
          onClick={handleBack}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <h1 className="text-white font-display font-bold text-xl">Live Tracking</h1>
          <p className="text-white/70 text-sm">{userName}'s location via Vyoma</p>
        </div>
        <div className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full">
          <Navigation className="w-4 h-4 text-white" />
          <span className="text-white text-sm">Live</span>
        </div>
      </div>

      {/* Map */}
      <div className="h-[60vh]">
        <LocationMap location={location} assessment={null} />
      </div>

      {/* Location Info */}
      <div className="p-4 space-y-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              Location Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {location && (
              <>
                <div>
                  <p className="text-xs text-muted-foreground">Shared by</p>
                  <p className="text-sm font-medium">{userName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Address</p>
                  <p className="text-sm font-medium">{location.address}</p>
                </div>
                <div className="flex gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Latitude</p>
                    <p className="text-sm font-mono">{location.latitude.toFixed(6)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Longitude</p>
                    <p className="text-sm font-mono">{location.longitude.toFixed(6)}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Last Updated</p>
                  <p className="text-sm">{location.timestamp.toLocaleString()}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-primary" />
              <div>
                <p className="font-medium text-sm">Powered by Vyoma</p>
                <p className="text-xs text-muted-foreground">
                  Women's Safety App - Stay Safe, Stay Connected
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SharedTrackingScreen;
