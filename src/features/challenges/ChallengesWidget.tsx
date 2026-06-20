/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Flame, Award, CheckCircle2, Lock, Plus, Globe, 
  Leaf, Zap, Bike, ShoppingBag, Trash2, Shield 
} from 'lucide-react';
import { EcoChallenge, ActiveChallenge, AchievementBadge } from '../../types';
import { SecureStorage } from '../../utils/storage';

// Map icon strings cleanly to Lucide components safely
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Calculator: Globe,
  Bike: Bike,
  Zap: Zap,
  Award: Award,
  Leaf: Leaf,
  ShoppingBag: ShoppingBag,
  Trash: Trash2,
  Lock: Lock
};

interface ChallengesWidgetProps {
  challenges: EcoChallenge[];
  activeChallenges: ActiveChallenge[];
  badges: AchievementBadge[];
  streak: number;
  onUpdateActiveChallenges: (actives: ActiveChallenge[]) => void;
  onUpdateBadges: (b: AchievementBadge[]) => void;
  onUpdateStreak: (s: number) => void;
}

export default function ChallengesWidget({
  challenges,
  activeChallenges,
  badges,
  streak,
  onUpdateActiveChallenges,
  onUpdateBadges,
  onUpdateStreak
}: ChallengesWidgetProps) {
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customImpact, setCustomImpact] = useState(15);
  const [customCategory, setCustomCategory] = useState<'transportation' | 'energy' | 'food' | 'shopping' | 'waste'>('energy');

  // Handle joining a challenge
  const handleJoinChallenge = (challengeId: string) => {
    if (activeChallenges.some(ac => ac.challengeId === challengeId)) return;
    const newActive: ActiveChallenge = {
      challengeId,
      startDate: new Date().toISOString().split('T')[0],
      progress: 0,
      completed: false
    };
    onUpdateActiveChallenges([...activeChallenges, newActive]);
  };

  // Handle advancing a milestone or marking a challenge complete
  const handleCompleteChallenge = (challengeId: string) => {
    let bonusStreak = false;
    const updated = activeChallenges.map(ac => {
      if (ac.challengeId === challengeId) {
        bonusStreak = true;
        return {
          ...ac,
          progress: 100,
          completed: true,
          completedAt: new Date().toISOString().split('T')[0]
        };
      }
      return ac;
    });

    onUpdateActiveChallenges(updated);

    if (bonusStreak) {
      // Increment continuous streak
      onUpdateStreak(streak + 1);

      // Increment badges progress if relevant
      const joinedAndCompletedCount = updated.filter(u => u.completed).length;
      const updatedBadges = badges.map(badge => {
        if (badge.id === 'b-4') { // Eco Warrior needs 3 completes
          const max = badge.progressMax || 3;
          const current = Math.min(max, joinedAndCompletedCount);
          return {
            ...badge,
            progressCurrent: current,
            unlockedAt: current >= max ? new Date().toISOString().split('T')[0] : badge.unlockedAt
          };
        }
        return badge;
      });
      onUpdateBadges(updatedBadges);
    }
  };

  // Add custom challenge creation
  const handleCreateCustomChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    const newId = `ch-custom-${Date.now()}`;
    const newChallenge: EcoChallenge = {
      id: newId,
      title: customTitle,
      category: customCategory,
      description: `User custom task: ${customTitle}`,
      impactValue: Number(customImpact),
      difficulty: 'Medium',
      durationWeeks: 1,
      isCustom: true
    };

    const allChallenges = SecureStorage.getChallenges();
    SecureStorage.saveChallenges([...allChallenges, newChallenge]);

    // Automatically join the custom challenge
    const newActive: ActiveChallenge = {
      challengeId: newId,
      startDate: new Date().toISOString().split('T')[0],
      progress: 0,
      completed: false
    };

    onUpdateActiveChallenges([...activeChallenges, newActive]);

    // Reset fields
    setCustomTitle('');
    setShowAddCustom(false);
  };

  const activeIds = activeChallenges.map(ac => ac.challengeId);
  const inactiveChallenges = challenges.filter(ch => !activeIds.includes(ch.id));

  return (
    <div className="space-y-8" role="region" aria-label="Eco Challenges and Streaks">
      {/* Top Banner metrics: Streak and Custom Challenge Triggers */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        <div className="md:col-span-4 bg-gradient-to-br from-emerald-800 to-emerald-950 text-white rounded-3xl p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-widest text-emerald-300">Sustainability Streak</h4>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-display font-medium">{streak}</span>
              <span className="text-sm font-semibold text-emerald-200">Days Active</span>
            </div>
            <p className="text-xs text-emerald-100/70">Complete actions daily to fuel your forest streak!</p>
          </div>
          <div className="p-4 bg-emerald-500/10 rounded-full border border-emerald-500/20">
            <Flame className="w-12 h-12 text-amber-400 fill-amber-400 animate-pulse" />
          </div>
        </div>

        <div className="md:col-span-8 bg-emerald-50/50 border border-emerald-100 rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="font-display text-lg font-semibold text-emerald-950">Draft Custom Ecogoals</h4>
              <p className="text-xs text-emerald-800/70 mt-1">Devise a bespoke personal climate commitment to reduce localized emission habits.</p>
            </div>
            {!showAddCustom && (
              <button 
                onClick={() => setShowAddCustom(true)}
                className="flex items-center gap-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-950 px-3.5 py-1.5 rounded-full text-xs font-semibold transition"
              >
                <Plus className="w-4 h-4 shadow-sm" /> Draft Goal
              </button>
            )}
          </div>

          {showAddCustom ? (
            <form onSubmit={handleCreateCustomChallenge} className="mt-4 space-y-3 bg-white p-4 rounded-2xl border border-emerald-100 shadow-sm transition">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-bold text-emerald-950 uppercase block mb-1">Weekly Commitment Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Take bike to gym instead of SUV"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="w-full bg-emerald-50/50 border border-emerald-100 rounded-xl px-3 py-2 text-xs text-emerald-900 outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-emerald-950 uppercase block mb-1">Category</label>
                  <select
                    value={customCategory}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setCustomCategory(e.target.value as 'transportation' | 'energy' | 'food' | 'shopping' | 'waste')}
                    className="w-full bg-emerald-50/50 border border-emerald-100 rounded-xl px-3 py-2 text-xs text-emerald-900 outline-none focus:ring-1 focus:ring-emerald-700"
                  >
                    <option value="transportation">Transportation</option>
                    <option value="energy">Energy</option>
                    <option value="food">Food</option>
                    <option value="shopping">Shopping</option>
                    <option value="waste">Waste</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-emerald-950 uppercase">Estimated Impact:</span>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={customImpact}
                    onChange={(e) => setCustomImpact(Number(e.target.value))}
                    className="w-14 bg-emerald-50/50 border border-emerald-100 rounded-lg px-2 py-1 text-xs text-center text-emerald-900 font-mono font-bold"
                  />
                  <span className="text-[11px] text-emerald-800">kg CO2e/wk saved</span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    type="button" 
                    onClick={() => setShowAddCustom(false)} 
                    className="text-xs font-semibold px-3 py-1.5 text-emerald-800"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl px-4 py-1.5 text-xs font-semibold shadow-sm"
                  >
                    Deploy Challenge
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="mt-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-700 flex-shrink-0" />
              <p className="text-xs text-emerald-900">
                You currently have <span className="font-bold">{activeChallenges.filter(ac => !ac.completed).length} active</span> commitments deployed.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Active Challenges list */}
        <div className="lg:col-span-8 space-y-6">
          <h3 className="font-display text-xl font-bold text-emerald-950">Deployments & Commits</h3>
          
          {activeChallenges.length === 0 ? (
            <div className="bg-white border border-dashed border-emerald-200 rounded-3xl p-8 text-center text-emerald-800/60">
              <Leaf className="w-8 h-8 text-emerald-400 mx-auto opacity-70 mb-3" />
              <p className="text-sm font-semibold">No carbon-conscious challenges currently selected.</p>
              <p className="text-xs mt-1">Scroll below and hit "Accept Challenge" on any weekly recommendation blueprint!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeChallenges.map(ac => {
                const spec = challenges.find(ch => ch.id === ac.challengeId);
                if (!spec) return null;
                return (
                  <div key={ac.challengeId} className="bg-white border border-emerald-100 rounded-2xl p-5 hover:border-emerald-200 transition flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono tracking-wider font-bold bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full uppercase">
                          {spec.category}
                        </span>
                        {ac.completed && (
                          <span className="text-[10px] font-mono tracking-wider font-bold bg-green-100 text-green-800 px-2.5 py-0.5 rounded-full uppercase">
                            Success Verified
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-[#1e3822] text-md">{spec.title}</h4>
                      <p className="text-xs text-emerald-800/80 leading-relaxed md:max-w-md">{spec.description}</p>
                      <div className="flex items-center gap-3 pt-2 text-[11px] font-mono font-bold text-emerald-800">
                        <span>💪 Difficulty: {spec.difficulty}</span>
                        <span>🌳 Weekly Impact: {spec.impactValue} kg CO2e</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 flex-shrink-0">
                      {ac.completed ? (
                        <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 py-3.5 px-5 rounded-2xl font-semibold text-xs">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Completed
                        </div>
                      ) : (
                        <button
                          onClick={() => handleCompleteChallenge(ac.challengeId)}
                          className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3.5 px-5 rounded-2xl text-xs transition-all shadow-sm focus:outline-none"
                        >
                          Mark Action Done
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Active Challenges Available */}
          <h3 className="font-display text-xl font-bold text-emerald-950 pt-2">Recommended Eco Challenges</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {inactiveChallenges.map(spec => (
              <div key={spec.id} className="bg-white border border-emerald-50 p-5 rounded-2xl flex flex-col justify-between hover:border-emerald-200 transition shadow-sm">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono tracking-widest font-bold text-emerald-700 uppercase bg-emerald-50 px-2 py-0.5 rounded-md">
                      {spec.category}
                    </span>
                    <span className="text-xs font-semibold text-emerald-800">
                      {spec.difficulty}
                    </span>
                  </div>
                  <h4 className="font-bold text-[#1e3822] text-sm">{spec.title}</h4>
                  <p className="text-xs text-emerald-800/70 mt-1 lines-clamp-2 leading-relaxed">{spec.description}</p>
                </div>
                <div className="mt-4 pt-4 border-t border-emerald-50/60 flex items-center justify-between gap-2">
                  <div className="text-left">
                    <p className="text-[10px] font-semibold text-emerald-800 uppercase">Impact Potential</p>
                    <p className="text-xs font-mono font-bold text-emerald-950">{spec.impactValue} kg CO2e / wk</p>
                  </div>
                  <button
                    onClick={() => handleJoinChallenge(spec.id)}
                    className="p-2 px-3.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 hover:text-emerald-950 rounded-xl text-xs font-bold transition-all focus:outline-none"
                  >
                    Commit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Side Achievement Badge Grid */}
        <div className="lg:col-span-4 bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-emerald-700" />
            <h3 className="font-display text-lg font-bold text-emerald-950">Badges & Awards</h3>
          </div>
          <p className="text-xs text-emerald-800/70 mb-6 leading-relaxed">
            Gain sustainable accolades as your footprints diminish and eco challenge milestones accumulate.
          </p>

          <div className="space-y-4">
            {badges.map(badge => {
              const unlocked = !!badge.unlockedAt;
              const IconComp = ICON_MAP[badge.iconName] || Award;
              
              return (
                <div key={badge.id} className={`flex items-center gap-4 p-3 rounded-2xl border transition-all ${
                  unlocked 
                    ? 'bg-emerald-50/45 border-emerald-100 hover:bg-emerald-50' 
                    : 'bg-slate-50/40 border-slate-100 opacity-60'
                }`}>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    unlocked 
                      ? 'bg-emerald-700 text-white' 
                      : 'bg-slate-200 text-slate-400'
                  }`}>
                    {unlocked ? <IconComp className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <p className={`text-xs font-bold truncate ${unlocked ? 'text-[#1e3822]' : 'text-slate-500'}`}>
                      {badge.title}
                    </p>
                    <p className="text-[10px] text-emerald-900/70 leading-relaxed max-w-[200px]">
                      {badge.description}
                    </p>
                    
                    {/* Badge progress bar if relevant */}
                    {badge.progressMax && badge.progressMax > 1 && !unlocked && (
                      <div className="pt-1.5">
                        <div className="flex justify-between text-[8px] font-semibold text-emerald-800 mb-0.5">
                          <span>Progress</span>
                          <span>{badge.progressCurrent}/{badge.progressMax}</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1">
                          <div 
                            className="bg-emerald-700 h-full rounded-full transition-all" 
                            style={{ width: `${((badge.progressCurrent || 0) / (badge.progressMax || 1)) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {unlocked && badge.unlockedAt && (
                      <p className="text-[9px] font-mono text-emerald-700">
                        Achieved: {badge.unlockedAt}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
