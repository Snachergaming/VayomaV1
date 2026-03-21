-- ============================================
-- VYOMA GUARDIAN ANGEL - STORAGE BUCKET SETUP
-- ============================================
-- This file creates the avatars storage bucket for profile pictures
-- Run this AFTER running 01_schema.sql and 02_rls_policies.sql

-- ============================================
-- CREATE AVATARS BUCKET
-- ============================================
-- Note: Storage bucket creation is typically done via Supabase Dashboard
-- or using the Supabase Admin API. The SQL below documents the structure.

-- If you're using Supabase Dashboard:
-- 1. Go to Storage in the sidebar
-- 2. Click "New bucket"
-- 3. Name: avatars
-- 4. Public bucket: YES (for avatar URLs to be accessible)
-- 5. Click "Create bucket"

-- For programmatic creation (requires service_role key):
-- This is typically done via the Supabase client:
/*
const { data, error } = await supabase.storage.createBucket('avatars', {
  public: true,
  fileSizeLimit: 5242880, // 5MB
  allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
});
*/

-- ============================================
-- STORAGE POLICIES (via Dashboard or API)
-- ============================================
-- These policies should be created in Supabase Dashboard > Storage > Policies

-- POLICY 1: Allow authenticated users to upload their own avatars
-- Policy Name: "Users can upload own avatar"
-- Allowed operation: INSERT
-- Target roles: authenticated
-- Policy definition: (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1])

-- POLICY 2: Allow authenticated users to update their own avatars
-- Policy Name: "Users can update own avatar"
-- Allowed operation: UPDATE
-- Target roles: authenticated
-- Policy definition: (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1])

-- POLICY 3: Allow authenticated users to delete their own avatars
-- Policy Name: "Users can delete own avatar"
-- Allowed operation: DELETE
-- Target roles: authenticated
-- Policy definition: (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1])

-- POLICY 4: Allow public read access to avatars
-- Policy Name: "Public can view avatars"
-- Allowed operation: SELECT
-- Target roles: public
-- Policy definition: (bucket_id = 'avatars')

-- ============================================
-- ALTERNATIVE: SQL-based Storage Policies
-- ============================================
-- If your Supabase version supports SQL-based storage policies:

-- Insert policy for avatars
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'avatars',
    'avatars',
    true,
    5242880, -- 5MB limit
    ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Create storage policies
-- Policy: Users can upload to their own folder
DROP POLICY IF EXISTS "Users can upload own avatar" ON storage.objects;
CREATE POLICY "Users can upload own avatar"
    ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'avatars' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Users can update their own avatars
DROP POLICY IF EXISTS "Users can update own avatar" ON storage.objects;
CREATE POLICY "Users can update own avatar"
    ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (
        bucket_id = 'avatars' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    )
    WITH CHECK (
        bucket_id = 'avatars' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Users can delete their own avatars
DROP POLICY IF EXISTS "Users can delete own avatar" ON storage.objects;
CREATE POLICY "Users can delete own avatar"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'avatars' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Anyone can view avatars (public bucket)
DROP POLICY IF EXISTS "Public can view avatars" ON storage.objects;
CREATE POLICY "Public can view avatars"
    ON storage.objects
    FOR SELECT
    TO public
    USING (bucket_id = 'avatars');

-- ============================================
-- SUCCESS MESSAGE
-- ============================================
DO $$
BEGIN
    RAISE NOTICE '✅ Storage bucket and policies created!';
    RAISE NOTICE 'Bucket: avatars (public, 5MB limit)';
    RAISE NOTICE 'Users can upload to: avatars/{user_id}/avatar.{ext}';
END $$;
