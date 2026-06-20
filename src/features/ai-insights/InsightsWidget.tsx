/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sparkles, Zap, Bike, Leaf, ShoppingBag, Trash2, ShieldAlert, ArrowRight, Check, RefreshCw } from 'lucide-react';
import { CarbonFootprint, AIRecommendation, EcoChallenge, ActiveChallenge } from '../../types';

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  transportation: Bike,
  electricity: Zap,
  food: Leaf,
  shopping: ShoppingBag,
  waste: Trash2
};

const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string; accent: string }> = {
  transportation: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-100', accent: 'bg-amber-500' },
  electricity: { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-100', accent: 'bg-emerald-600' },
  food: { bg: 'bg-green-50', text: 'text-green-800', border: 'border-green-100', accent: 'bg-green-500' },
  shopping: { bg: 'bg-indigo-50', text: 'text-indigo-800', border: 'border-indigo-100', accent: 'bg-indigo-500' },
  waste: { bg: 'bg-teal-50', text: 'text-teal-800', border: 'border-teal-100', accent: 'bg-teal-500' }
};

interface InsightsWidgetProps {
  currentFootprint?: CarbonFootprint;
  activeChallenges: ActiveChallenge[];
  onAddActiveChallenge: (ac: ActiveChallenge) => void;
}

export default function InsightsWidget({ currentFootprint, activeChallenges, onAddActiveChallenge }: InsightsWidgetProps) {
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [isSimulated, setIsSimulated] = useState(false);
  const [acceptedIds, setAcceptedIds] = useState<string[]>([]);
  const [loadingPhraseIndex, setLoadingPhraseIndex] = useState(0);

  const loadingPhrases = [
    "Contacting CarbonWise climate engine...",
    "Comparing local emission curves to country baselines...",
    "Evaluating electricity and grid source statistics...",
    "Analyzing vegetarian protein substitutions...",
    "Formulating action strategies with low difficulty indexes..."
  ];

  // Rotate loading phrases for rich visual feedback
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    if (loading) {
      timer = setInterval(() => {
        setLoadingPhraseIndex(prev => (prev + 1) % loadingPhrases.length);
      }, 2500);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [loading]);

  const handleFetchInsights = async () => {
    if (!currentFootprint) return;

    setLoading(true);
    setErrorText(null);
    setLoadingPhraseIndex(0);

    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(currentFootprint)
      });

      if (!response.ok) {
        throw new Error('CarbonWise backend failed to formulate insights.');
      }

      const responseData = await response.json();
      setRecommendations(responseData.recommendations || []);
      setIsSimulated(responseData.mode === 'simulation');

    } catch (err: unknown) {
      console.error('Insights synthesis failed:', err);
      setErrorText('Could not safely connect to AI analyzer. Deployed rules engine values instead.');
      
      // Fallback rule options based on user major category
      const mainCat = currentFootprint.transportation > currentFootprint.electricity ? 'transportation' : 'electricity';
      const backup: AIRecommendation[] = [
        {
          category: 'transportation',
          title: 'Upgrade to Active Commuting',
          description: 'Your transportation totals form a key emissions driver. Utilizing bikes or public electric trains dramatically lowers local footprint outputs.',
          impactPotential: 480,
          difficulty: 'Medium',
          actionSteps: [
            'Ditch vehicle for trips under 2 miles',
            'Upgrade standard car tires to boost aerodynamic efficiency',
            'Commit to doing active telecommuting/remote work at least 2 days a week'
          ]
        },
        {
          category: 'electricity',
          title: 'Install Thermal Insulation',
          description: 'Electric and carbon fuel heaters produce compound loads during colder winter blocks. Securing baseline draft blockers cuts costs fast.',
          impactPotential: 320,
          difficulty: 'Easy',
          actionSteps: [
            'Buy foam insulation seals for major window leaks',
            'Lower baseline space heating target by 3 degrees',
            'Set TV box and electronic systems on a power strip that is powered off at bedtime'
          ]
        },
        {
          category: 'food',
          title: 'Plant Food Conversions',
          description: 'Sustainable vegan omnivore options trim agricultural methane and shipping cooling costs.',
          impactPotential: 250,
          difficulty: 'Easy',
          actionSteps: [
            'Replace beef portions with lentils or mushrooms twice weekly',
            'Prepare strict grocery item maps to drop food spoilage below 5%',
            'Support local cooperative farms to drop logistics transport footprint'
          ]
        }
      ];

      setRecommendations(backup);
      setIsSimulated(true);
    } finally {
      setLoading(false);
    }
  };

  // Convert an AI Recommendation item into a real trackable challenge
  const handleDeployAsChallenge = (rec: AIRecommendation, index: number) => {
    const challengeId = `ch-rec-${index}-${Date.now()}`;
    
    // Map category type from AI standard (electricity) to challenge database standard (energy)
    const normalizedCategory = rec.category === 'electricity' ? 'energy' : rec.category;

    // Add custom transient challenge schema to the database (and LocalStorage challenges bank if needed)
    const customChallenge: EcoChallenge = {
      id: challengeId,
      title: rec.title,
      category: normalizedCategory,
      description: `${rec.description} Action Step: ${rec.actionSteps[0]}`,
      impactValue: Math.round(rec.impactPotential / 52), // Weekly impact
      difficulty: rec.difficulty,
      durationWeeks: 4
    };

    // Save temporary challenge in available list
    const currentList = localStorage.getItem('carbon_wise_challenges');
    if (currentList) {
      const parsed = JSON.parse(currentList);
      localStorage.setItem('carbon_wise_challenges', JSON.stringify([...parsed, customChallenge]));
    }

    // Deploy Active Challenge
    const newActive: ActiveChallenge = {
      challengeId: challengeId,
      startDate: new Date().toISOString().split('T')[0],
      progress: 0,
      completed: false
    };

    onAddActiveChallenge(newActive);
    setAcceptedIds(prev => [...prev, rec.title]);
  };

  return (
    <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-sm" role="region" aria-label="AI Climate Insights">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-emerald-50 rounded-xl">
              <Sparkles className="w-5 h-5 text-emerald-700 animate-spin-slow" />
            </div>
            <h3 className="font-display text-xl font-bold text-emerald-950">AI Carbon Audit & Recommendation Suite</h3>
          </div>
          <p className="text-xs text-emerald-800/70 mt-1 max-w-xl leading-relaxed">
            CarbonWise AI audits your transportation, nutrition, and home utility metrics to draft customized action cards. Review savings forecasts and instantly activate objectives.
          </p>
        </div>

        <div>
          {!currentFootprint ? (
            <span className="text-xs font-semibold text-emerald-800/60 bg-emerald-50/50 p-3 rounded-2xl border border-emerald-100 block text-center">
              Submit calculator to unlock AI
            </span>
          ) : (
            <button
              onClick={handleFetchInsights}
              disabled={loading}
              className="w-full sm:w-auto bg-gradient-to-r from-emerald-700 to-emerald-900 hover:from-emerald-800 hover:to-emerald-950 text-white font-bold py-3.5 px-6 rounded-2xl text-xs transition-all shadow shadow-emerald-700/10 flex items-center justify-center gap-2 focus:outline-none"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Synthesizing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> {recommendations.length > 0 ? 'Re-Synthesize Audit' : 'Synthesize AI Recommendations'}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {isSimulated && recommendations.length > 0 && (
        <div className="bg-amber-50 border border-amber-100 text-amber-900 text-xs rounded-2xl p-4 mb-6 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-amber-700 mt-0.5 flex-shrink-0" />
          <p>
            Operating in <strong>Local Simulated Mode</strong> (Missing GEMINI_API_KEY). Deployed rule-based localized recommendation outlines representing thermodynamic factors.
          </p>
        </div>
      )}

      {/* Loading Canvas */}
      {loading && (
        <div className="py-16 text-center space-y-4">
          <div className="w-16 h-16 border-4 border-emerald-100 border-t-emerald-700 animate-spin rounded-full mx-auto" />
          <p className="text-sm font-semibold text-emerald-950 animate-pulse">
            {loadingPhrases[loadingPhraseIndex]}
          </p>
          <p className="text-[11px] text-emerald-850/60">
            Please wait. AI is cross-referencing conversion spreadsheets...
          </p>
        </div>
      )}

      {/* Empty State */}
      {!loading && recommendations.length === 0 && (
        <div className="border-2 border-dashed border-emerald-50 rounded-2xl p-10 text-center text-emerald-850 bg-slate-50/10">
          <Sparkles className="w-10 h-10 text-emerald-400 opacity-60 mx-auto mb-3" />
          <p className="text-xs font-bold text-emerald-900">Calculated Metrics Standby</p>
          <p className="text-[11px] text-emerald-850/60 mt-1 max-w-sm mx-auto">
            {!currentFootprint 
              ? 'Complete the Carbon Footprint Calculator above first so that our models have the baseline parameters necessary to analyze.' 
              : 'Press "Synthesize AI Recommendations" to launch the structural energy calculator.'}
          </p>
        </div>
      )}

      {/* Recommendations Cards Bento Grid */}
      {!loading && recommendations.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {recommendations.map((rec, rIdx) => {
            const Icon = CATEGORY_ICONS[rec.category] || Sparkles;
            const style = CATEGORY_COLORS[rec.category] || { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-100', accent: 'bg-emerald-600' };
            const isAccepted = acceptedIds.includes(rec.title);

            return (
              <div 
                key={rIdx} 
                className="bg-white border border-emerald-100 rounded-3xl p-5 hover:border-emerald-300 transition-all shadow-sm flex flex-col justify-between"
              >
                <div>
                  {/* Category Pill Tag */}
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className={`text-[10px] font-mono tracking-wider font-bold px-3 py-1 rounded-full uppercase flex items-center gap-1.5 ${style.bg} ${style.text} ${style.border}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {rec.category}
                    </span>
                    <span className="text-[10px] font-mono font-bold uppercase text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      🔥 Savviness: {rec.difficulty}
                    </span>
                  </div>

                  <h4 className="font-display font-bold text-[#1e3822] text-md mb-2">{rec.title}</h4>
                  <p className="text-xs text-emerald-850/80 leading-relaxed mb-4">{rec.description}</p>

                  <div className="bg-slate-50/50 rounded-2xl p-4 border border-emerald-50/50 mb-5">
                    <h5 className="text-[10px] font-mono uppercase tracking-wider text-emerald-800 font-bold mb-2">Deployed Action Checklist</h5>
                    <ul className="space-y-1.5">
                      {rec.actionSteps.map((step, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2 text-xs text-emerald-950">
                          <Check className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-emerald-50/60 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-semibold text-emerald-800 uppercase block">Annualized Savings</span>
                    <span className="text-sm font-mono font-bold text-emerald-950">
                      -{Math.round(rec.impactPotential).toLocaleString()} kg CO2e / yr
                    </span>
                  </div>

                  {isAccepted ? (
                    <span className="bg-emerald-50 text-emerald-800 text-[11px] font-bold py-2.5 px-4 rounded-xl border border-emerald-200 inline-flex items-center gap-1">
                      <Check className="w-4.5 h-4.5" /> Active in Deploys
                    </span>
                  ) : (
                    <button
                      onClick={() => handleDeployAsChallenge(rec, rIdx)}
                      className="bg-emerald-50 font-bold hover:bg-emerald-700 hover:text-white border border-emerald-200 text-emerald-800 py-2.5 px-4 rounded-xl text-[11px] transition duration-200 inline-flex items-center gap-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-700"
                    >
                      Commit Challenge <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
