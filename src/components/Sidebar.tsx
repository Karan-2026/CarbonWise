/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Calculator, Sparkles, LineChart, Award, Bot, Settings, Shield 
} from 'lucide-react';

interface SidebarProps {
  userName: string;
}

/**
 * Modular sidebar layout for widescreen monitors.
 * Remains fixed to support effortless navigating without scroll re-adjustments.
 */
export default function Sidebar({ userName }: SidebarProps) {
  const location = useLocation();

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
    <aside className="hidden lg:block w-64 flex-shrink-0 bg-white/50 dark:bg-[#09110b]/50 border-r border-slate-200 dark:border-emerald-950/40 p-5 space-y-6 transition-all" aria-label="Desktop Side Navigation">
      <div className="space-y-1">
        <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-emerald-500 block px-3">
          SaaS Principal Modules
        </span>
        <nav className="space-y-1 pt-2" aria-label="Main directories">
          {navMenuItems.map((tab) => {
            const IconComp = tab.icon;
            const active = isLinkActive(tab.to, tab.exact);

            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={`w-full flex items-center gap-3 py-2 px-3.5 rounded-xl text-xs font-semibold transition ${
                  active
                    ? 'bg-emerald-700 text-white shadow-sm shadow-emerald-700/10'
                    : 'text-slate-700 hover:text-slate-950 dark:text-emerald-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-emerald-950/20'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <IconComp className="w-4 h-4" />
                {tab.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200 dark:border-emerald-950/20 pt-6 px-3 space-y-3.5">
        <div className="bg-slate-100 dark:bg-emerald-955/15 p-3 rounded-2xl border border-slate-200 dark:border-emerald-950/30">
          <span className="text-[9px] font-mono tracking-widest uppercase font-bold text-slate-450 dark:text-emerald-500">
            Active Workspace
          </span>
          <p className="text-xs font-bold text-slate-900 dark:text-emerald-50 truncate mt-1">
            {userName}
          </p>
          <div className="flex items-center gap-1.5 mt-2.5 text-[10px] text-emerald-800 dark:text-emerald-400">
            <Shield className="w-3.5 h-3.5" />
            <span>Identity Secured</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
