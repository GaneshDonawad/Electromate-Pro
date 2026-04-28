// ============================================
// ELECTROMATE AI — Top Navigation Bar
// ============================================

import { motion } from 'framer-motion';
import { User, LogOut, Cpu, Zap } from 'lucide-react';

interface Props {
  userName: string;
  onLogout: () => void;
}

export const Navbar = ({ userName, onLogout }: Props) => {
  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-6"
      style={{
        background: 'rgba(10, 10, 15, 0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(0, 212, 255, 0.15)',
      }}
    >
      {/* Logo + Name */}
      <div className="flex items-center gap-2">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="w-7 h-7 rounded-lg bg-gradient-to-br from-em-cyan to-em-purple flex items-center justify-center"
        >
          <Cpu size={14} className="text-white" />
        </motion.div>
        <span className="font-orbitron text-sm font-bold text-white">
          Electro<span className="text-em-cyan">Mate</span>{' '}
          <span className="text-em-purple text-xs">AI</span>
        </span>
      </div>

      {/* Center status */}
      <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-400 font-rajdhani">
        <motion.div
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-1.5 h-1.5 rounded-full bg-em-green"
        />
        System Online
        <Zap size={10} className="text-em-yellow" />
      </div>

      {/* User info */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-em-card border border-em-border rounded-full px-3 py-1">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-em-purple to-em-cyan flex items-center justify-center">
            <User size={10} className="text-white" />
          </div>
          <span className="text-xs font-rajdhani text-gray-200">
            {userName || 'User'}
          </span>
        </div>

        <button
          onClick={onLogout}
          className="w-8 h-8 rounded-full bg-em-dark border border-em-border hover:border-em-red hover:text-em-red text-gray-400 transition-all flex items-center justify-center"
          title="Logout"
        >
          <LogOut size={13} />
        </button>
      </div>
    </motion.nav>
  );
};