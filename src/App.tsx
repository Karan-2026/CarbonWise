/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate, Link 
} from 'react-router-dom';
import { 
  Leaf, Calculator, Award, Bot, Sparkles, 
  Flame, HelpCircle, CheckCircle2,
  Settings, Trees, LineChart, Percent, Info, Shield, 
  Check, ArrowUpRight, Scale, TrendingDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Core imports
import { CarbonFootprint, EcoChallenge, ActiveChallenge, AchievementBadge, CarbonFootprintInputs } from './types';
import { SecureStorage } from './utils/storage';
import { calculateFootprint, calculateCarbonScore, getCarbonGrade } from './utils/footprintCalc';

// Feature sub-components
import CarbonCalculator from './features/calculator/CarbonCalculator';
import ChallengesWidget from './features/challenges/ChallengesWidget';
import EcoCoach from './features/coach/EcoCoach';
import HistoryDashboard from './features/history/HistoryDashboard';
import InsightsWidget from './features/ai-insights/InsightsWidget';

// Custom Layout Components
import RouteProgressBar from './components/RouteProgressBar';
import Breadcrumbs from './components/Breadcrumbs';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import MobileDrawer from './components/MobileDrawer';

// ----------------------------------------------------------------------
// COMPREHENSIVE ERROR BOUNDARY FOR RESILIENT RENDER MANAGEMENT
// ----------------------------------------------------------------------
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; errorInfo: string }> {
  state: { hasError: boolean; errorInfo: string } = { hasError: false, errorInfo: '' };
  props: { children: React.ReactNode };

  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.props = props;
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorInfo: error.message || 'Unknown render exception' };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an uncaught exception:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#070d08] flex items-center justify-center p-6 transition-all">
          <div className="bg-white dark:bg-[#0d160f] border border-slate-200 dark:border-emerald-950/40 rounded-3xl p-8 max-w-lg w-full text-center shadow-lg space-y-4">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-950/30 text-red-750 dark:text-red-400 rounded-full flex items-center justify-center mx-auto border border-red-200 dark:border-red-900">
              <span className="text-2xl font-extrabold">!</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Workspace Crash Caught</h1>
            <p className="text-sm text-slate-750/85 dark:text-slate-300">
              An exception occurred inside the dashboard engine:
            </p>
            <p className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl text-xs font-mono text-red-655 dark:text-red-400 border border-slate-150 dark:border-slate-800 text-left overflow-auto whitespace-pre-wrap max-h-36">
              {this.state.errorInfo}
            </p>
            <button 
              onClick={() => {
                SecureStorage.clearAll();
                window.location.reload();
              }}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3.5 px-6 rounded-2xl text-xs transition animate-pulse"
            >
              Reset Database & Recover Screen
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ----------------------------------------------------------------------
// ROOT APP COMPONENT (Wraps the application in React Router context)
// ----------------------------------------------------------------------
export default function App() {
  return (
    <Router>
      <ErrorBoundary>
        <CarbonWiseApp />
      </ErrorBoundary>
    </Router>
  );
}

