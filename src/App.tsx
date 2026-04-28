// ============================================
// ELECTROMATE AI — Main App Router
// Manages page flow with animations
// ============================================

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LandingPage } from './pages/LandingPage';
import { WelcomePage } from './pages/WelcomePage';
import { AboutPage } from './pages/AboutPage';
import { LoginPage } from './pages/LoginPage';
import { ProfileSetup } from './pages/ProfileSetup';
import { MainChat } from './pages/MainChat';
import { useAuth } from './hooks/useAuth';
import { Page } from './types';

const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.4, ease: 'easeInOut' },
};

function App() {
  const { auth, login, register, loginWithGoogle, loginAsGuest, completeProfile, logout } = useAuth();
  const [page, setPage] = useState<Page>('landing');

  // Auto-redirect removed to ensure 3D landing page is always shown first
  // Users can proceed to chat manually from the UI flow
  /*
  useEffect(() => {
    if (auth.isLoggedIn && auth.profileComplete) {
      setPage('chat');
    } else if (auth.isLoggedIn && !auth.profileComplete) {
      setPage('profile');
    }
  }, [auth.isLoggedIn, auth.profileComplete]);
  */

  const handleLoginSuccess = () => {
    if (auth.profileComplete) {
      setPage('chat');
    } else {
      setPage('profile');
    }
  };

  const handleProfileComplete = (data: Record<string, unknown>): void => {
    completeProfile(data);
    setPage('chat');
  };

  const handleLogout = () => {
    logout();
    setPage('landing');
  };

  const userName = auth.user?.name ||
    localStorage.getItem('em_temp_name') ||
    'User';

  return (
    <div className="min-h-screen bg-em-black">
      <AnimatePresence mode="wait">
        {page === 'landing' && (
          <motion.div key="landing" {...pageTransition}>
            <LandingPage onNext={() => setPage('welcome')} />
          </motion.div>
        )}

        {page === 'welcome' && (
          <motion.div key="welcome" {...pageTransition}>
            <WelcomePage
              onNext={() => setPage('about')}
              onBack={() => setPage('landing')}
            />
          </motion.div>
        )}

        {page === 'about' && (
          <motion.div key="about" {...pageTransition}>
            <AboutPage
              onNext={() => setPage('login')}
              onBack={() => setPage('welcome')}
            />
          </motion.div>
        )}

        {page === 'login' && (
          <motion.div key="login" {...pageTransition}>
            <LoginPage
              onSuccess={handleLoginSuccess}
              onBack={() => setPage('about')}
              onLogin={login}
              onRegister={register}
              onGoogleLogin={loginWithGoogle}
              onGuestLogin={loginAsGuest}
            />
          </motion.div>
        )}

        {page === 'profile' && (
          <motion.div key="profile" {...pageTransition}>
            <ProfileSetup
              onComplete={handleProfileComplete}
              tempName={localStorage.getItem('em_temp_name') || ''}
            />
          </motion.div>
        )}

        {page === 'chat' && (
          <motion.div key="chat" {...pageTransition}>
            <MainChat
              userName={userName}
              onLogout={handleLogout}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;