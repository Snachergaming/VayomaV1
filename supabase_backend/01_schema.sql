-- ============================================
-- VYOMA GUARDIAN ANGEL - SUPABASE SCHEMA
-- ============================================
-- This file creates all tables required for the Vyoma Women's Safety App
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor > New Query)

-- Enable UUID extension (usually enabled by default in Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLE 1: profiles
-- Stores user profile information
-- ============================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    phone TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Add comment for documentation
COMMENT ON TABLE public.profiles IS 'User profile information linked to auth.users';

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_id ON public.profiles(id);

-- ============================================
-- TABLE 2: emergency_contacts
-- Stores emergency contacts for each user
-- ============================================
CREATE TABLE IF NOT EXISTS public.emergency_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    relationship TEXT DEFAULT '' NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Add comment for documentation
COMMENT ON TABLE public.emergency_contacts IS 'Emergency contacts for SOS alerts';

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_emergency_contacts_user_id ON public.emergency_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_emergency_contacts_is_primary ON public.emergency_contacts(is_primary);

-- ============================================
-- TABLE 3: safe_zones
-- Stores safe zones defined by users
-- ============================================
CREATE TABLE IF NOT EXISTS public.safe_zones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    radius INTEGER DEFAULT 100 NOT NULL, -- radius in meters
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Add comment for documentation
COMMENT ON TABLE public.safe_zones IS 'User-defined safe zones for location monitoring';

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_safe_zones_user_id ON public.safe_zones(user_id);
CREATE INDEX IF NOT EXISTS idx_safe_zones_location ON public.safe_zones(latitude, longitude);

-- ============================================
-- TABLE 4: user_settings
-- Stores app settings for each user
-- ============================================
CREATE TABLE IF NOT EXISTS public.user_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    alerts_enabled BOOLEAN DEFAULT TRUE NOT NULL,
    sound_enabled BOOLEAN DEFAULT TRUE NOT NULL,
    vibration_enabled BOOLEAN DEFAULT TRUE NOT NULL,
    auto_share_location BOOLEAN DEFAULT TRUE NOT NULL,
    theme TEXT DEFAULT 'light' NOT NULL CHECK (theme IN ('light', 'dark')),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Add comment for documentation
COMMENT ON TABLE public.user_settings IS 'User app settings and preferences';

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_settings_user_id ON public.user_settings(user_id);

-- ============================================
-- TABLE 5: tracking_sessions
-- Stores live location sharing sessions
-- ============================================
CREATE TABLE IF NOT EXISTS public.tracking_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    session_code TEXT UNIQUE NOT NULL,
    sharer_name TEXT DEFAULT 'User' NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    last_updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '24 hours') NOT NULL
);

-- Add comment for documentation
COMMENT ON TABLE public.tracking_sessions IS 'Live location sharing sessions for tracking feature';

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_tracking_sessions_user_id ON public.tracking_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_tracking_sessions_session_code ON public.tracking_sessions(session_code);
CREATE INDEX IF NOT EXISTS idx_tracking_sessions_is_active ON public.tracking_sessions(is_active);
CREATE INDEX IF NOT EXISTS idx_tracking_sessions_expires_at ON public.tracking_sessions(expires_at);

-- ============================================
-- TRIGGER FUNCTION: Update updated_at timestamp
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all tables
DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_emergency_contacts_updated_at ON public.emergency_contacts;
CREATE TRIGGER set_emergency_contacts_updated_at
    BEFORE UPDATE ON public.emergency_contacts
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_safe_zones_updated_at ON public.safe_zones;
CREATE TRIGGER set_safe_zones_updated_at
    BEFORE UPDATE ON public.safe_zones
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_user_settings_updated_at ON public.user_settings;
CREATE TRIGGER set_user_settings_updated_at
    BEFORE UPDATE ON public.user_settings
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_tracking_sessions_updated_at ON public.tracking_sessions;
CREATE TRIGGER set_tracking_sessions_updated_at
    BEFORE UPDATE ON public.tracking_sessions
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- ============================================
-- TRIGGER FUNCTION: Auto-create profile on signup
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- Create profile for new user
    INSERT INTO public.profiles (id, full_name, phone)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'phone', '')
    );
    
    -- Create default settings for new user
    INSERT INTO public.user_settings (user_id)
    VALUES (NEW.id);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- SUCCESS MESSAGE
-- ============================================
DO $$
BEGIN
    RAISE NOTICE '✅ Schema created successfully!';
    RAISE NOTICE 'Tables created: profiles, emergency_contacts, safe_zones, user_settings, tracking_sessions';
    RAISE NOTICE 'Triggers created: updated_at triggers, new user trigger';
END $$;
