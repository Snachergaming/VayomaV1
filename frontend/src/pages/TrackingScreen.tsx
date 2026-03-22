import { useState } from 'react';
import { ArrowLeft, RefreshCw, Navigation, MapPin, Share2, Copy, MessageSquare, Link as LinkIcon, Eye } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useLocation } from '@/hooks/useLocation';
import { useSafety } from '@/hooks/useSafety';
import { useAuth } from '@/hooks/useAuth';
import { useContacts } from '@/hooks/useContacts';
import LocationMap from '@/components/LocationMap';
import SafetyIndicator from '@/components/SafetyIndicator';
import { generateTrackingLink, generateTrackingMessage, shareLocation, shareViaSMS } from '@/lib/live-tracking';
import { toast } from 'sonner';

const TrackingScreen = () => {
  const { location, loading, error, refresh, watchPosition, stopWatching } = useLocation();
  const { assessment, checkSafety } = useSafety();
  const { user } = useAuth();
  const { contacts } = useContacts();
  const navigate = useNavigate();
  const [isWatching, setIsWatching] = useState(false);
  const [trackingLink, setTrackingLink] = useState('');

  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

  const handleRefresh = async () => {
    await refresh();
    if (location) {
      checkSafety(location);
    }
  };

  const toggleWatching = () => {
    if (isWatching) {
      stopWatching();
      setIsWatching(false);
      toast.info('Live tracking stopped');
    } else {
      watchPosition();
      setIsWatching(true);
      toast.success('Live tracking started');
    }
  };

  const handleShare = async () => {
    if (!location) {
      toast.error('Location not available');
      return;
    }

    const success = await shareLocation(location, userName);
    if (success) {
      toast.success('Location shared successfully!');
    }
  };

  const handleCopyLink = async () => {
    if (!location) {
      toast.error('Location not available');
      return;
    }

    const link = generateTrackingLink(location, userName);
    try {
      await navigator.clipboard.writeText(link);
      toast.success('Tracking link copied to clipboard!');
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const handleShareToContacts = () => {
    if (!location) {
      toast.error('Location not available');
      return;
    }

    if (contacts.length === 0) {
      toast.error('No emergency contacts saved. Add contacts first.');
      return;
    }

    const message = generateTrackingMessage(location, userName);
    shareViaSMS(contacts, message);
    toast.success('Opening SMS to share location');
  };

  const handleOpenTrackingLink = () => {
    if (!trackingLink.trim()) {
      toast.error('Please enter a tracking link');
      return;
    }

    try {
      const url = new URL(trackingLink.trim());
      // Extract the path from the URL and navigate
      if (url.pathname.includes('/track')) {
        navigate(url.pathname + url.search);
      } else {
        toast.error('Invalid tracking link format');
      }
    } catch {
      // Try treating it as a relative path
      if (trackingLink.includes('/track')) {
        const pathStart = trackingLink.indexOf('/track');
        navigate(trackingLink.substring(pathStart));
      } else {
        toast.error('Invalid tracking link');
      }
    }
  };

  return (
    <div className="min-h-screen bg-background safe-env-padding">
      {/* Header */}
      <div className="gradient-primary p-4 flex items-center gap-4">
        <Link to="/home">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-white font-display font-bold text-xl">Live Tracking</h1>
          <p className="text-white/70 text-sm">
            {isWatching ? '🔴 Live tracking active' : 'Your real-time location'}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/20"
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {/* Map */}
      <div className="h-[35vh]">
        <LocationMap location={location} assessment={assessment} />
      </div>

      {/* Location Info */}
      <div className="p-4 space-y-4">
        <SafetyIndicator assessment={assessment} />

        {/* Enter Tracking Link Section - Always visible */}
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary" />
              Track Someone
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Paste a tracking link to view someone's live location.
            </p>
            <div className="flex gap-2">
              <Input
                placeholder="Paste tracking link here..."
                value={trackingLink}
                onChange={(e) => setTrackingLink(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleOpenTrackingLink} className="px-4">
                <LinkIcon className="w-4 h-4 mr-2" />
                Open
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Share Options - Only visible when tracking is active */}
        {isWatching && location && (
          <Card className="border-secondary/20 bg-secondary/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-display flex items-center gap-2">
                <Share2 className="w-5 h-5 text-secondary" />
                Share Your Location
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Share your live tracking link with family or friends.
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-col h-auto py-3"
                  onClick={handleShare}
                >
                  <Share2 className="w-5 h-5 mb-1" />
                  <span className="text-xs">Share</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-col h-auto py-3"
                  onClick={handleCopyLink}
                >
                  <Copy className="w-5 h-5 mb-1" />
                  <span className="text-xs">Copy Link</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-col h-auto py-3"
                  onClick={handleShareToContacts}
                >
                  <MessageSquare className="w-5 h-5 mb-1" />
                  <span className="text-xs">SMS</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              Location Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {error ? (
              <div className="text-destructive text-sm">{error}</div>
            ) : loading ? (
              <div className="text-muted-foreground text-sm">Detecting location...</div>
            ) : location ? (
              <>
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
                {location.accuracy && (
                  <div>
                    <p className="text-xs text-muted-foreground">Accuracy</p>
                    <p className="text-sm">{Math.round(location.accuracy)} meters</p>
                  </div>
                )}
              </>
            ) : (
              <div className="text-muted-foreground text-sm">Location unavailable</div>
            )}
          </CardContent>
        </Card>

        <Button
          onClick={toggleWatching}
          variant={isWatching ? 'destructive' : 'default'}
          className="w-full h-12"
        >
          <Navigation className="w-5 h-5 mr-2" />
          {isWatching ? 'Stop Live Tracking' : 'Start Live Tracking'}
        </Button>
      </div>
    </div>
  );
};

export default TrackingScreen;
