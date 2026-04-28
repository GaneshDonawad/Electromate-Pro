// ============================================
// ELECTROMATE AI — Auth Hook (localStorage)
// ============================================

import { useState, useCallback } from 'react';
import { AuthState, User } from '../types';
import { getAuth, saveAuth, saveUser, logout, getUser } from '../utils/storage';

interface RegisterData {
  name: string;
  email: string;
  password: string;
}

interface LoginData {
  email: string;
  password: string;
}

export const useAuth = () => {
  const [auth, setAuth] = useState<AuthState>(getAuth);

  const login = useCallback(
    async (data: LoginData): Promise<{ success: boolean; message: string }> => {
      // Simulate async auth
      await new Promise(r => setTimeout(r, 1000));

      // Check if user exists in localStorage
      const storedUsers = JSON.parse(
        localStorage.getItem('em_users') || '[]'
      ) as { email: string; password: string; name: string }[];

      const user = storedUsers.find(
        u => u.email === data.email && u.password === data.password
      );

      if (!user) {
        return { success: false, message: 'Invalid email or password' };
      }

      saveAuth(data.email, user.name);
      
      const savedUser = getUser();
      const profileComplete = !!savedUser?.name && !!savedUser?.college;
      
      setAuth({
        isLoggedIn: true,
        user: savedUser,
        profileComplete,
      });

      return { success: true, message: 'Login successful' };
    },
    []
  );

  const register = useCallback(
    async (data: RegisterData): Promise<{ success: boolean; message: string }> => {
      await new Promise(r => setTimeout(r, 1000));

      // Store user credentials
      const storedUsers = JSON.parse(
        localStorage.getItem('em_users') || '[]'
      ) as { email: string; password: string; name: string }[];

      const exists = storedUsers.find(u => u.email === data.email);
      if (exists) {
        return { success: false, message: 'Email already registered' };
      }

      storedUsers.push({
        email: data.email,
        password: data.password,
        name: data.name,
      });
      localStorage.setItem('em_users', JSON.stringify(storedUsers));

      saveAuth(data.email, data.name);
      setAuth({ isLoggedIn: true, user: null, profileComplete: false });

      return { success: true, message: 'Account created successfully' };
    },
    []
  );

  const loginWithGoogle = useCallback(async (): Promise<void> => {
    // Dummy Google login
    await new Promise(r => setTimeout(r, 1500));
    const demoEmail = 'demo@gmail.com';
    const demoName = 'Demo User';
    saveAuth(demoEmail, demoName);
    setAuth({ isLoggedIn: true, user: null, profileComplete: false });
  }, []);

  const loginAsGuest = useCallback(async (): Promise<void> => {
    // Guest login - no profile needed
    await new Promise(r => setTimeout(r, 800));
    const guestEmail = `guest_${Date.now()}@guest.local`;
    const guestName = `Guest User`;
    saveAuth(guestEmail, guestName);
    setAuth({ isLoggedIn: true, user: null, profileComplete: true });
  }, []);

  const completeProfile = useCallback((userData: Partial<User>): void => {
    const savedUser = saveUser(userData);
    setAuth((prev: AuthState) => ({
      ...prev,
      user: savedUser,
      profileComplete: true,
    }));
  }, []);

  const handleLogout = useCallback((): void => {
    logout();
    setAuth({ isLoggedIn: false, user: null, profileComplete: false });
  }, []);

  const refreshAuth = useCallback((): void => {
    setAuth(getAuth());
  }, []);

  return {
    auth,
    login,
    register,
    loginWithGoogle,
    loginAsGuest,
    completeProfile,
    logout: handleLogout,
    refreshAuth,
    isLoggedIn: auth.isLoggedIn,
    user: auth.user,
    profileComplete: auth.profileComplete,
  };
};
