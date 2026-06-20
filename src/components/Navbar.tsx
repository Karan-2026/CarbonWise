/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link } from 'react-router-dom';
import { Leaf, Flame, Sun, Moon, Menu, X, Shield } from 'lucide-react';

interface NavbarProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  streak: number;
  userName: string;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (val: boolean) => void;
}

/**
 * Sticky standard top navigation bar.
 * Ensures consistent theme swapping and mobile menu expansions.
 */
export default function Navbar({
  darkMode,
  setDarkMode,
  streak,
  userName,
  mobileMenuOpen,
  setMobileMenuOpen,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 w-full bg-white/90 dark:bg-[#070d08]/90 backdrop-blur-md border-b border-slate-200 dark:border-emerald-950/40 transition-shadow duration-200 shadow-sm" role="banner">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        
        {/* Brand identity wrapper */}
        <Link 
          to="/"
          className="flex items-center gap-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-700/50 rounded-xl p-1 text-left"
          aria-label="CarbonWise AI Homepage"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 flex items-center justify-center text-white shadow-sm shadow-emerald-700/25">
            <Leaf className="w-5 h-5 transform -rotate-12" />
          </div>
          <div className="leading-none">
            <span className="font-display font-bold text-lg tracking-tight text-slate-900 dark:text-white">CarbonWise AI</span>
            <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-700 dark:text-emerald-400 block mt-0.5">SaaS Climate Ledger</span>
          </div>
        </Link>

        {/* Navigation actions on the right */}
        <div className="flex items-center gap-2.5">
          {/* Streak indicator */}
          <div className="hidden sm:flex bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-950/40 rounded-full py-1 px-3 items-center gap-1.5" aria-label={`${streak} day forest saving series streak`}>
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span className="font-mono text-xs font-extrabold text-emerald-950 dark:text-emerald-300">
              {streak} Day Streak
            </span>
          </div>

          {/* User badge */}
          <div className="hidden md:flex bg-slate-100 dark:bg-emerald-950/15 border border-slate-200 dark:border-emerald-950/20 rounded-full py-1 px-3 items-center gap-1">
            <Shield className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span className="text-xs font-semibold text-slate-600 dark:text-emerald-300 truncate max-w-[110px]">{userName}</span>
          </div>

          {/* Theme switcher */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl bg-slate-100 text-slate-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-slate-200 dark:border-emerald-950/30 hover:bg-slate-200 dark:hover:bg-emerald-900/30 transition outline-none focus:ring-2 focus:ring-emerald-700"
            aria-label={darkMode ? "Switch to standard Light theme view" : "Switch to custom Dark theme view"}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Hamburger trigger for mobile viewport */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-slate-200 dark:border-emerald-950/30 hover:bg-slate-200 transition focus:outline-none focus:ring-2 focus:ring-emerald-700"
            aria-label={mobileMenuOpen ? "Close navigation menu panel" : "Open navigation menu panel"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

      </div>
    </header>
  );
}
