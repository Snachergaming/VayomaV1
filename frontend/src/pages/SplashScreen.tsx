import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { isLoggedIn } from '@/lib/storage';

const SplashScreen = () => {
  const navigate = useNavigate();
  const [showTagline, setShowTagline] = useState(false);

  useEffect(() => {
    // Show tagline after logo animation
    const taglineTimer = setTimeout(() => setShowTagline(true), 800);

    // Navigate after 3 seconds
    const navTimer = setTimeout(() => {
      if (isLoggedIn()) {
        navigate('/home', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    }, 3000);

    return () => {
      clearTimeout(taglineTimer);
      clearTimeout(navTimer);
    };
  }, [navigate]);

  return (
    <div className="min-h-screen gradient-primary flex flex-col items-center justify-center p-6 safe-env-padding">
      {/* Logo Container */}
      <div className="animate-zoom-in flex flex-col items-center">
        {/* Shield Logo with Female Symbol */}
        <div className="relative mb-8">
          <div className="w-32 h-32 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-2xl">
            <Shield className="w-20 h-20 text-white" strokeWidth={1.5} />
            {/* Female symbol overlay */}
            <div className="absolute -bottom-2 -right-2 w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-lg">
              <span className="text-primary text-2xl font-bold">♀</span>
            </div>
          </div>
        </div>

        {/* App Name */}
        <h1 className="text-5xl font-display font-bold text-white mb-4 tracking-tight">
          Vyoma
        </h1>

        {/* Subtitle */}
        <p className="text-white/80 text-lg font-medium mb-8">
          Women Safety App
        </p>
      </div>

      {/* Tagline */}
      <div
        className={`transition-all duration-700 ${
          showTagline ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <p className="text-white/90 text-center text-lg font-medium italic">
          "Because Every Girl Deserves Safety"
        </p>
      </div>

      {/* Decorative elements */}
      <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-2">
        <div className="w-2 h-2 rounded-full bg-white/40 animate-pulse" />
        <div className="w-2 h-2 rounded-full bg-white/60 animate-pulse" style={{ animationDelay: '0.2s' }} />
        <div className="w-2 h-2 rounded-full bg-white/80 animate-pulse" style={{ animationDelay: '0.4s' }} />
      </div>
    </div>
  );
};

export default SplashScreen;
