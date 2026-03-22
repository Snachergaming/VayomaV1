// Supabase client configuration with persistent session storage for mobile
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';
import { Capacitor } from '@capacitor/core';
import capacitorStorage from '@/lib/capacitor-storage';

// Get environment variables with fallback
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://oziiqsdhvmzpbooiednm.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96aWlxc2Rodm16cGJvb2llZG5tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxMzU0MzgsImV4cCI6MjA4NTcxMTQzOH0.mERVh5rIivhOqP8YEat65XUAnaF3sBuUSrZjpnQQ-Tg';

// Check if running on native platform
const isNative = Capacitor.isNativePlatform();
console.log('Supabase client initializing on:', isNative ? 'Native (Android/iOS)' : 'Web');

// Create and export the Supabase client with custom storage for native
export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: capacitorStorage,        // Use Capacitor Preferences on native
    persistSession: true,             // Keep session across app restarts
    autoRefreshToken: true,           // Auto refresh expired tokens
    detectSessionInUrl: !isNative,    // Disable URL detection on native
    flowType: 'implicit',
    storageKey: 'vyoma-auth',         // Custom storage key
  }
});
