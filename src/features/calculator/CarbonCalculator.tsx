/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Car, Zap, Utensils, ShoppingBag, Trash2, 
  ChevronRight, ChevronLeft, CheckCircle, HelpCircle 
} from 'lucide-react';
import { CarbonFootprintInputs } from '../../types';
import { calculateFootprint } from '../../utils/footprintCalc';

interface CarbonCalculatorProps {
  onSave: (inputs: CarbonFootprintInputs) => void;
  initialInputs?: CarbonFootprintInputs;
}

const DEFAULT_INPUTS: CarbonFootprintInputs = {
  carDistance: 120,
  carType: 'active',
  publicTransitDistance: 25,
  flightsPerYear: 1,
  electricityBill: 80,
  heatingFuel: 'natural-gas',
  heatingBill: 40,
  renewableEnergyPercentage: 0,
  dietType: 'balanced',
  localFoodPercentage: 20,
  foodWasteLevel: 'medium',
  clothingPurchases: 2,
  electronicsPurchases: 1,
  otherGoodsSpent: 120,
  recyclingHabits: 'partial',
  composting: false
};

const STEPS = [
  { id: 'transport', title: 'Transit & Flight', icon: Car, desc: 'Calculate travel emissions' },
  { id: 'energy', title: 'Home & Energy', icon: Zap, desc: 'Heating & electricity use' },
  { id: 'food', title: 'Food & Diet', icon: Utensils, desc: 'Dining & kitchen waste' },
  { id: 'shopping', title: 'Shopping', icon: ShoppingBag, desc: 'Purchases & fast fashion' },
  { id: 'waste', title: 'Waste Habits', icon: Trash2, desc: 'Recycling & landfill footprint' }
];

