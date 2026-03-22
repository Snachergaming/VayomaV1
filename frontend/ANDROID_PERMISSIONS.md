# Android Permissions Setup for Vyoma SOS Feature

## Required Permissions

Add these permissions to your `android/app/src/main/AndroidManifest.xml`:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    
    <!-- SMS Permission - Required for automatic SMS sending -->
    <uses-permission android:name="android.permission.SEND_SMS" />
    <uses-permission android:name="android.permission.READ_SMS" />
    
    <!-- Phone Call Permission - Required for direct calling -->
    <uses-permission android:name="android.permission.CALL_PHONE" />
    
    <!-- Location Permissions - Already included for geolocation -->
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    
    <!-- Vibration Permission -->
    <uses-permission android:name="android.permission.VIBRATE" />
    
    <!-- Internet Permission -->
    <uses-permission android:name="android.permission.INTERNET" />
    
    <application
        ...
    >
        ...
    </application>
</manifest>
```

## Steps to Add Android Platform

```bash
# 1. Build the web app
npm run build

# 2. Add Android platform (if not already added)
npx cap add android

# 3. Sync the project
npx cap sync android

# 4. Open in Android Studio
npx cap open android
```

## In Android Studio

1. Open `android/app/src/main/AndroidManifest.xml`
2. Add the permissions listed above inside the `<manifest>` tag
3. Build and run the app

## Runtime Permission Request

The app will automatically request these permissions when needed:
- **SMS**: Asked when user first triggers SOS
- **Phone**: Asked when making first call
- **Location**: Asked on app launch

## Testing SOS Feature

1. Open the app on your Android phone
2. Add emergency contacts (mark one as Primary)
3. Press the SOS button
4. App will:
   - Send SMS to ALL contacts automatically
   - Call the PRIMARY contact directly

## Troubleshooting

### SMS not sending automatically
- Check if SEND_SMS permission is granted in App Settings
- Some phones require additional "Default SMS app" permission

### Call not going through
- Check if CALL_PHONE permission is granted
- Some phones show a confirmation dialog for the first call

### Permissions not being requested
- Uninstall and reinstall the app
- Clear app data and try again
