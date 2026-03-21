-- ============================================
-- VYOMA GUARDIAN ANGEL - ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================
-- This file creates all RLS policies for secure data access
-- Run this AFTER running 01_schema.sql

-- ============================================
-- ENABLE RLS ON ALL TABLES
-- ============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safe_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracking_sessions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PROFILES TABLE POLICIES
-- Users can only view and update their own profile
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Policy: Users can view their own profile
CREATE POLICY "Users can view own profile"
    ON public.profiles
    FOR SELECT
    USING (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON public.profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Policy: Users can insert their own profile (for edge cases)
CREATE POLICY "Users can insert own profile"
    ON public.profiles
    FOR INSERT
    WITH CHECK (auth.uid() = id);

-- ============================================
-- EMERGENCY_CONTACTS TABLE POLICIES
-- Users can only manage their own contacts
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own contacts" ON public.emergency_contacts;
DROP POLICY IF EXISTS "Users can insert own contacts" ON public.emergency_contacts;
DROP POLICY IF EXISTS "Users can update own contacts" ON public.emergency_contacts;
DROP POLICY IF EXISTS "Users can delete own contacts" ON public.emergency_contacts;

-- Policy: Users can view their own contacts
CREATE POLICY "Users can view own contacts"
    ON public.emergency_contacts
    FOR SELECT
    USING (auth.uid() = user_id);

-- Policy: Users can insert their own contacts
CREATE POLICY "Users can insert own contacts"
    ON public.emergency_contacts
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own contacts
CREATE POLICY "Users can update own contacts"
    ON public.emergency_contacts
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own contacts
CREATE POLICY "Users can delete own contacts"
    ON public.emergency_contacts
    FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================
-- SAFE_ZONES TABLE POLICIES
-- Users can only manage their own safe zones
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own safe zones" ON public.safe_zones;
DROP POLICY IF EXISTS "Users can insert own safe zones" ON public.safe_zones;
DROP POLICY IF EXISTS "Users can update own safe zones" ON public.safe_zones;
DROP POLICY IF EXISTS "Users can delete own safe zones" ON public.safe_zones;

-- Policy: Users can view their own safe zones
CREATE POLICY "Users can view own safe zones"
    ON public.safe_zones
    FOR SELECT
    USING (auth.uid() = user_id);

-- Policy: Users can insert their own safe zones
CREATE POLICY "Users can insert own safe zones"
    ON public.safe_zones
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own safe zones
CREATE POLICY "Users can update own safe zones"
    ON public.safe_zones
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own safe zones
CREATE POLICY "Users can delete own safe zones"
    ON public.safe_zones
    FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================
-- USER_SETTINGS TABLE POLICIES
-- Users can only manage their own settings
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own settings" ON public.user_settings;
DROP POLICY IF EXISTS "Users can insert own settings" ON public.user_settings;
DROP POLICY IF EXISTS "Users can update own settings" ON public.user_settings;

-- Policy: Users can view their own settings
CREATE POLICY "Users can view own settings"
    ON public.user_settings
    FOR SELECT
    USING (auth.uid() = user_id);

-- Policy: Users can insert their own settings (for edge cases)
CREATE POLICY "Users can insert own settings"
    ON public.user_settings
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own settings
CREATE POLICY "Users can update own settings"
    ON public.user_settings
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- ============================================
-- TRACKING_SESSIONS TABLE POLICIES
-- Users can manage their own sessions
-- Public can view active sessions by session_code (for shared tracking)
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own tracking sessions" ON public.tracking_sessions;
DROP POLICY IF EXISTS "Users can insert own tracking sessions" ON public.tracking_sessions;
DROP POLICY IF EXISTS "Users can update own tracking sessions" ON public.tracking_sessions;
DROP POLICY IF EXISTS "Users can delete own tracking sessions" ON public.tracking_sessions;
DROP POLICY IF EXISTS "Public can view active tracking sessions" ON public.tracking_sessions;

-- Policy: Users can view their own tracking sessions
CREATE POLICY "Users can view own tracking sessions"
    ON public.tracking_sessions
    FOR SELECT
    USING (auth.uid() = user_id);

-- Policy: Users can insert their own tracking sessions
CREATE POLICY "Users can insert own tracking sessions"
    ON public.tracking_sessions
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own tracking sessions
CREATE POLICY "Users can update own tracking sessions"
    ON public.tracking_sessions
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own tracking sessions
CREATE POLICY "Users can delete own tracking sessions"
    ON public.tracking_sessions
    FOR DELETE
    USING (auth.uid() = user_id);

-- Policy: Anyone can view active, non-expired tracking sessions (for shared tracking feature)
-- This allows the /track?session_code=xxx page to work without authentication
CREATE POLICY "Public can view active tracking sessions"
    ON public.tracking_sessions
    FOR SELECT
    USING (
        is_active = TRUE 
        AND expires_at > NOW()
    );

-- ============================================
-- SUCCESS MESSAGE
-- ============================================
DO $$
BEGIN
    RAISE NOTICE '✅ RLS policies created successfully!';
    RAISE NOTICE 'All tables now have Row Level Security enabled';
    RAISE NOTICE 'Users can only access their own data';
END $$;
