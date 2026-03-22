import { useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Shield,
  MapPin,
  Users,
  User,
  Settings,
  Navigation,
  AlertTriangle,
  Phone,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from '@/hooks/useLocation';
import { useSafety } from '@/hooks/useSafety';
import { useDangerAlert } from '@/hooks/useDangerAlert';
import SOSButton from '@/components/SOSButton';
import SafetyIndicator from '@/components/SafetyIndicator';
import ProfileAvatar from '@/components/ProfileAvatar';

const HomeScreen = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { location, loading: locationLoading } = useLocation();
  const { assessment, checkSafety } = useSafety();
  const hasCheckedSafety = useRef(false);

  // Trigger sound/vibration alerts for danger zones
  useDangerAlert({ assessment });

  // Only redirect after auth has finished loading
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Check safety only once when location is first available
  useEffect(() => {
    if (location && !hasCheckedSafety.current) {
      hasCheckedSafety.current = true;
      checkSafety(location);
    }
  }, [location, checkSafety]);

  // Show loading only briefly while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center animate-pulse">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // If not authenticated after loading, don't render (will redirect)
  if (!isAuthenticated) {
    return null;
  }

  const menuItems = [
    {
      icon: Navigation,
      title: 'Live Tracking',
      description: 'Track your location',
      path: '/tracking',
      color: 'bg-primary/10 text-primary',
    },
    {
      icon: AlertTriangle,
      title: 'Safe Zones',
      description: 'AI danger detection',
      path: '/zones',
      color: 'bg-warning/10 text-warning',
    },
    {
      icon: Users,
      title: 'Contacts',
      description: 'Emergency contacts',
      path: '/contacts',
      color: 'bg-secondary text-secondary-foreground',
    },
    {
      icon: User,
      title: 'Profile',
      description: 'Your profile',
      path: '/profile',
      color: 'bg-accent text-accent-foreground',
    },
    {
      icon: Settings,
      title: 'Settings',
      description: 'App settings',
      path: '/settings',
      color: 'bg-muted text-muted-foreground',
    },
    {
      icon: Phone,
      title: 'Helplines',
      description: 'Emergency numbers',
      path: '/helplines',
      color: 'bg-destructive/10 text-destructive',
    },
  ];

  return (
    <div className="min-h-screen bg-background safe-env-padding">
      {/* Header */}
      <div className="gradient-primary p-6 pb-20 rounded-b-3xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-white font-display font-bold text-xl">
                Hello, {user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'User'}!
              </h1>
              <p className="text-white/80 text-sm">Stay safe today</p>
            </div>
          </div>
          <ProfileAvatar size="md" />
        </div>

        {/* Location Status */}
        <Card className="bg-white/10 border-0 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white/70 text-xs mb-1">Current Location</p>
                <p className="text-white text-sm font-medium truncate">
                  {locationLoading
                    ? 'Detecting location...'
                    : location?.address || 'Location unavailable'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Safety Indicator & SOS */}
      <div className="px-4 -mt-12 space-y-4">
        <SafetyIndicator assessment={assessment} />
        
        <div className="flex justify-center py-6">
          <SOSButton location={location} userName={user?.user_metadata?.full_name || user?.email?.split('@')[0]} />
        </div>
      </div>

      {/* Menu Grid */}
      <div className="px-4 pb-8">
        <h2 className="font-display font-semibold text-lg mb-4 text-foreground">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {menuItems.map((item) => (
            <Link key={item.path} to={item.path}>
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow h-full">
                <CardContent className="p-4">
                  <div className={`w-12 h-12 rounded-xl ${item.color} flex items-center justify-center mb-3`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;
