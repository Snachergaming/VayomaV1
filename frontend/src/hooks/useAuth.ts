import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAuthenticated: boolean;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    isAuthenticated: false,
  });
  
  const isMountedRef = useRef(true);
  const initialCheckDone = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    
    // Set up auth state listener FIRST (before checking session)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth event:', event, '| Has session:', !!session);
        
        if (!isMountedRef.current) return;
        
        // Handle different auth events
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          console.log('User signed in or token refreshed');
          setAuthState({
            user: session?.user ?? null,
            session,
            loading: false,
            isAuthenticated: true,
          });
        } else if (event === 'SIGNED_OUT') {
          console.log('User signed out');
          setAuthState({
            user: null,
            session: null,
            loading: false,
            isAuthenticated: false,
          });
        } else if (event === 'INITIAL_SESSION') {
          // This is fired when the app first loads with a stored session
          console.log('Initial session loaded:', !!session);
          setAuthState({
            user: session?.user ?? null,
            session,
            loading: false,
            isAuthenticated: !!session,
          });
        } else {
          // Other events (USER_UPDATED, etc.)
          setAuthState(prev => ({
            ...prev,
            user: session?.user ?? null,
            session,
            loading: false,
            isAuthenticated: !!session,
          }));
        }
      }
    );

    // Check for existing session
    const initializeAuth = async () => {
      if (initialCheckDone.current) return;
      initialCheckDone.current = true;
      
      try {
        console.log('Checking for stored session...');
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error getting session:', error.message);
        }
        
        if (isMountedRef.current) {
          console.log('Stored session found:', !!session);
          if (session) {
            // Session exists - user stays logged in!
            setAuthState({
              user: session.user,
              session,
              loading: false,
              isAuthenticated: true,
            });
          } else {
            // No session - user needs to login
            setAuthState({
              user: null,
              session: null,
              loading: false,
              isAuthenticated: false,
            });
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        if (isMountedRef.current) {
          setAuthState({
            user: null,
            session: null,
            loading: false,
            isAuthenticated: false,
          });
        }
      }
    };

    initializeAuth();

    // Safety timeout - only if still loading
    const timeout = setTimeout(() => {
      if (isMountedRef.current) {
        setAuthState(prev => {
          if (prev.loading) {
            console.warn('Auth timeout - stopping loading state');
            return { ...prev, loading: false };
          }
          return prev;
        });
      }
    }, 5000);

    return () => {
      isMountedRef.current = false;
      clearTimeout(timeout);
      subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('Logging in:', email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        console.error('Login error:', error.message);
        return { success: false, error: error.message };
      }

      console.log('Login successful - session will persist');
      return { success: !!data.session };
    } catch (error) {
      console.error('Login exception:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  }, []);

  const register = useCallback(async (
    email: string,
    password: string,
    name: string,
    phone?: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('Registering:', email);
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name,
            phone: phone || '',
          },
        },
      });

      if (error) {
        console.error('Registration error:', error.message);
        return { success: false, error: error.message };
      }

      // Check if email confirmation is required
      if (data.user && !data.session) {
        return { success: false, error: 'Please check your email to confirm your account' };
      }

      console.log('Registration successful - session will persist');
      return { success: !!data.session };
    } catch (error) {
      console.error('Registration exception:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    console.log('Logging out - clearing session...');
    await supabase.auth.signOut();
  }, []);

  const updateProfile = useCallback(async (updates: { full_name?: string; phone?: string }): Promise<boolean> => {
    try {
      const { error } = await supabase.auth.updateUser({
        data: updates,
      });

      if (error) {
        console.error('Update profile error:', error.message);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Update profile exception:', error);
      return false;
    }
  }, []);

  return {
    ...authState,
    login,
    register,
    logout,
    updateProfile,
  };
};
