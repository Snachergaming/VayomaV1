# Vyoma Guardian Angel - Deployment Guide

Complete guide to deploy the Supabase backend for the Vyoma Women's Safety App.

## Table of Contents
1. [Quick Setup (5 minutes)](#quick-setup)
2. [Manual Setup (Step by Step)](#manual-setup)
3. [Frontend Configuration](#frontend-configuration)
4. [Testing the Setup](#testing-the-setup)
5. [Production Checklist](#production-checklist)

---

## Quick Setup

### Option A: Run Single Script (Recommended)

1. Open [Supabase Dashboard](https://supabase.com/dashboard/project/oziiqsdhvmzpbooiednm)
2. Go to **SQL Editor** → **New Query**
3. Copy the entire contents of `05_complete_setup.sql`
4. Click **Run** (or Cmd/Ctrl + Enter)
5. Done! ✅

### Option B: Run Scripts Separately

Run these files in order:
1. `01_schema.sql` - Creates tables
2. `02_rls_policies.sql` - Enables security
3. `03_storage.sql` - Creates storage bucket

---

## Manual Setup

### Step 1: Create Tables

1. Go to **SQL Editor** in Supabase Dashboard
2. Run `01_schema.sql`
3. Verify tables are created in **Table Editor**

Expected tables:
- ✅ `profiles`
- ✅ `emergency_contacts`
- ✅ `safe_zones`
- ✅ `user_settings`
- ✅ `tracking_sessions`

### Step 2: Enable Row Level Security

1. Run `02_rls_policies.sql` in SQL Editor
2. Verify in **Authentication** → **Policies**

Each table should show policies like:
- "Users can view own..."
- "Users can insert own..."
- "Users can update own..."
- "Users can delete own..."

### Step 3: Create Storage Bucket

**Option A: Via Dashboard (Recommended)**
1. Go to **Storage** in sidebar
2. Click **New bucket**
3. Settings:
   - Name: `avatars`
   - Public bucket: ✅ Yes
   - File size limit: 5MB
   - Allowed MIME types: `image/jpeg, image/png, image/gif, image/webp`
4. Click **Create bucket**
5. Go to **Policies** tab for avatars bucket
6. Add these policies:
   - INSERT: `auth.uid()::text = (storage.foldername(name))[1]`
   - UPDATE: Same as INSERT
   - DELETE: Same as INSERT
   - SELECT: `true` (public read)

**Option B: Via SQL**
Run `03_storage.sql`

### Step 4: Configure Authentication

1. Go to **Authentication** → **Providers**
2. Email is enabled by default ✅
3. **That's it!** No OAuth setup needed

### Step 5: Set Site URL

1. Go to **Authentication** → **URL Configuration**
2. Set **Site URL** to your frontend URL
3. Add **Redirect URLs**:
   - `https://your-app.com/home`
   - `http://localhost:5173/home` (development)

---

## Frontend Configuration

### Environment Variables

Create/update `.env` in your frontend project:

```env
VITE_SUPABASE_URL=https://oziiqsdhvmzpbooiednm.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96aWlxc2Rodm16cGJvb2llZG5tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxMzU0MzgsImV4cCI6MjA4NTcxMTQzOH0.mERVh5rIivhOqP8YEat65XUAnaF3sBuUSrZjpnQQ-Tg
```

### Verify Supabase Client

The frontend already has the correct client setup in:
`src/integrations/supabase/client.ts`

```typescript
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});
```

---

## Testing the Setup

### Test 1: User Registration

1. Start your frontend app
2. Go to Sign Up tab
3. Register with email/password
4. Check Supabase **Authentication** → **Users** for new user
5. Check **Table Editor** → **profiles** for auto-created profile
6. Check **Table Editor** → **user_settings** for auto-created settings

### Test 2: Data Operations

Use the SQL Editor to verify RLS:

```sql
-- This should return empty (no auth context)
SELECT * FROM profiles;

-- Check if tables exist and have correct structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles';
```

### Test 3: Storage

1. Login to the app
2. Go to Profile
3. Try uploading a profile picture
4. Check **Storage** → **avatars** for the uploaded file

### Test 4: Emergency Contacts

1. Login to the app
2. Go to Contacts screen
3. Add an emergency contact
4. Check **Table Editor** → **emergency_contacts**

---

## Production Checklist

### Security
- [ ] RLS enabled on all tables
- [ ] Storage policies configured
- [ ] Service role key NOT exposed in frontend
- [ ] CORS configured correctly

### Authentication
- [ ] Email provider enabled ✅ (default)
- [ ] Site URL set to production URL
- [ ] Redirect URLs configured
- [ ] Email templates customized

### Database
- [ ] All tables created
- [ ] All indexes created
- [ ] Triggers working (test signup)
- [ ] Backup configured

### Frontend
- [ ] Environment variables set
- [ ] API calls working
- [ ] Error handling in place
- [ ] Loading states implemented

### Performance
- [ ] Database indexes in place
- [ ] Image compression for avatars
- [ ] Connection pooling (automatic in Supabase)

---

## Troubleshooting

### "relation does not exist" error
Run `01_schema.sql` again - tables weren't created.

### "permission denied" error
- Check RLS policies exist
- Verify user is authenticated
- Check `user_id` matches `auth.uid()`

### Trigger not creating profile
```sql
-- Manually check if trigger exists
SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';

-- If missing, recreate:
CREATE TRIGGER on_auth_user_created 
AFTER INSERT ON auth.users 
FOR EACH ROW 
EXECUTE FUNCTION public.handle_new_user();
```

### Avatar upload fails
1. Check bucket exists: **Storage** → **Buckets**
2. Check bucket is public
3. Verify storage policies in **Storage** → **Policies**

---

## Support

- **Supabase Docs**: https://supabase.com/docs
- **Supabase Discord**: https://discord.supabase.com
- **Dashboard Logs**: Check for errors in Dashboard → Logs

---

🛡️ **Vyoma Guardian Angel** - Keeping Women Safe
