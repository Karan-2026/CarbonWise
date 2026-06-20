/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home, LayoutDashboard } from 'lucide-react';

interface BreadcrumbsProps {
  userName: string;
}

/**
 * Breadcrumbs generates an accessible path-based navigation trail.
 * Adheres to WCAG 2.1 AA breadcrumb design specs.
 */
export default function Breadcrumbs({ userName }: BreadcrumbsProps) {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  // Map of URL segments to user friendly labels
  const routeLabelsMap: Record<string, string> = {
    dashboard: 'Dashboard Overview',
    calculator: 'Stepped Carbon Calculator',
    insights: 'Gemini AI Insights',
    progress: 'Historical Auditing & Trends',
    challenges: 'Weekly Eco Goals',
    'eco-coach': 'Personalized AI Coach',
    settings: 'Developer Parameters',
  };

  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex items-center flex-wrap gap-2 text-xs text-slate-500 dark:text-emerald-400">
        <li className="flex items-center">
          <Link
            to="/"
            className="flex items-center gap-1 hover:text-emerald-800 dark:hover:text-emerald-250 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-700 rounded p-0.5"
            aria-label="Navigate to Home root"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="sr-only">Home</span>
          </Link>
        </li>

        {pathnames.length === 0 && (
          <li className="flex items-center gap-2">
            <ChevronRight className="w-3 h-3 text-slate-405" />
            <span className="font-semibold text-slate-800 dark:text-emerald-300 flex items-center gap-1">
              <LayoutDashboard className="w-3.5 h-3.5" /> Default Workspace ({userName})
            </span>
          </li>
        )}

        {pathnames.map((value, index) => {
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;
          const isLast = index === pathnames.length - 1;
          const displayLabel = routeLabelsMap[value] || value.charAt(0).toUpperCase() + value.slice(1);

          return (
            <li key={to} className="flex items-center gap-2">
              <ChevronRight className="w-3 h-3 text-slate-400 dark:text-emerald-700/60" />
              {isLast ? (
                <span
                  className="font-semibold text-slate-800 dark:text-white"
                  aria-current="page"
                >
                  {displayLabel}
                </span>
              ) : (
                <Link
                  to={to}
                  className="hover:text-emerald-800 dark:hover:text-emerald-250 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-700 rounded p-0.5"
                >
                  {displayLabel}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
