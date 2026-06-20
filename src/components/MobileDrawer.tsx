/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, Calculator, Sparkles, LineChart, Award, Bot, Settings, X, Leaf 
} from 'lucide-react';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
}

/**
 * Slide-out route navigation drawer for responsive mobile interfaces.
 * Adheres to accessibility requirements, closing on backdrop-clicks or Esc keys.
 */
export default function MobileDrawer({ isOpen, onClose, userName }: MobileDrawerProps) {
  const location = useLocation();
  const drawerRef = useRef<HTMLDivElement>(null);

  // Close drawer if user navigates
  useEffect(() => {
    onClose();
  }, [location.pathname]);

  // Handle ESC key press to close drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const navMenuItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { to: '/calculator', label: 'Carbon Calculator', icon: Calculator },
    { to: '/insights', label: 'AI Insights', icon: Sparkles },
    { to: '/progress', label: 'Progress Tracking', icon: LineChart },
    { to: '/challenges', label: 'Eco Challenges', icon: Award },
    { to: '/eco-coach', label: 'Eco Coach', icon: Bot },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const isLinkActive = (to: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === to || location.pathname === '/dashboard';
    }
    return location.pathname === to;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop blur element */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Slide-out navigation drawer */}
          <motion.div
            ref={drawerRef}
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="relative flex flex-col w-80 max-w-[85vw] h-full bg-white dark:bg-[#070d08] border-r border-slate-200 dark:border-emerald-950 p-6 shadow-2xl transition-all"
            role="dialog"
            aria-modal="true"
            aria-label="Responsive routing drawer"
          >
            {/* Header banner */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-700 flex items-center justify-center text-white">
                  <Leaf className="w-4 h-4 transform -rotate-12" />
                </div>
                <span className="font-display font-bold text-md text-slate-900 dark:text-white">
                  CarbonWise Navigation
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-emerald-950/45 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                aria-label="Close menu drawer"
              >
                <X className="w-4 h-4 text-slate-550 dark:text-emerald-450" />
              </button>
            </div>

            {/* Menu options mapped */}
            <nav className="flex-1 space-y-1.5" aria-label="Mobile main directions">
              {navMenuItems.map((tab) => {
                const IconComp = tab.icon;
                const active = isLinkActive(tab.to, tab.exact);

                return (
                  <NavLink
                    key={tab.to}
                    to={tab.to}
                    className={`w-full flex items-center gap-3.5 py-3 px-4 rounded-xl text-xs font-semibold tracking-wide transition ${
                      active
                        ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/15'
                        : 'text-slate-700 hover:text-slate-900 dark:text-emerald-300 hover:bg-slate-50 dark:hover:bg-emerald-950/20'
                    }`}
                    aria-current={active ? 'page' : undefined}
                  >
                    <IconComp className="w-4.5 h-4.5" />
                    {tab.label}
                  </NavLink>
                );
              })}
            </nav>

            {/* Footer custom detail profile card */}
            <div className="mt-auto border-t border-slate-100 dark:border-emerald-950/30 pt-6">
              <div className="bg-slate-50 dark:bg-emerald-950/20 p-3.5 rounded-2xl border border-slate-200/50 dark:border-emerald-950/40">
                <span className="text-[9px] font-mono tracking-wider uppercase font-bold text-slate-450 dark:text-emerald-400">
                  Secured Environment
                </span>
                <p className="text-xs font-semibold text-slate-800 dark:text-white truncate mt-1">
                  Active User: {userName}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
