// ============================================
// ELECTROMATE AI — Login Page (Page 4)
// localStorage auth, Google/GitHub/Facebook
// ============================================

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedBackground } from '../components/AnimatedBackground';
import {
  Mail, Lock, User, Eye, EyeOff, ChevronLeft, Zap, AlertCircle
} from 'lucide-react';

interface Props {
  onSuccess: () => void;
  onBack: () => void;
  onLogin: (data: { email: string; password: string }) => Promise<{ success: boolean; message: string }>;
  onRegister: (data: { name: string; email: string; password: string }) => Promise<{ success: boolean; message: string }>;
  onGoogleLogin: () => Promise<void>;
  onGuestLogin: () => Promise<void>;
}

export const LoginPage = ({ onSuccess, onBack, onLogin, onRegister, onGoogleLogin, onGuestLogin }: Props) => {
  const [isRegister, setIsRegister] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = isRegister
        ? await onRegister(form)
        : await onLogin({ email: form.email, password: form.password });

      if (result.success) {
        onSuccess();
      } else {
        setError(result.message);
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: string) => {
    setLoading(true);
    try {
      if (provider === 'google') await onGoogleLogin();
      else {
        // Dummy social login for GitHub/Facebook
        await new Promise(r => setTimeout(r, 1200));
        localStorage.setItem('em_auth', JSON.stringify({ isLoggedIn: true }));
        localStorage.setItem('em_temp_email', `user@${provider}.com`);
        localStorage.setItem('em_temp_name', `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`);
      }
      onSuccess();
    } catch {
      setError('Social login failed. Try email instead.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-em-black flex items-center justify-center overflow-hidden">
      <AnimatedBackground intensity="low" />

      {/* Back button */}
      <button
        onClick={onBack}
        className="absolute top-6 left-6 z-20 flex items-center gap-2 text-gray-400 hover:text-em-cyan transition-colors font-rajdhani text-sm"
      >
        <ChevronLeft size={16} />
        Back
      </button>

      <div className="relative z-10 w-full max-w-md mx-auto px-6">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-em-cyan/20 to-em-purple/20 border border-em-cyan/30 flex items-center justify-center">
              <Zap size={28} className="text-em-cyan" />
            </div>
          </div>
          <h1 className="font-orbitron font-bold text-2xl text-white mb-1">
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h1>
          <p className="font-rajdhani text-gray-400 text-sm">
            {isRegister
              ? 'Join ElectroMate AI today'
              : 'Sign in to ElectroMate AI'}
          </p>
        </motion.div>

        {/* Social login buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-3 mb-6"
        >
          {[
            {
              id: 'google',
              label: 'Google',
              icon: (
                <svg viewBox="0 0 24 24" width="16" height="16">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              ),
            },
            {
              id: 'github',
              label: 'GitHub',
              icon: (
                <svg viewBox="0 0 24 24" width="16" height="16" fill="white">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
                </svg>
              ),
            },
            {
              id: 'facebook',
              label: 'Facebook',
              icon: (
                <svg viewBox="0 0 24 24" width="16" height="16">
                  <path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              ),
            },
          ].map(provider => (
            <button
              key={provider.id}
              onClick={() => handleSocialLogin(provider.id)}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-em-card border border-em-border rounded-xl text-xs font-rajdhani text-gray-300 hover:border-gray-500 transition-all disabled:opacity-50"
            >
              {provider.icon}
              <span className="hidden sm:inline">{provider.label}</span>
            </button>
          ))}
        </motion.div>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-em-border" />
          <span className="text-xs font-rajdhani text-gray-500">or continue with email</span>
          <div className="flex-1 h-px bg-em-border" />
        </div>

        {/* Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          {isRegister && (
            <div className="relative">
              <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Full Name"
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                required={isRegister}
                className="w-full bg-em-card border border-em-border rounded-xl pl-10 pr-4 py-3 text-sm font-rajdhani text-white placeholder-gray-500 focus:outline-none focus:border-em-cyan transition-colors"
              />
            </div>
          )}

          <div className="relative">
            <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              required
              className="w-full bg-em-card border border-em-border rounded-xl pl-10 pr-4 py-3 text-sm font-rajdhani text-white placeholder-gray-500 focus:outline-none focus:border-em-cyan transition-colors"
            />
          </div>

          <div className="relative">
            <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type={showPass ? 'text' : 'password'}
              placeholder="Password"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              required
              minLength={6}
              className="w-full bg-em-card border border-em-border rounded-xl pl-10 pr-10 py-3 text-sm font-rajdhani text-white placeholder-gray-500 focus:outline-none focus:border-em-cyan transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
            >
              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2"
              >
                <AlertCircle size={13} className="text-em-red flex-shrink-0" />
                <p className="text-xs font-rajdhani text-em-red">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-em-cyan to-em-purple text-white font-orbitron text-sm tracking-wider rounded-xl hover:shadow-[0_0_25px_rgba(0,212,255,0.4)] transition-all disabled:opacity-60 relative overflow-hidden"
            whileTap={{ scale: 0.98 }}
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-white"
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </div>
            ) : (
              isRegister ? 'CREATE ACCOUNT' : 'SIGN IN'
            )}
          </motion.button>
        </motion.form>

        {/* Toggle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center text-xs font-rajdhani text-gray-500 mt-5"
        >
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <button
            onClick={() => { setIsRegister(!isRegister); setError(''); }}
            className="text-em-cyan hover:underline"
          >
            {isRegister ? 'Sign In' : 'Register'}
          </button>
        </motion.p>

        {/* Guest Login */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 flex items-center gap-3"
        >
          <div className="flex-1 h-px bg-em-border" />
          <button
            onClick={async () => {
              setLoading(true);
              try {
                await onGuestLogin();
                onSuccess();
              } catch (err) {
                setError('Guest login failed');
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
            className="text-xs font-rajdhani text-gray-400 hover:text-em-cyan transition-colors py-2 px-3 disabled:opacity-50"
          >
            Continue as Guest
          </button>
          <div className="flex-1 h-px bg-em-border" />
        </motion.div>
      </div>
    </div>
  );
};