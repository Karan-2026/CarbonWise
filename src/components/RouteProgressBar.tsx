/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

/**
 * RouteProgressBar provides a sleek, high-fidelity top progress loading bar
 * simulating route fetching and hydration, identical to the UX on Stripe or GitHub.
 */
export default function RouteProgressBar() {
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Excite the loading state on route change
    setLoading(true);
    setProgress(15);

    const firstTick = setTimeout(() => setProgress(55), 80);
    const secondTick = setTimeout(() => setProgress(90), 220);
    const completionTick = setTimeout(() => {
      setProgress(100);
      setTimeout(() => setLoading(false), 120);
    }, 450);

    return () => {
      clearTimeout(firstTick);
      clearTimeout(secondTick);
      clearTimeout(completionTick);
    };
  }, [location.pathname]);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          className="fixed top-0 left-0 right-0 z-[100] h-0.5 pointer-events-none"
        >
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-emerald-600 to-green-400 transition-all duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
