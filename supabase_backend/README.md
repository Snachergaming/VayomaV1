# Vyoma Guardian Angel - Supabase Backend

This directory contains all the SQL schemas, RLS policies, and setup instructions for the Vyoma Women's Safety App backend.

## Quick Start

### 1. Run the SQL Scripts (in order)

Go to your [Supabase Dashboard](https://supabase.com/dashboard) > SQL Editor > New Query

Execute these files in order:

```
1. 01_schema.sql         - Creates all tables and triggers
2. 02_rls_policies.sql   - Enables Row Level Security
3. 03_storage.sql        - Creates avatars storage bucket
```

### 2. Configure Authentication

1. Go to **Authentication** > **Providers**
2. **Email** is enabled by default ✅
3. That's it! No OAuth setup needed.

### 3. Set Up Frontend Environment

Create a `.env` file in your frontend project:

```env
VITE_SUPABASE_URL=https://oziiqsdhvmzpbooiednm.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Database Schema

### Tables Overview

| Table | Description |
|-------|-------------|
| `profiles` | User profile data (name, phone, avatar) |
| `emergency_contacts` | Emergency contacts for SOS |
| `safe_zones` | User-defined safe locations |
| `user_settings` | App preferences |
| `tracking_sessions` | Live location sharing |

### Entity Relationship Diagram

```
auth.users
    │
    ├──< profiles (1:1)
    │       └── id, full_name, phone, avatar_url
    │
    ├──< emergency_contacts (1:N)
    │       └── id, user_id, name, phone, relationship, is_primary
    │
    ├──< safe_zones (1:N)
    │       └── id, user_id, name, latitude, longitude, radius
    │
    ├──< user_settings (1:1)
    │       └── id, user_id, alerts_enabled, sound_enabled, theme, etc.
    │
    └──< tracking_sessions (1:N)
            └── id, user_id, session_code, latitude, longitude, is_active
```

## Row Level Security (RLS)

All tables have RLS enabled with the following policies:

### profiles
- Users can view/update their own profile only
- Profile auto-created on signup via trigger

### emergency_contacts
- Users can CRUD their own contacts only

### safe_zones
- Users can CRUD their own zones only

### user_settings
- Users can view/update their own settings only
- Settings auto-created on signup via trigger

### tracking_sessions
- Users can CRUD their own sessions
- **Public can view active sessions** (for shared tracking links)

## Storage

### Avatars Bucket
- **Name**: `avatars`
- **Public**: Yes
- **Max Size**: 5MB
- **Allowed Types**: JPEG, PNG, GIF, WebP

**File Structure**: `avatars/{user_id}/avatar.{extension}`

## Authentication

### Email/Password Only
The app uses simple Email/Password authentication via Supabase Auth.

**Features:**
- User registration with email & password
- User login
- Password reset via email
- Auto-create profile on signup (via database trigger)

**No OAuth Setup Required** - Just run the SQL and you're ready!

### Authentication
```javascript
// Sign up
supabase.auth.signUp({ email, password, options: { data: { full_name, phone } } })

// Sign in
supabase.auth.signInWithPassword({ email, password })

// Sign out
supabase.auth.signOut()

// Password reset
supabase.auth.resetPasswordForEmail(email)
```

### Profiles
```javascript
// Get profile
supabase.from('profiles').select('*').eq('id', userId).single()

// Update profile
supabase.from('profiles').update({ full_name, phone }).eq('id', userId)
```

### Emergency Contacts
```javascript
// List contacts
supabase.from('emergency_contacts').select('*').eq('user_id', userId)

// Add contact
supabase.from('emergency_contacts').insert({ user_id, name, phone, relationship, is_primary })

// Update contact
supabase.from('emergency_contacts').update({ name, phone }).eq('id', contactId).eq('user_id', userId)

// Delete contact
supabase.from('emergency_contacts').delete().eq('id', contactId).eq('user_id', userId)
```

### Safe Zones
```javascript
// List zones
supabase.from('safe_zones').select('*').eq('user_id', userId)

// Add zone
supabase.from('safe_zones').insert({ user_id, name, latitude, longitude, radius })

// Update zone
supabase.from('safe_zones').update({ name, radius }).eq('id', zoneId).eq('user_id', userId)

// Delete zone
supabase.from('safe_zones').delete().eq('id', zoneId).eq('user_id', userId)
```

### User Settings
```javascript
// Get settings
supabase.from('user_settings').select('*').eq('user_id', userId).single()

// Update settings
supabase.from('user_settings').update({ alerts_enabled: false }).eq('user_id', userId)
```

### Storage (Avatars)
```javascript
// Upload avatar
supabase.storage.from('avatars').upload(`${userId}/avatar.${ext}`, file, { upsert: true })

// Get public URL
supabase.storage.from('avatars').getPublicUrl(`${userId}/avatar.${ext}`)
```

## Automatic Features

### On User Signup
1. Profile row is auto-created with `full_name` and `phone` from registration
2. User settings row is auto-created with default values

### Timestamp Management
- All tables have `created_at` and `updated_at` columns
- `updated_at` is automatically updated via trigger

## Security Best Practices

1. **Never expose the Service Role Key** in frontend code
2. **RLS is enforced** - users can only access their own data
3. **Storage policies** - users can only modify files in their own folder
4. **Password requirements** - minimum 6 characters (enforced in frontend)
5. **Email verification** - can be enabled in Supabase Auth settings

## Troubleshooting

### "No rows returned" error
- The profile/settings might not have been created
- Check if the `handle_new_user` trigger is working
- Manually insert the missing rows

### "Permission denied" error
- RLS is blocking the request
- Verify the user is authenticated
- Check if the user_id matches

### Avatar upload fails
- Check if the `avatars` bucket exists and is public
- Verify storage policies are configured
- Check file size (max 5MB)

## Support

For issues with:
- **Database**: Check Supabase Dashboard > Logs
- **Authentication**: Check Authentication > Users
- **Storage**: Check Storage > Buckets

---

Built with ❤️ for women's safety