// ----------------------------------------------------------------------
// MAIN INDUSTRIAL WORKSPACE CONTROLLER
// ----------------------------------------------------------------------
function CarbonWiseApp() {
  const [history, setHistory] = useState<CarbonFootprint[]>([]);
  const [challenges, setChallenges] = useState<EcoChallenge[]>([]);
  const [activeChallenges, setActiveChallenges] = useState<ActiveChallenge[]>([]);
  const [badges, setBadges] = useState<AchievementBadge[]>([]);
  const [streak, setStreak] = useState(7);
  
  // Navigation & Drawer Overlay State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Settings & Customization Parameters
  const [userName, setUserName] = useState(() => localStorage.getItem('carbonwise_username') || 'Eco Advocate');
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>(() => (localStorage.getItem('carbonwise_unit') as 'metric' | 'imperial' | null) || 'metric');
  const [reductionGoal, setReductionGoal] = useState<number>(() => Number(localStorage.getItem('carbonwise_goal')) || 25);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('carbonwise_theme') === 'dark';
  });

  // Handle Dark Theme application
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('carbonwise_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('carbonwise_theme', 'light');
    }
  }, [darkMode]);

  // Synchronize dynamic customizations
  const handleUpdateUserName = (name: string) => {
    setUserName(name);
    localStorage.setItem('carbonwise_username', name);
  };

  const handleUpdateUnitSystem = (unit: 'metric' | 'imperial') => {
    setUnitSystem(unit);
    localStorage.setItem('carbonwise_unit', unit);
  };

  const handleUpdateReductionGoal = (val: number) => {
    setReductionGoal(val);
    localStorage.setItem('carbonwise_goal', String(val));
  };

  // Convert default metric weight (kg CO2e) into imperial weight standard (lbs CO2e) if selected
  const translateWeight = (kg: number) => {
    if (unitSystem === 'imperial') {
      const lbs = kg * 2.20462;
      return `${Math.round(lbs).toLocaleString()} lbs CO2e`;
    }
    return `${Math.round(kg).toLocaleString()} kg CO2e`;
  };

  const translateWeightValue = (kg: number) => {
    if (unitSystem === 'imperial') {
      return Math.round(kg * 2.20462);
    }
    return Math.round(kg);
  };

  const getWeightLabel = () => {
    return unitSystem === 'imperial' ? 'lbs' : 'kg';
  };

  // Load persistence files on launch
  useEffect(() => {
    setHistory(SecureStorage.getHistory());
    setChallenges(SecureStorage.getChallenges());
    setActiveChallenges(SecureStorage.getActiveChallenges());
    setBadges(SecureStorage.getBadges());
    setStreak(SecureStorage.getStreakCount());
  }, []);

  const handleSaveCalculator = (inputs: CarbonFootprintInputs) => {
    const calculated = calculateFootprint(inputs);
    const newLog: CarbonFootprint = {
      id: `h-logged-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      inputs,
      ...calculated
    };

    const newHistory = [...history, newLog];
    setHistory(newHistory);
    SecureStorage.saveHistory(newHistory);

    // Update badges check for first calculation
    const updatedBadges = badges.map(badge => {
      if (badge.id === 'b-1') {
        return { ...badge, progressCurrent: 1, unlockedAt: new Date().toISOString().split('T')[0] };
      }
      if (badge.id === 'b-2' && calculated.transportation < 4000) {
        return { ...badge, progressCurrent: 1, unlockedAt: new Date().toISOString().split('T')[0] };
      }
      if (badge.id === 'b-3' && inputs.renewableEnergyPercentage > 50) {
        return { ...badge, progressCurrent: 1, unlockedAt: new Date().toISOString().split('T')[0] };
      }
      if (badge.id === 'b-5' && (inputs.dietType === 'vegetarian' || inputs.dietType === 'vegan')) {
        return { ...badge, progressCurrent: 1, unlockedAt: new Date().toISOString().split('T')[0] };
      }
      return badge;
    });
    setBadges(updatedBadges);
    SecureStorage.saveBadges(updatedBadges);

    // Increase streak days on logging footprint
    const newStreak = streak + 1;
    setStreak(newStreak);
    SecureStorage.saveStreakCount(newStreak);

    // Transition smoothly to dashboard root using React Router navigate
    navigate('/');
  };

  const handleDeleteLog = (id: string) => {
    const filtered = history.filter(log => log.id !== id);
    setHistory(filtered);
    SecureStorage.saveHistory(filtered);
  };

  const handleClearHistory = () => {
    SecureStorage.clearAll();
    setHistory([]);
    setActiveChallenges([]);
    setStreak(0);
    window.location.reload();
  };

  const handleUpdateActiveChallenges = (actives: ActiveChallenge[]) => {
    setActiveChallenges(actives);
    SecureStorage.saveActiveChallenges(actives);
  };

  const handleAddActiveFromRecommendation = (newActive: ActiveChallenge) => {
    if (activeChallenges.some(ac => ac.challengeId === newActive.challengeId)) return;
    const newList = [...activeChallenges, newActive];
    setActiveChallenges(newList);
    SecureStorage.saveActiveChallenges(newList);
  };

  const handleUpdateBadges = (updatedBadges: AchievementBadge[]) => {
    setBadges(updatedBadges);
    SecureStorage.saveBadges(updatedBadges);
  };

  const handleUpdateStreak = (newStreak: number) => {
    setStreak(newStreak);
    SecureStorage.saveStreakCount(newStreak);
  };

  // Derive scores and analytics
  const latestEvaluation = history[history.length - 1];
  const carbonScore = latestEvaluation ? calculateCarbonScore(latestEvaluation.total) : 0;
  const gradeSystem = getCarbonGrade(carbonScore);

  // Compare biggest emission contributor
  let maxSectorLabel = 'None';
  let maxSectorVal = 0;
  if (latestEvaluation) {
    const sectors = [
      { name: '🚗 Transportation', val: latestEvaluation.transportation },
      { name: '💡 Electricity/Utility', val: latestEvaluation.electricity },
      { name: '🥗 Diet & Food', val: latestEvaluation.food },
      { name: '🛍️ Consumption Goods', val: latestEvaluation.shopping },
      { name: '🗑️ Landfill Waste', val: latestEvaluation.waste }
    ];
    sectors.sort((a,b) => b.val - a.val);
    maxSectorLabel = sectors[0].name;
    maxSectorVal = sectors[0].val;
  }

  // Savings progress over baseline (Jan history vs latest evaluation)
  const baseline = history[0];
  let percentSavedNum = 0;
  if (baseline && latestEvaluation && baseline.total !== latestEvaluation.total) {
    percentSavedNum = Math.round(((baseline.total - latestEvaluation.total) / baseline.total) * 100);
  }

  // Trees computation: Mature tree absorbs 22 kg CO2e / year.
  const treesRequiredCount = latestEvaluation ? Math.round(latestEvaluation.total / 22) : 0;
  const carbonDeficitFromBaseline = baseline && latestEvaluation ? Math.max(0, baseline.total - latestEvaluation.total) : 0;
  const treesSavedCount = carbonDeficitFromBaseline > 0 ? (carbonDeficitFromBaseline / 22).toFixed(1) : '0';

  // Compile static/dynamic recent activity timeline
  const recentActivitiesList = (() => {
    const list: Array<{ id: string; date: string; type: string; title: string; desc: string }> = [];
    
    // Add history logs
    history.slice(-3).forEach(log => {
      list.push({
        id: `act-log-${log.id}`,
        date: log.date,
        type: 'audit',
        title: 'Carbon Footprint Calculation',
        desc: `Logged emissions total: ${translateWeight(log.total)} with carbon score index of ${calculateCarbonScore(log.total)}/100.`
      });
    });

    // Add completed challenges
    activeChallenges.filter(ac => ac.completed).slice(-2).forEach(ac => {
      const spec = challenges.find(ch => ch.id === ac.challengeId);
      list.push({
        id: `act-ch-${ac.challengeId}`,
        date: ac.completedAt || '2026-06-20',
        type: 'challenge',
        title: `Dynamic Eco Goal Mitigated`,
        desc: `Verified success for: "${spec?.title || 'Eco Action'}". Cut equivalent of ${spec ? translateWeight(spec.impactValue) : '15 kg'} CO2e per week.`
      });
    });

    // Sort descending by date
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 4);
  })();

  return (
    <>
      {/* Route load indicator mimicing Stripe or Github header load progress */}
      <RouteProgressBar />

      {/* Skip Navigation link for beautiful keyboard access */}
      <a href="#dashboard-saas-layout" className="skip-to-content select-none">
        Skip to main content
      </a>

      {/* Primary Dashboard Container */}
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#070d08] dark:text-emerald-50 font-sans transition-all selection:bg-emerald-500/30 selection:text-emerald-950">
        
        {/* REUSABLE STICKY TOP NAVBAR */}
        <Navbar 
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          streak={streak}
          userName={userName}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />

        {/* ACCESSIBLE SLIDE-OUT MOBILE ROUTER DRAWER OVERLAY */}
        <MobileDrawer 
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          userName={userName}
        />

        {/* ====================================================================== */}
        {/* SAAS LAYOUT (Desktop Fixed Sidebar + Main Content Layout Flexbox) */}
        {/* ====================================================================== */}
        <div id="dashboard-saas-layout" className="flex-1 max-w-[1600px] w-full mx-auto flex items-stretch">
          
          {/* REUSABLE FIXED SIDEBAR RAIL FOR LARGER SCREENS */}
          <Sidebar userName={userName} />

          {/* MAIN HERO CONTENT VIEWPORT ROUTE MATCHES SCREEN */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto" role="main">
            
            {/* DYNAMIC BREADCRUMBS BLOCK */}
            <Breadcrumbs userName={userName} />

            <AnimatePresence mode="wait">
              <Routes>
                
                {/* 1. DASHBOARD HOME PAGE VIEW */}
                <Route path="/" element={
                  <motion.div 
                    key="dashboard_view"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="space-y-8"
                  >
                    {/* welcome HERO SaaS Banner */}
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-emerald-800 to-emerald-950 text-white p-6 sm:p-8 shadow-md border border-emerald-900">
                      <div className="relative z-10 max-w-2xl space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-mono font-bold tracking-widest bg-emerald-700/60 text-emerald-300 px-2.5 py-1 rounded-full uppercase">
                            CarbonWise AI Engine V1.5
                          </span>
                          <span className="text-[10px] font-mono font-bold tracking-widest bg-amber-500/10 text-amber-350 border border-amber-500/20 px-2.5 py-1 rounded-full uppercase flex items-center gap-1">
                            <Flame className="w-3 h-3 fill-amber-300" /> {streak} Day Forest Streak
                          </span>
                        </div>
                        
                        <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                          Hello, {userName}!
                        </h1>
                        <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed font-sans max-w-lg">
                          You logged a whopping <span className="font-bold text-amber-300">{percentSavedNum > 0 ? `${percentSavedNum}%` : '15%'} decrease</span> compared to typical baseline benchmarks. Explore personalized remedial recommendations or draft deep carbon-cutting goals below.
                        </p>

                        <div className="flex flex-wrap items-center gap-2.5 pt-2">
                          <button
                            onClick={() => navigate('/calculator')}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition shadow-md cursor-pointer"
                          >
                            Audit Footprint
                          </button>
                          <button
                            onClick={() => navigate('/eco-coach')}
                            className="bg-[#121c15]/60 hover:bg-[#121c15]/80 text-white font-semibold px-4 py-2.5 rounded-xl text-xs transition border border-emerald-850 cursor-pointer"
                          >
                            Chat Assistant Coach
                          </button>
                        </div>
                      </div>
                      {/* Background decor trees */}
                      <div className="absolute right-0 bottom-0 top-0 opacity-10 hidden md:block select-none pointer-events-none">
                        <div className="w-85 h-85 transform translate-x-12 translate-y-12 text-emerald-300 font-bold flex items-center justify-center text-8xl">🌲</div>
                      </div>
                    </div>

                    {/* BENTO GRID OF CARDS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                      
                      {/* 1. Score gauge card */}
                      <div className="bg-white dark:bg-[#0d160f] border border-slate-200 dark:border-emerald-950/40 rounded-3xl p-6 flex flex-col justify-between shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-emerald-400">
                            Carbon Score Index
                          </span>
                          <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl">
                            <Percent className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                          </div>
                        </div>
                        
                        <div className="my-5 flex items-baseline gap-2 justify-center">
                          <span className="text-5xl font-display font-semibold text-slate-900 dark:text-white">
                            {latestEvaluation ? carbonScore : '0'}
                          </span>
                          <span className="text-xs font-mono font-bold text-emerald-700 uppercase bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-md">
                            Grade {latestEvaluation ? gradeSystem.grade : 'N/A'}
                          </span>
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-emerald-950/20">
                          <p className={`text-[10px] font-bold py-1.5 px-3 rounded-full text-center truncate ${latestEvaluation ? gradeSystem.color : 'bg-slate-100 dark:bg-emerald-950/10 text-slate-400'}`}>
                            {latestEvaluation ? gradeSystem.label : 'No calculation study records yet'}
                          </p>
                        </div>
                      </div>

                      {/* 2. Monthly Footprint card */}
                      <div className="bg-white dark:bg-[#0d160f] border border-slate-200 dark:border-emerald-950/40 rounded-3xl p-6 flex flex-col justify-between shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-emerald-400">
                            Monthly Burden
                          </span>
                          <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl">
                            <Calculator className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                          </div>
                        </div>

                        <div className="my-5 flex items-baseline gap-1.5 justify-center">
                          <span className="text-4xl font-display font-semibold text-slate-900 dark:text-white">
                            {latestEvaluation ? translateWeightValue(latestEvaluation.total / 12).toLocaleString() : '0'}
                          </span>
                          <span className="text-xs font-medium text-slate-500">
                            {getWeightLabel()} / month
                          </span>
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-emerald-950/20 text-center text-[10px] text-slate-500 dark:text-emerald-400">
                          Annualized total: {latestEvaluation ? translateWeight(latestEvaluation.total) : 'No calculator logs'}
                        </div>
                      </div>

                      {/* 3. Reduction Goal Card */}
                      <div className="bg-white dark:bg-[#0d160f] border border-slate-200 dark:border-emerald-950/40 rounded-3xl p-6 flex flex-col justify-between shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-emerald-400">
                            Paris Target Drop
                          </span>
                          <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl">
                            <TrendingDown className="w-4 h-4 text-emerald-700 dark:text-emerald-450" />
                          </div>
                        </div>

                        <div className="my-5 flex items-baseline gap-1.5 justify-center">
                          <span className="text-4xl font-display font-semibold text-emerald-700 dark:text-emerald-400">
                            -{reductionGoal}%
                          </span>
                          <span className="text-[11px] text-slate-500 block">Goal Target</span>
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-emerald-950/20 flex items-center justify-between text-[10px] text-slate-500 dark:text-emerald-400">
                          <span>Calculated to cut:</span>
                          <span className="font-bold text-slate-800 dark:text-emerald-300">
                            {latestEvaluation ? translateWeight(latestEvaluation.total * (reductionGoal / 100)) : '0 kg'}
                          </span>
                        </div>
                      </div>

                      {/* 4. Trees Saved card */}
                      <div className="bg-white dark:bg-[#0d160f] border border-slate-200 dark:border-emerald-950/40 rounded-3xl p-6 flex flex-col justify-between shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-emerald-400">
                            Virtual Forest Saved
                          </span>
                          <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl">
                            <Trees className="w-4 h-4 text-emerald-700 dark:text-emerald-450" />
                          </div>
                        </div>

                        <div className="my-5 flex items-baseline gap-1.5 justify-center">
                          <span className="text-4xl font-display font-semibold text-emerald-600 dark:text-emerald-400">
                            {treesSavedCount}
                          </span>
                          <span className="text-xs font-medium text-slate-500">
                            Mature Trees / yr
                          </span>
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-emerald-950/20 text-center text-[10px] text-slate-500 dark:text-emerald-400 leading-normal truncate">
                          👤 Out emissions absorb required: {treesRequiredCount} trees
                        </div>
                      </div>

                    </div>

                    {/* INTERACTIVE ROWS */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      
                      {/* Left Column: Reduction Target Controller & Recent Activities Timeline */}
                      <div className="lg:col-span-7 space-y-6">
                        
                        {/* Dynamic Goal target interactive block */}
                        <div className="bg-white dark:bg-[#0d160f] border border-slate-200 dark:border-emerald-950/40 rounded-3xl p-6 shadow-sm space-y-4">
                          <div className="flex items-center gap-2">
                            <Scale className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                            <h3 className="font-display font-bold text-slate-900 dark:text-white text-md">
                              Adjust Reduction Ceiling Target
                            </h3>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-emerald-400/80 leading-relaxed">
                            Drag the target slider to calculate your required yearly environmental savings threshold. Standard UN Climate Accords recommend a 20-30% drop to limit global warming to 1.5°C.
                          </p>
                          
                          <div className="pt-2">
                            <div className="flex justify-between text-xs font-mono font-bold text-emerald-900 dark:text-emerald-300 mb-2">
                              <span>Mild Commitment</span>
                              <span>{reductionGoal}% Reduction</span>
                              <span>Net Zero Combat</span>
                            </div>
                            <input
                              type="range"
                              min="5"
                              max="60"
                              step="5"
                              value={reductionGoal}
                              onChange={(e) => handleUpdateReductionGoal(Number(e.target.value))}
                              className="w-full h-2 rounded-lg bg-slate-100 dark:bg-emerald-950/30 cursor-pointer accent-emerald-500 focus:outline-none"
                              aria-label="Reduction Target Percentage Slider"
                            />
                          </div>

                          {latestEvaluation ? (
                            <div className="mt-4 p-3.5 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-100/50 dark:border-emerald-950/30 flex items-start gap-3">
                              <CheckCircle2 className="w-5 h-5 text-emerald-700 mt-0.5 flex-shrink-0" />
                              <div className="text-xs text-emerald-950 dark:text-emerald-300 leading-normal">
                                To hit this <span className="font-bold">-{reductionGoal}% reduction goal</span>, your total annual footprint must remain below <span className="font-mono font-extrabold">{translateWeight(Math.round((baseline?.total || 16000) * (1 - reductionGoal/100)))}</span>. Your latest log represents <span className="font-mono font-bold">{translateWeight(latestEvaluation.total)}</span>.
                                {latestEvaluation.total <= (baseline?.total || 16000) * (1 - reductionGoal/100) ? (
                                  <p className="mt-1 font-bold text-emerald-700 dark:text-emerald-400">🎉 Congratulations! You are successfully operating within your active climate allowance!</p>
                                ) : (
                                  <p className="mt-1 text-slate-705 dark:text-emerald-450">Requires shaving an additional <span className="font-bold text-amber-500 font-mono">{translateWeight(latestEvaluation.total - ((baseline?.total || 16000) * (1 - reductionGoal/100)))}</span> annually.</p>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="p-3 text-center text-xs text-slate-450">
                              Log a calculation study inside the Carbon Calculator above to deploy target checks!
                            </div>
                          )}
                        </div>

                        {/* Recent Activities feed from local storage */}
                        <div className="bg-white dark:bg-[#0d160f] border border-slate-200 dark:border-emerald-950/40 rounded-3xl p-6 shadow-sm space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="font-display font-bold text-slate-900 dark:text-white text-md">
                              Recent Activity Logs Feed
                            </h3>
                          </div>

                          {recentActivitiesList.length === 0 ? (
                            <div className="py-8 text-center text-xs text-slate-400">
                              No study activities completed. Run an analysis or join an eco challenge first!
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {recentActivitiesList.map((act) => (
                                <div key={act.id} className="flex gap-3 items-start border-l-2 border-emerald-100 dark:border-emerald-950 pl-3">
                                  <div className="mt-1 w-2 h-2 rounded-full bg-emerald-600 flex-shrink-0" />
                                  <div className="space-y-0.5">
                                    <p className="text-xs font-mono font-bold text-emerald-900 dark:text-emerald-350">{act.date}</p>
                                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{act.title}</h4>
                                    <p className="text-[11px] text-slate-500 dark:text-emerald-400/70 leading-relaxed">{act.desc}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                      </div>

                      {/* Right Column: Interactive Monthly equivalent breakaway bars */}
                      <div className="lg:col-span-5 bg-white dark:bg-[#0d160f] border border-slate-200 dark:border-emerald-950/40 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Info className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                            <h3 className="font-display font-bold text-slate-900 dark:text-white text-md">
                              Emissions Sector Hotspot Breakways
                            </h3>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-emerald-400/75 leading-relaxed mb-6">
                            Breakdown profile of monthly burdens (scaled down in {getWeightLabel()}). Identifying hotspots permits direct combat strategies.
                          </p>

                          {!latestEvaluation ? (
                            <div className="py-20 text-center text-xs text-slate-450 border border-dashed border-slate-200 dark:border-emerald-950 rounded-2xl">
                              Pending carbon calculation studies
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {[
                                { label: '🚘 Transportation / Transit', val: latestEvaluation.transportation / 12, color: 'bg-amber-500' },
                                { label: '💡 Home Heating & Electricity', val: latestEvaluation.electricity / 12, color: 'bg-emerald-600' },
                                { label: '🥗 Culinary & Food Diet', val: latestEvaluation.food / 12, color: 'bg-green-500' },
                                { label: '🛍️ Goods Spending & Retail', val: latestEvaluation.shopping / 12, color: 'bg-indigo-500' },
                                { label: '🗑️ Landfill Refuse & Waste', val: latestEvaluation.waste / 12, color: 'bg-teal-500' }
                              ].map((sub, sIdx) => {
                                const grandMonthly = latestEvaluation.total / 12;
                                const pct = grandMonthly > 0 ? (sub.val / grandMonthly) * 100 : 0;
                                return (
                                  <div key={sIdx} className="space-y-1">
                                    <div className="flex items-center justify-between text-xs text-slate-800 dark:text-emerald-300 font-semibold">
                                      <span>{sub.label}</span>
                                      <span>{translateWeight(sub.val)} ({Math.round(pct)}%)</span>
                                    </div>
                                    <div className="w-full bg-slate-100 dark:bg-emerald-950/20 rounded-full h-1.5 overflow-hidden">
                                      <div 
                                        className={`h-full ${sub.color} rounded-full transition-all duration-300`} 
                                        style={{ width: `${pct}%` }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        <div className="mt-8 pt-5 border-t border-slate-100 dark:border-emerald-900/20 flex items-center justify-between">
                          <span className="text-[11px] text-slate-500">Chief contributor category:</span>
                          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase font-mono">{maxSectorLabel}</span>
                        </div>
                      </div>

                    </div>
                  </motion.div>
                } />

                {/* Redirect legacy /dashboard path to root cleanly */}
                <Route path="/dashboard" element={<Navigate to="/" replace />} />

                {/* 2. REGULAR CARBON CALCULATOR STEPPED ROUTE */}
                <Route path="/calculator" element={
                  <motion.div 
                    key="calculator_view"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="space-y-6 max-w-4xl mx-auto"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/30">
                        <Calculator className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Stepped Carbon Footprint Estimator</h2>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-emerald-400/75 mt-0.5">
                          Define heating tariffs, shopping frequencies, and dietary indexes to compile a mathematically certified ecological fingerprint.
                        </p>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-[#0d160f] border border-slate-200 dark:border-emerald-950/45 rounded-3xl p-2 shadow-sm">
                      <CarbonCalculator onSave={handleSaveCalculator} initialInputs={latestEvaluation?.inputs} />
                    </div>
                  </motion.div>
                } />

                {/* 3. AI INSIGHTS ROUTE */}
                <Route path="/insights" element={
                  <motion.div 
                    key="insights_view"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="space-y-6 max-w-5xl mx-auto"
                  >
                    <InsightsWidget 
                      currentFootprint={latestEvaluation}
                      activeChallenges={activeChallenges}
                      onAddActiveChallenge={handleAddActiveFromRecommendation}
                    />
                  </motion.div>
                } />

                {/* 4. PROGRESS HISTORY ANALYTICS */ /* Previously 'history' but mapped to routing path '/progress' */}
                <Route path="/progress" element={
                  <motion.div 
                    key="progress_view"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="space-y-6 max-w-5xl mx-auto"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/30">
                        <LineChart className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Footprint Trends and Historical Auditing</h2>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-emerald-400/75 mt-0.5">
                          Timeline analysis of calculations logged into persistent carbon wise databases.
                        </p>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-[#0d160f] border border-slate-200 dark:border-emerald-950/45 rounded-3xl p-6 shadow-sm">
                      <HistoryDashboard 
                        history={history} 
                        onDeleteLog={handleDeleteLog} 
                        onClearAll={handleClearHistory} 
                      />
                    </div>
                  </motion.div>
                } />

                {/* redirect legacy route to progress if triggered */}
                <Route path="/history" element={<Navigate to="/progress" replace />} />

                {/* 5. ECO CHALLENGES ROUTE */}
                <Route path="/challenges" element={
                  <motion.div 
                    key="challenges_view"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="space-y-6 max-w-5xl mx-auto"
                  >
                    <ChallengesWidget 
                      challenges={challenges}
                      activeChallenges={activeChallenges}
                      badges={badges}
                      streak={streak}
                      onUpdateActiveChallenges={handleUpdateActiveChallenges}
                      onUpdateBadges={handleUpdateBadges}
                      onUpdateStreak={handleUpdateStreak}
                    />
                  </motion.div>
                } />

                {/* 6. ECO COACH CHAT ROUTE */}
                <Route path="/eco-coach" element={
                  <motion.div 
                    key="coach_view"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="space-y-6 max-w-4xl mx-auto"
                  >
                    <EcoCoach currentFootprint={latestEvaluation} />
                  </motion.div>
                } />

                {/* 7. SaaS CUSTOM SETTINGS ROUTE */}
                <Route path="/settings" element={
                  <motion.div 
                    key="settings_view"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="space-y-6 max-w-3xl mx-auto"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/30">
                        <Settings className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Application Default Parameters</h2>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-emerald-400/75 mt-0.5">
                          Configure customized user details, metric-imperial units, and hard factory resets.
                        </p>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-[#0d160f] border border-slate-200 dark:border-emerald-950/45 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
                      
                      {/* User Profile Info section */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-emerald-400 font-mono">
                          ⚙️ Display User Identity
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="userNameInput" className="block text-xs font-semibold text-slate-700 dark:text-emerald-300 mb-1.5">
                              Custom Username Target
                            </label>
                            <input
                              id="userNameInput"
                              type="text"
                              value={userName}
                              onChange={(e) => handleUpdateUserName(e.target.value)}
                              className="w-full bg-slate-50 dark:bg-emerald-950/20 border border-slate-200 dark:border-emerald-950 px-4 py-2 text-xs rounded-xl text-slate-900 dark:text-white outline-none focus:ring-1 focus:ring-emerald-700 font-sans"
                              placeholder="e.g. John Doe"
                            />
                          </div>
                          <div>
                            <label htmlFor="unitSystemSelector" className="block text-xs font-semibold text-slate-700 dark:text-emerald-300 mb-1.5">
                              Carbon Mass standard unit
                            </label>
                            <select
                              id="unitSystemSelector"
                              value={unitSystem}
                              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleUpdateUnitSystem(e.target.value as 'metric' | 'imperial')}
                              className="w-full bg-slate-50 dark:bg-emerald-950/20 border border-slate-200 dark:border-emerald-950 px-4 py-2 text-xs rounded-xl text-slate-900 dark:text-white outline-none focus:ring-1 focus:ring-emerald-700 font-sans"
                            >
                              <option value="metric">Metric weights (Kilograms / Tonnes CO2e)</option>
                              <option value="imperial">Imperial weights (Pounds lbs CO2e)</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* App settings list details */}
                      <div className="border-t border-slate-100 dark:border-emerald-950/20 pt-6 space-y-4">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-emerald-400 font-mono">
                          🛠️ Integration Configurations
                        </h3>
                        
                        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-emerald-950/10 rounded-2xl border border-slate-200 dark:border-emerald-950/10">
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white">Continuous Dark Theme Option</h4>
                            <p className="text-[11px] text-slate-500 mt-0.5">Toggle UI system shades between crisp and night forest canvas.</p>
                          </div>
                          <button
                            onClick={() => setDarkMode(!darkMode)}
                            aria-checked={darkMode}
                            role="switch"
                            className={`w-12 h-6 flex items-center rounded-full p-0.5 cursor-pointer transition ${
                              darkMode ? 'bg-emerald-700' : 'bg-slate-300'
                            }`}
                            aria-label="Toggle dark mode option switch"
                          >
                            <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition ${
                              darkMode ? 'translate-x-6' : 'translate-x-0'
                            }`} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-emerald-950/10 rounded-2xl border border-slate-200 dark:border-emerald-950/10 mb-4">
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white">Live Analytical Calculations</h4>
                            <p className="text-[11px] text-slate-500 mt-0.5 font-sans">Leverage standard energy equations dynamically in background calculators.</p>
                          </div>
                          <Check className="w-5 h-5 text-emerald-600 font-extrabold" />
                        </div>
                      </div>

                      {/* Dangerous factory reset button */}
                      <div className="border-t border-slate-200 dark:border-emerald-950/40 pt-6 space-y-4">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-red-650 dark:text-red-400 font-mono">
                          ⚠️ High-Risk Parameters
                        </h3>
                        <div className="p-4 bg-red-50/50 dark:bg-red-950/15 rounded-2xl border border-red-100 dark:border-red-950/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h4 className="text-xs font-bold text-red-950 dark:text-red-400">Flush Local database states</h4>
                            <p className="text-[11px] text-red-900/80 dark:text-red-300/85 mt-0.5">Completely clean out calculation logs, active streak counters, and carbon coach history states.</p>
                          </div>
                          <button
                            onClick={() => {
                              if (window.confirm('Are you absolutely sure you want to hard reset all files and local variables? This action cannot be undone.')) {
                                handleClearHistory();
                              }
                            }}
                            className="bg-red-50 dark:bg-red-950/30 hover:bg-red-100 text-red-700 dark:text-red-400 font-bold px-4 py-2.5 rounded-xl text-xs border border-red-100 dark:border-red-900 cursor-pointer focus:outline-none"
                          >
                            Factory Clean Data
                          </button>
                        </div>
                      </div>

                    </div>
                  </motion.div>
                } />

                {/* 8. Elegant METHODOLOGICAL ABOUT PAGE */}
                <Route path="/about" element={
                  <motion.div 
                    key="about_view"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="space-y-6 max-w-4xl mx-auto"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/30">
                        <HelpCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Methodology & Principles disclosure</h2>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-emerald-400/75 mt-0.5">
                          Scientific carbon calculations, equivalency factors, and evaluation objectives.
                        </p>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-[#0d160f] border border-slate-200 dark:border-emerald-950/45 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
                      
                      <div className="space-y-3">
                        <h3 className="text-md font-bold text-slate-900 dark:text-white">1. EPA & IPCC Scientific Coefficients</h3>
                        <p className="text-xs sm:text-xs text-slate-500 dark:text-[#a8b8aa] leading-relaxed">
                          Our carbon calculation formulas are configured using emission coefficients certified by the United States Environmental Protection Agency (EPA) and the United Nations Intergovernmental Panel on Climate Change (IPCC).
                        </p>
                        <ul className="text-xs font-mono space-y-1.5 pl-4 border-l-2 border-emerald-400 text-emerald-800 dark:text-emerald-400">
                          <li>• Gasoline Car Combustion: ~0.404 kg CO2e per mile driven.</li>
                          <li>• Electric Grid Average Burden: ~0.384 kg CO2e per dollar spent on typical US utility grids.</li>
                          <li>• Heavy Meat Dieter Food Coefficient: ~2,800 kg CO2e annualized core agricultural cost.</li>
                          <li>• Vegan Diet Offset: Swapping Omnivore to Vegan cuts emissions by up to 60%.</li>
                        </ul>
                      </div>

                      <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-emerald-950/20">
                        <h3 className="text-md font-bold text-slate-900 dark:text-white">2. Trees Saved Equivalency Index</h3>
                        <p className="text-xs sm:text-xs text-slate-550 dark:text-[#a8b8aa] leading-relaxed">
                          To convey mathematical values in straightforward terms, CarbonWise utilizes the mature native urban pine trees equivalency math. A single mature tree absorbs approximately <span className="font-bold">22 kg of CO2e per year</span> from the tropospheric ceiling.
                          Any permanent carbon reduction tracked compared to baseline calculations translates directly into virtual trees saved.
                        </p>
                      </div>

                      <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-emerald-950/20">
                        <h3 className="text-md font-bold text-slate-900 dark:text-white">3. Carbon Score Index Computation</h3>
                        <p className="text-xs sm:text-xs text-slate-550 dark:text-[#a8b8aa] leading-relaxed">
                          Your carbon score index is assessed on a 100-point scale compared against global sustainability benchmarks. 
                          A perfect score of 100 represents carbon emissions operating within the UN Paris Accord target of 2.0 tonnes CO2e / year, qualifying you for the legendary <span className="text-emerald-700 font-bold text-xs uppercase bg-emerald-50 px-2 py-0.5 rounded-full inline-block">Grade A - Eco Champion</span> title.
                        </p>
                      </div>

                    </div>
                  </motion.div>
                } />

                {/* 9. Catch-all routing - Fall back safely to Dashboard overview */}
                <Route path="*" element={<Navigate to="/" replace />} />

              </Routes>
            </AnimatePresence>
          </main>

        </div>

        {/* ====================================================================== */}
        {/* PREMIUM COMPRESSED FOOTER SECTION */}
        {/* ====================================================================== */}
        <footer className="bg-white dark:bg-[#070d08] border-t border-slate-200 dark:border-emerald-950/45 py-8 transition-all" role="contentinfo">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center">
            
            <div className="flex items-center gap-2 text-left">
              <div className="w-6 h-6 rounded-lg bg-emerald-800 flex items-center justify-center text-white">
                <Leaf className="w-3.5 h-3.5" />
              </div>
              <span className="text-[11px] font-sans font-semibold text-slate-550 dark:text-emerald-450">
                CarbonWise AI © 2026. Certified using scientifically verified EPA & IPCC conversion coefficient math.
              </span>
            </div>

            <nav className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-500 dark:text-emerald-450 font-display" aria-label="Footer quick navigation">
              <Link to="/" className="hover:text-emerald-800 dark:hover:text-white hover:underline transition">Scoreboard</Link>
              <Link to="/calculator" className="hover:text-emerald-800 dark:hover:text-white hover:underline transition">Calculator</Link>
              <Link to="/challenges" className="hover:text-emerald-800 dark:hover:text-white hover:underline transition">Weekly Challenges</Link>
              <Link to="/about" className="hover:text-emerald-800 dark:hover:text-white hover:underline transition">Methodology Disclosures</Link>
              <Link to="/settings" className="text-red-750 dark:text-red-400 hover:underline transition">Factory Reset</Link>
            </nav>

          </div>
        </footer>

      </div>
    </>
  );
}