export default function CarbonCalculator({ onSave, initialInputs }: CarbonCalculatorProps) {
  const [inputs, setInputs] = useState<CarbonFootprintInputs>(initialInputs || DEFAULT_INPUTS);
  const [activeStep, setActiveStep] = useState(0);
  const [showTooltip, setShowTooltip] = useState<string | null>(null);
  
  // Dynamic temporary live output
  const liveFootprint = calculateFootprint(inputs);

  const handleInputChange = (field: keyof CarbonFootprintInputs, value: string | number | boolean) => {
    setInputs(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNext = () => {
    if (activeStep < STEPS.length - 1) {
      setActiveStep(activeStep + 1);
    } else {
      onSave(inputs);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  };

  // Toggle tooltips safely
  const toggleTooltip = (field: string) => {
    setShowTooltip(prev => prev === field ? null : field);
  };

  const activeStepId = STEPS[activeStep].id;

  return (
    <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm overflow-hidden" role="region" aria-label="Carbon Footprint Calculator">
      {/* Step Header Timeline */}
      <div className="bg-emerald-50/50 border-b border-emerald-100 px-6 py-4">
        <nav aria-label="Multi-step form progression" className="flex items-center justify-between overflow-x-auto no-scrollbar">
          {STEPS.map((step, idx) => {
            const IconComponent = step.icon;
            const isCompleted = idx < activeStep;
            const isActive = idx === activeStep;
            
            return (
              <button
                key={step.id}
                onClick={() => setActiveStep(idx)}
                aria-current={isActive ? 'step' : undefined}
                className="flex items-center gap-2 flex-shrink-0 text-left transition-all p-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-1"
                aria-label={`Step ${idx + 1}: ${step.title}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-medium text-xs border transition-all ${
                  isActive 
                    ? 'bg-emerald-700 text-white border-transparent shadow shadow-emerald-700/20' 
                    : isCompleted 
                      ? 'bg-emerald-100 text-emerald-800 border-transparent' 
                      : 'bg-white text-emerald-700/50 border-emerald-200'
                }`}>
                  {isCompleted ? <CheckCircle className="w-4 h-4 text-emerald-800" /> : idx + 1}
                </div>
                <div className="hidden sm:block">
                  <p className={`text-xs font-medium ${isActive ? 'text-emerald-900 border-b-2 border-emerald-700' : 'text-emerald-700/70'}`}>
                    {step.title}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Main Step Form */}
        <div className="lg:col-span-8 p-6 sm:p-8 border-r border-emerald-50">
          <div className="min-h-[300px]">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-mono text-emerald-700 font-semibold uppercase tracking-wider">
                  Step {activeStep + 1} of {STEPS.length}
                </span>
                <h3 className="font-display text-2xl font-semibold text-[#1e3822] mt-1">
                  {STEPS[activeStep].title}
                </h3>
                <p className="text-sm text-emerald-800/70 mt-1">
                  {STEPS[activeStep].desc}
                </p>
              </div>
              <div className="p-3 bg-emerald-50 rounded-2xl">
                {React.createElement(STEPS[activeStep].icon, { className: "w-6 h-6 text-emerald-700" })}
              </div>
            </div>

            {/* Render sub-form sheets dynamically */}
            {activeStepId === 'transport' && (
              <div className="space-y-6">
                <div>
                  <label htmlFor="carDistance" className="flex items-center gap-2 text-sm font-semibold text-emerald-900 mb-2">
                    Weekly Car Commute (miles)
                    <button type="button" onClick={() => toggleTooltip('carDistance')} aria-label="Car commute help info" className="text-emerald-600 hover:text-emerald-800 focus:outline-none">
                      <HelpCircle className="w-4 h-4" />
                    </button>
                  </label>
                  {showTooltip === 'carDistance' && (
                    <div className="bg-emerald-50 border border-emerald-100 text-xs text-emerald-800 p-3 rounded-xl mb-3">
                      Enter average miles driven each week. Standard US driver logs approx 260 miles weekly. Set to 0 if car-free.
                    </div>
                  )}
                  <div className="flex items-center gap-4">
                    <input
                      id="carDistance"
                      type="range"
                      min="0"
                      max="1000"
                      step="10"
                      value={inputs.carDistance}
                      onChange={(e) => handleInputChange('carDistance', Number(e.target.value))}
                      className="w-full accent-emerald-700 h-2 bg-emerald-50 border border-emerald-100 rounded-lg cursor-pointer"
                    />
                    <span className="w-20 text-right font-mono font-bold text-emerald-800 mt-1">
                      {inputs.carDistance} mi
                    </span>
                  </div>
                </div>

                {inputs.carDistance > 0 && (
                  <div>
                    <label htmlFor="carType" className="text-sm font-semibold text-emerald-900 block mb-2">
                      Engine / Fuel Type
                    </label>
                    <select
                      id="carType"
                      value={inputs.carType}
                      onChange={(e) => handleInputChange('carType', e.target.value)}
                      className="w-full bg-emerald-50/50 border border-emerald-100 rounded-xl px-4 py-3 text-emerald-900 focus:ring-2 focus:ring-emerald-700 outline-none text-sm"
                    >
                      <option value="active">Standard Gasoline Car</option>
                      <option value="diesel">Standard Diesel Car</option>
                      <option value="hybrid">Hybrid Engine</option>
                      <option value="electric">Electric (EV / Battery)</option>
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="publicTransitDistance" className="flex items-center gap-2 text-sm font-semibold text-emerald-900 mb-2">
                    Public Transit Travel (miles per week)
                    <button type="button" onClick={() => toggleTooltip('transit')} aria-label="Transit help info" className="text-emerald-600 hover:text-emerald-800 focus:outline-none">
                      <HelpCircle className="w-4 h-4" />
                    </button>
                  </label>
                  {showTooltip === 'transit' && (
                    <div className="bg-emerald-50 border border-emerald-100 text-xs text-emerald-800 p-3 rounded-xl mb-3">
                      Includes shared buses, metro grids, commuter electric trains, etc. Average emissions are 65% lower than gasoline cars.
                    </div>
                  )}
                  <div className="flex items-center gap-4">
                    <input
                      id="publicTransitDistance"
                      type="range"
                      min="0"
                      max="400"
                      step="5"
                      value={inputs.publicTransitDistance}
                      onChange={(e) => handleInputChange('publicTransitDistance', Number(e.target.value))}
                      className="w-full accent-emerald-700 h-2 bg-emerald-50 border border-emerald-100 rounded-lg cursor-pointer"
                    />
                    <span className="w-20 text-right font-mono font-bold text-emerald-800 mt-1">
                      {inputs.publicTransitDistance} mi
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="flightsPerYear" className="text-sm font-semibold text-emerald-900 block mb-2">
                    Air Travel / Flights per Year
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {[0, 1, 2, 4, 8].map((flights) => (
                      <button
                        key={flights}
                        type="button"
                        onClick={() => handleInputChange('flightsPerYear', flights)}
                        className={`py-3 px-2 rounded-xl text-xs font-semibold border transition-all ${
                          inputs.flightsPerYear === flights 
                            ? 'bg-emerald-700 text-white border-transparent' 
                            : 'bg-emerald-50/30 text-emerald-800 hover:bg-emerald-50 border-emerald-100'
                        }`}
                      >
                        {flights === 0 ? 'None' : `${flights} ${flights === 1 ? 'Flight' : 'Flights'}`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeStepId === 'energy' && (
              <div className="space-y-6">
                <div>
                  <label htmlFor="electricityBill" className="text-sm font-semibold text-emerald-950 block mb-2">
                    Electricity Bill (average $ per month)
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      id="electricityBill"
                      type="range"
                      min="0"
                      max="450"
                      step="10"
                      value={inputs.electricityBill}
                      onChange={(e) => handleInputChange('electricityBill', Number(e.target.value))}
                      className="w-full accent-emerald-700 h-2 bg-emerald-50 border border-emerald-100 rounded-lg cursor-pointer"
                    />
                    <span className="w-20 text-right font-mono font-bold text-emerald-800 mt-1">
                      ${inputs.electricityBill}/mo
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="renewableEnergyPercentage" className="flex items-center gap-2 text-sm font-semibold text-emerald-950 mb-2">
                    Green / Renewable Electricity Share (%)
                    <button type="button" onClick={() => toggleTooltip('solar')} aria-label="Renewables help" className="text-emerald-600 hover:text-emerald-800 focus:outline-none">
                      <HelpCircle className="w-4 h-4" />
                    </button>
                  </label>
                  {showTooltip === 'solar' && (
                    <div className="bg-emerald-50 border border-emerald-100 text-xs text-emerald-800 p-3 rounded-xl mb-3">
                      Set this to 100% if your utility plan is fully sourced from wind/solar, or if you have rooftop solar panels.
                    </div>
                  )}
                  <div className="flex items-center gap-4">
                    <input
                      id="renewableEnergyPercentage"
                      type="range"
                      min="0"
                      max="100"
                      step="10"
                      value={inputs.renewableEnergyPercentage}
                      onChange={(e) => handleInputChange('renewableEnergyPercentage', Number(e.target.value))}
                      className="w-full accent-emerald-700 h-2 bg-emerald-50 border border-emerald-100 rounded-lg cursor-pointer"
                    />
                    <span className="w-20 text-right font-mono font-bold text-emerald-800 mt-1">
                      {inputs.renewableEnergyPercentage}%
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="heatingFuel" className="text-sm font-semibold text-emerald-900 block mb-2">
                    Primary Building Heating Fuel
                  </label>
                  <select
                    id="heatingFuel"
                    value={inputs.heatingFuel}
                    onChange={(e) => handleInputChange('heatingFuel', e.target.value)}
                    className="w-full bg-emerald-50/50 border border-emerald-100 rounded-xl px-4 py-3 text-emerald-950 focus:ring-2 focus:ring-emerald-700 outline-none text-sm"
                  >
                    <option value="natural-gas">Natural Gas Pipeline (Cleanest Combustion)</option>
                    <option value="electricity">Electric Heat / Heat-Pump</option>
                    <option value="oil">Heating Oil / Diesel (High Footprint)</option>
                    <option value="propane">Propane Gas Cylinder</option>
                    <option value="none">Eco Wood-pellets / Solar Thermal / None</option>
                  </select>
                </div>

                {inputs.heatingFuel !== 'none' && (
                  <div>
                    <label htmlFor="heatingBill" className="text-sm font-semibold text-emerald-950 block mb-2">
                      Heating Bill ($ per month)
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        id="heatingBill"
                        type="range"
                        min="0"
                        max="300"
                        step="5"
                        value={inputs.heatingBill}
                        onChange={(e) => handleInputChange('heatingBill', Number(e.target.value))}
                        className="w-full accent-emerald-700 h-2 bg-emerald-50 border border-emerald-100 rounded-lg cursor-pointer"
                      />
                      <span className="w-20 text-right font-mono font-bold text-emerald-800 mt-1">
                        ${inputs.heatingBill}/mo
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeStepId === 'food' && (
              <div className="space-y-6">
                <div>
                  <label htmlFor="dietType" className="text-sm font-semibold text-emerald-950 block mb-2">
                    Your Typical Dietary Style
                  </label>
                  <div className="space-y-2">
                    {[
                      { type: 'meat-heavy', title: '🥩 High Meat Eater', desc: 'Frequent red meat, beef, lamb, pork, & poultry and fish meals' },
                      { type: 'balanced', title: '⚖️ Sustainable Omnivore', desc: 'Average amount of meats, cheese, eggs, coupled with vegetables' },
                      { type: 'vegetarian', title: '🥚 Vegetarian', desc: 'Egg and dairy products, but strictly no meats/poultry/seafood' },
                      { type: 'vegan', title: '🌱 Vegan / Plant-Based', desc: 'Strictly zero animal derivatives or milk/honey products' }
                    ].map((opt) => (
                      <button
                        key={opt.type}
                        type="button"
                        onClick={() => handleInputChange('dietType', opt.type)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all ${
                          inputs.dietType === opt.type 
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-sm' 
                            : 'bg-white text-emerald-800 hover:bg-emerald-50/20 border-emerald-100'
                        }`}
                      >
                        <p className="text-sm font-bold">{opt.title}</p>
                        <p className="text-xs text-emerald-800/70 mt-1">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="localFoodPercentage" className="text-sm font-semibold text-emerald-950 block mb-2">
                    Locally Sourced Food Ratio (%)
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      id="localFoodPercentage"
                      type="range"
                      min="0"
                      max="100"
                      step="10"
                      value={inputs.localFoodPercentage}
                      onChange={(e) => handleInputChange('localFoodPercentage', Number(e.target.value))}
                      className="w-full accent-emerald-700 h-2 bg-emerald-50 border border-emerald-100 rounded-lg cursor-pointer"
                    />
                    <span className="w-20 text-right font-mono font-bold text-emerald-800 mt-1">
                      {inputs.localFoodPercentage}%
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="foodWasteLevel" className="text-sm font-semibold text-emerald-950 block mb-2">
                    How much food gets thrown out/spoils at home?
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'high', label: 'More than 20%' },
                      { key: 'medium', label: 'Average (approx 10%)' },
                      { key: 'low', label: 'Minimal (under 3%)' }
                    ].map((waste) => (
                      <button
                        key={waste.key}
                        type="button"
                        onClick={() => handleInputChange('foodWasteLevel', waste.key)}
                        className={`py-3 px-2 rounded-xl text-xs font-semibold border transition-all ${
                          inputs.foodWasteLevel === waste.key 
                            ? 'bg-emerald-700 text-white border-transparent shadow-sm' 
                            : 'bg-emerald-50/30 text-emerald-800 hover:bg-emerald-50 border-emerald-100'
                        }`}
                      >
                        {waste.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeStepId === 'shopping' && (
              <div className="space-y-6">
                <div>
                  <label htmlFor="clothingPurchases" className="text-sm font-semibold text-emerald-950 block mb-2">
                    New Clothes Purchases (items per month)
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      id="clothingPurchases"
                      type="range"
                      min="0"
                      max="15"
                      step="1"
                      value={inputs.clothingPurchases}
                      onChange={(e) => handleInputChange('clothingPurchases', Number(e.target.value))}
                      className="w-full accent-emerald-700 h-2 bg-emerald-50 border border-emerald-100 rounded-lg cursor-pointer"
                    />
                    <span className="w-20 text-right font-mono font-bold text-emerald-800 mt-1">
                      {inputs.clothingPurchases} items
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="electronicsPurchases" className="text-sm font-semibold text-emerald-950 block mb-2">
                    Major Electronics Purchased (phones, laptops per year)
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      id="electronicsPurchases"
                      type="range"
                      min="0"
                      max="8"
                      step="1"
                      value={inputs.electronicsPurchases}
                      onChange={(e) => handleInputChange('electronicsPurchases', Number(e.target.value))}
                      className="w-full accent-emerald-700 h-2 bg-emerald-50 border border-emerald-100 rounded-lg cursor-pointer"
                    />
                    <span className="w-20 text-right font-mono font-bold text-emerald-800 mt-1">
                      {inputs.electronicsPurchases} devices
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="otherGoodsSpent" className="text-sm font-semibold text-emerald-950 block mb-2">
                    Other Consumer Purchases ($ spent per month)
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      id="otherGoodsSpent"
                      type="range"
                      min="0"
                      max="1000"
                      step="25"
                      value={inputs.otherGoodsSpent}
                      onChange={(e) => handleInputChange('otherGoodsSpent', Number(e.target.value))}
                      className="w-full accent-emerald-700 h-2 bg-emerald-50 border border-emerald-100 rounded-lg cursor-pointer"
                    />
                    <span className="w-20 text-right font-mono font-bold text-emerald-800 mt-1">
                      ${inputs.otherGoodsSpent}/mo
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activeStepId === 'waste' && (
              <div className="space-y-6">
                <div>
                  <label htmlFor="recyclingHabits" className="text-sm font-semibold text-emerald-950 block mb-2">
                    Household Recycling System
                  </label>
                  <select
                    id="recyclingHabits"
                    value={inputs.recyclingHabits}
                    onChange={(e) => handleInputChange('recyclingHabits', e.target.value)}
                    className="w-full bg-emerald-50/50 border border-emerald-100 rounded-xl px-4 py-3 text-emerald-950 focus:ring-2 focus:ring-emerald-700 outline-none text-sm"
                  >
                    <option value="none">No recycling plan (Send all back to standard landfill bin)</option>
                    <option value="partial">Recycle paper, aluminum, glass, but some plastic waste remains</option>
                    <option value="full">Comprehensive recycling (Full cardboard sorting, sorting plastics types 1-7)</option>
                  </select>
                </div>

                <div className="p-4 bg-emerald-50/40 rounded-2xl border border-emerald-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-emerald-950">Active Yard/Food Composting</h4>
                      <p className="text-xs text-emerald-800/70 mt-1">Redirect organic peels/coffee grinds. Lowers composting methane emissions.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleInputChange('composting', !inputs.composting)}
                      aria-checked={inputs.composting}
                      role="switch"
                      className={`w-14 h-8 flex items-center rounded-full p-1 cursor-pointer transition-all ${
                        inputs.composting ? 'bg-emerald-700' : 'bg-emerald-200'
                      }`}
                    >
                      <div className={`w-6 h-6 bg-white rounded-full transition-transform shadow-md transform ${
                        inputs.composting ? 'translate-x-6' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Form Action Controls */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-emerald-50">
            <button
              type="button"
              onClick={handleBack}
              disabled={activeStep === 0}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl border text-sm font-medium transition-all ${
                activeStep === 0 
                  ? 'text-emerald-300 border-emerald-100 cursor-not-allowed' 
                  : 'text-emerald-800 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300'
              }`}
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-1 bg-emerald-700 text-white hover:bg-emerald-800 font-semibold px-6 py-3 rounded-xl text-sm transition-all shadow-sm"
            >
              {activeStep === STEPS.length - 1 ? 'Save & Sync Report' : 'Next Category'}
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>

        {/* Real-time calculation side-card review bar */}
        <div className="lg:col-span-4 bg-emerald-50/40 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-mono text-emerald-800 font-bold uppercase tracking-widest">
              Live Annual Footprint Estimate
            </h4>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-4xl font-display font-semibold text-emerald-950">
                {(liveFootprint.total / 1000).toFixed(2)}
              </span>
              <span className="text-sm font-medium text-emerald-800/80">
                tonnes CO2e / yr
              </span>
            </div>
            <p className="text-xs text-emerald-800/70 mt-1">
              Equivalent to <span className="font-bold font-mono text-emerald-950">{liveFootprint.total.toLocaleString()}</span> kg
            </p>

            {/* Micro component bars */}
            <div className="mt-8 space-y-4">
              {[
                { label: '🚘 Transportation', key: 'transportation', color: 'bg-amber-500' },
                { label: '💡 Home Utilities', key: 'electricity', color: 'bg-emerald-600' },
                { label: '🥗 Food & Diet', key: 'food', color: 'bg-green-500' },
                { label: '🛍️ Shopping/Goods', key: 'shopping', color: 'bg-indigo-500' },
                { label: '🗑️ Landfill Waste', key: 'waste', color: 'bg-teal-500' }
              ].map((sub) => {
                const val = liveFootprint[sub.key as keyof typeof liveFootprint] || 0;
                const pct = liveFootprint.total > 0 ? (val / liveFootprint.total) * 100 : 0;
                return (
                  <div key={sub.key}>
                    <div className="flex justify-between items-center text-xs font-medium mb-1 text-emerald-950">
                      <span>{sub.label}</span>
                      <span>{(val / 1000).toFixed(2)}t ({Math.round(pct)}%)</span>
                    </div>
                    <div className="w-full bg-emerald-200/40 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className={`h-full ${sub.color} rounded-full transition-all duration-300`} 
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-emerald-100/60 hidden lg:block">
            <p className="text-[11px] leading-relaxed text-emerald-800/60">
              ⚡ CarbonWise emissions metrics utilize global standards. Values are updated immediately. Press "Save & Sync" to log this entry.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
