import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.vyoma.safety',
  appName: 'Vyoma - Women Safety',
  webDir: 'dist',
  plugins: {
    Geolocation: {
      // Requires location permissions
    },
    Haptics: {},
    // SMS plugin configuration
    Sms: {
      // Android automatically requests SEND_SMS permission
    }
  },
  android: {
    // Android specific settings
    allowMixedContent: true,
  }
};

export default config;
