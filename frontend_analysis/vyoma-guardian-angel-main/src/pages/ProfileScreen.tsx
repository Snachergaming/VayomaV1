import { useState, useRef } from 'react';
import { ArrowLeft, User, Phone, Mail, Camera, Edit2, Save, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';

const ProfileScreen = () => {
  const { user } = useAuth();
  const { profile, updateProfile, uploadAvatar, loading: profileLoading } = useProfile();
  
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Use profile data from database, fallback to auth metadata
  const displayName = profile?.full_name || user?.user_metadata?.full_name || '';
  const displayPhone = profile?.phone || user?.user_metadata?.phone || '';
  const displayEmail = user?.email || '';
  const displayAvatar = profile?.avatar_url || user?.user_metadata?.avatar_url || '';
  const userCreatedAt = user?.created_at;

  const handleEdit = () => {
    setName(displayName);
    setPhone(displayPhone);
    setIsEditing(true);
  };

  const handleSave = async () => {
    const success = await updateProfile({ full_name: name, phone });
    if (success) {
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } else {
      toast.error('Failed to update profile');
    }
  };

  const handleAvatarClick = () => {
    if (isEditing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    setUploading(true);
    const avatarUrl = await uploadAvatar(file);
    setUploading(false);

    if (avatarUrl) {
      toast.success('Profile picture updated');
    } else {
      toast.error('Failed to upload profile picture');
    }
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background safe-env-padding">
      {/* Header */}
      <div className="gradient-primary p-4 pb-24 flex items-center gap-4">
        <Link to="/home">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-white font-display font-bold text-xl">My Profile</h1>
          <p className="text-white/70 text-sm">Manage your account</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/20"
          onClick={() => (isEditing ? handleSave() : handleEdit())}
        >
          {isEditing ? <Save className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
        </Button>
      </div>

      {/* Profile Card */}
      <div className="px-4 -mt-16">
        <Card className="shadow-lg">
          <CardContent className="pt-6 pb-4">
            <div className="flex flex-col items-center">
              <div className="relative mb-4">
                <Avatar className="w-24 h-24 border-4 border-white shadow-lg">
                  <AvatarImage src={displayAvatar} />
                  <AvatarFallback className="bg-primary text-white text-2xl font-display">
                    {getInitials(displayName)}
                  </AvatarFallback>
                </Avatar>
                {isEditing && (
                  <button
                    onClick={handleAvatarClick}
                    disabled={uploading}
                    className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-lg disabled:opacity-50"
                  >
                    {uploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
              <h2 className="text-xl font-display font-bold text-foreground">
                {displayName || 'User'}
              </h2>
              <p className="text-muted-foreground text-sm">{displayEmail}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profile Details */}
      <div className="p-4 space-y-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display">Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                Full Name
              </Label>
              {isEditing ? (
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              ) : (
                <p className="text-foreground py-2 px-3 bg-muted rounded-lg">
                  {displayName || 'Not set'}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary" />
                Email Address
              </Label>
              <p className="text-foreground py-2 px-3 bg-muted rounded-lg">
                {displayEmail || 'Not set'}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                Phone Number
              </Label>
              {isEditing ? (
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                />
              ) : (
                <p className="text-foreground py-2 px-3 bg-muted rounded-lg">
                  {displayPhone || 'Not set'}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display">Account Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground text-sm">Member since</span>
              <span className="text-sm font-medium">
                {userCreatedAt
                  ? new Date(userCreatedAt).toLocaleDateString()
                  : 'Unknown'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground text-sm">Account ID</span>
              <span className="text-sm font-mono text-muted-foreground">
                {user?.id?.slice(0, 12)}...
              </span>
            </div>
          </CardContent>
        </Card>

        {isEditing && (
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setName(displayName);
                setPhone(displayPhone);
                setIsEditing(false);
              }}
            >
              Cancel
            </Button>
            <Button className="flex-1 gradient-primary" onClick={handleSave}>
              Save Changes
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileScreen;
