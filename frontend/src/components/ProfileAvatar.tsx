import { User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { Link } from 'react-router-dom';

interface ProfileAvatarProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  linkToProfile?: boolean;
}

const ProfileAvatar = ({ size = 'md', className = '', linkToProfile = true }: ProfileAvatarProps) => {
  const { user } = useAuth();
  const { profile } = useProfile();

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-8 h-8',
  };

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-xl',
  };

  // Get user initials - prefer profile data, fallback to auth metadata
  const getInitials = (): string => {
    const name = profile?.full_name || user?.user_metadata?.full_name || user?.email || '';
    if (name.includes('@')) {
      return name.charAt(0).toUpperCase();
    }
    return name
      .split(' ')
      .map((n: string) => n.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  // Get avatar URL - prefer profile data, fallback to auth metadata
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url || null;

  const avatarElement = (
    <Avatar className={`${sizeClasses[size]} ${className} ${linkToProfile ? 'cursor-pointer hover:ring-2 hover:ring-white/50 transition-all' : ''}`}>
      {avatarUrl && <AvatarImage src={avatarUrl} alt="Profile" />}
      <AvatarFallback className="bg-white/20 text-white">
        {user ? (
          <span className={`font-medium ${textSizes[size]}`}>{getInitials()}</span>
        ) : (
          <User className={iconSizes[size]} />
        )}
      </AvatarFallback>
    </Avatar>
  );

  if (linkToProfile) {
    return <Link to="/profile">{avatarElement}</Link>;
  }

  return avatarElement;
};

export default ProfileAvatar;
