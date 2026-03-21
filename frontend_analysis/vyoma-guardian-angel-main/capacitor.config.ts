import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.215fbeb4382f473398ec0936026f1b84',
  appName: 'Vyoma - Women Safety',
  webDir: 'dist',
  server: {
    url: 'https://215fbeb4-382f-4733-98ec-0936026f1b84.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  plugins: {
    Geolocation: {
      // iOS requires these keys in Info.plist
    },
    Haptics: {}
  }
};

export default config;
