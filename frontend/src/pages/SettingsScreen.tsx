import { ArrowLeft, Bell, Volume2, Vibrate, MapPin, LogOut, Moon, Sun, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/hooks/useSettings';

const SettingsScreen = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { settings, loading, updateSettings } = useSettings();

  const handleUpdateSetting = async <K extends keyof typeof settings>(
    key: K,
    value: (typeof settings)[K]
  ) => {
    const success = await updateSettings(key, value);
    if (success) {
      toast.success('Settings updated');
    } else {
      toast.error('Failed to update settings');
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login', { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background safe-env-padding">
      {/* Header */}
      <div className="gradient-primary p-4 flex items-center gap-4">
        <Link to="/home">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-white font-display font-bold text-xl">Settings</h1>
          <p className="text-white/70 text-sm">Customize your experience</p>
        </div>
      </div>

      {/* Settings List */}
      <div className="p-4 space-y-4">
        {/* Alerts & Notifications */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              Alerts & Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="alerts" className="font-medium">
                  Safety Alerts
                </Label>
                <p className="text-sm text-muted-foreground">
                  Get notified when entering danger zones
                </p>
              </div>
              <Switch
                id="alerts"
                checked={settings.alertsEnabled}
                onCheckedChange={(checked) => handleUpdateSetting('alertsEnabled', checked)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="sound" className="font-medium flex items-center gap-2">
                  <Volume2 className="w-4 h-4" />
                  Sound
                </Label>
                <p className="text-sm text-muted-foreground">Play alarm during SOS</p>
              </div>
              <Switch
                id="sound"
                checked={settings.soundEnabled}
                onCheckedChange={(checked) => handleUpdateSetting('soundEnabled', checked)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="vibration" className="font-medium flex items-center gap-2">
                  <Vibrate className="w-4 h-4" />
                  Vibration
                </Label>
                <p className="text-sm text-muted-foreground">Vibrate during SOS</p>
              </div>
              <Switch
                id="vibration"
                checked={settings.vibrationEnabled}
                onCheckedChange={(checked) => handleUpdateSetting('vibrationEnabled', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Location */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              Location
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="location" className="font-medium">
                  Auto-Share Location
                </Label>
                <p className="text-sm text-muted-foreground">
                  Include location in SOS messages
                </p>
              </div>
              <Switch
                id="location"
                checked={settings.autoShareLocation}
                onCheckedChange={(checked) => handleUpdateSetting('autoShareLocation', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              {settings.theme === 'dark' ? (
                <Moon className="w-5 h-5 text-primary" />
              ) : (
                <Sun className="w-5 h-5 text-primary" />
              )}
              Appearance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="theme" className="font-medium">
                  Dark Mode
                </Label>
                <p className="text-sm text-muted-foreground">Use dark theme</p>
              </div>
              <Switch
                id="theme"
                checked={settings.theme === 'dark'}
                onCheckedChange={(checked) =>
                  handleUpdateSetting('theme', checked ? 'dark' : 'light')
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* About */}
        <Card>
          <CardContent className="p-4">
            <div className="text-center space-y-2">
              <h3 className="font-display font-semibold text-primary">Vyoma</h3>
              <p className="text-sm text-muted-foreground">Version 1.0.0</p>
              <p className="text-xs text-muted-foreground">
                "Because Every Girl Deserves Safety"
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Logout */}
        <Button
          variant="destructive"
          className="w-full h-12"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
};

export default SettingsScreen;
