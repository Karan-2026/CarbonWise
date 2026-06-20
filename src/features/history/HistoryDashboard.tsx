/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip as ChartTooltip, Legend, BarChart, Bar 
} from 'recharts';
import { Trash2, Download, AlertTriangle, Scale, CheckCircle2, Award } from 'lucide-react';
import { CarbonFootprint } from '../../types';
import { getCarbonGrade, calculateCarbonScore } from '../../utils/footprintCalc';

interface HistoryDashboardProps {
  history: CarbonFootprint[];
  onDeleteLog: (id: string) => void;
  onClearAll: () => void;
}

export default function HistoryDashboard({ history, onDeleteLog, onClearAll }: HistoryDashboardProps) {

  // Format data for carbon progression line chart
  const trendData = [...history]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(log => {
      const dateObj = new Date(log.date);
      const formattedMonth = dateObj.toLocaleDateString('en-US', { month: 'short', year: '2-digit', day: 'numeric' });
      return {
        name: formattedMonth,
        'Grand Total (kg)': log.total,
        '🚘 Transit': log.transportation,
        '💡 Utilities': log.electricity,
        '🥗 Diet & Food': log.food,
        '🛍️ Shopping': log.shopping,
        '🗑️ Waste': log.waste,
      };
    });

  // Export to standard spreadsheet csv
  const handleExportCSV = () => {
    if (history.length === 0) return;
    
    let headers = 'ID,Date,Total CO2e (kg),Transportation (kg),Utilities (kg),Food (kg),Shopping (kg),Waste (kg)\n';
    let rows = history.map(log => {
      return `${log.id},${log.date},${log.total},${log.transportation},${log.electricity},${log.food},${log.shopping},${log.waste}`;
    }).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `carbonwise_profile_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const currentLog = history[history.length - 1];
  const userTotalTons = currentLog ? (currentLog.total / 1000).toFixed(1) : '0';
  const scoreValue = currentLog ? calculateCarbonScore(currentLog.total) : 0;
  const gradeSystem = getCarbonGrade(scoreValue);

  // Benchmarking stats (in tonnes CO2e per year)
  const BENCHMARKS = [
    { country: 'Average US Resident', value: 16.0, color: 'bg-red-400' },
    { country: 'Average EU Resident', value: 8.2, color: 'bg-amber-400' },
    { country: 'Global Average', value: 4.7, color: 'bg-yellow-400' },
    { country: 'Your Footprint', value: currentLog ? parseFloat((currentLog.total / 1000).toFixed(1)) : 0, color: 'bg-emerald-600', isUser: true },
    { country: 'UN Paris 1.5° Target', value: 2.0, color: 'bg-emerald-400' }
  ];

  return (
    <div className="space-y-8" role="region" aria-label="Footprint History and Trends">
      
      {/* Target Benchmark Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-4 bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Scale className="w-5 h-5 text-emerald-700" />
              <h3 className="font-display text-md font-bold text-emerald-950">Scale Comparison</h3>
            </div>
            <p className="text-xs text-emerald-800/70 mb-6 leading-relaxed">
              How does your annualized level stack up against global citizens and the UN Climate Accord targets? (Tons of CO2e/year)
            </p>

            <div className="space-y-4">
              {BENCHMARKS.map((b, idx) => {
                const maxVal = 18.0;
                const ratio = Math.min(100, (b.value / maxVal) * 100);
                return (
                  <div key={idx} className={b.isUser ? 'bg-emerald-50 p-2 rounded-xl border border-emerald-200' : ''}>
                    <div className="flex justify-between items-center text-xs font-semibold mb-1 text-emerald-950">
                      <span>{b.country}</span>
                      <span>{b.value.toFixed(1)} t</span>
                    </div>
                    <div className="w-full bg-emerald-200/20 rounded-full h-2">
                      <div 
                        className={`h-full ${b.color} rounded-full transition-all`} 
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-emerald-50">
            {currentLog && parseFloat(userTotalTons) < 8.2 ? (
              <div className="flex gap-2 text-xs text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>Superb! Your footprint is lower than average EU levels. You qualify as a sustainable advocate.</span>
              </div>
            ) : (
              <div className="flex gap-2 text-xs text-amber-800">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span>Your carbon production is higher than global averages. Explore our AI Recommendations section below!</span>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Regression Trend Chart */}
        <div className="lg:col-span-8 bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-emerald-950">Emission Regression Profile</h3>
              <p className="text-xs text-emerald-800/70 mt-1">Tracks your combined footprint reduction over successive calculations (represented in kg CO2e).</p>
            </div>
            {history.length > 0 && (
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 p-2 px-4 rounded-full border border-emerald-100 text-xs font-semibold text-emerald-800 hover:text-emerald-950 hover:bg-emerald-50 hover:border-emerald-200 transition"
                aria-label="Export history to CSV"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            )}
          </div>

          {history.length < 2 ? (
            <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-emerald-50 rounded-2xl p-12 text-center min-h-[250px]">
              <Award className="w-8 h-8 text-emerald-400 opacity-60 mb-2 animate-bounce" />
              <p className="text-xs font-semibold text-emerald-800">Need more calculations logged.</p>
              <p className="text-[11px] text-emerald-800/60 mt-1">Enter another evaluation step below with different conservation options to unlock the trend line graphs.</p>
            </div>
          ) : (
            <div className="w-full h-[320px] mt-4" role="img" aria-label="Carbon reduction area chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradientTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2E7D32" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#2E7D32" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBF5EC" />
                  <XAxis dataKey="name" stroke="#1E3822" fontSize={10} tickLine={false} />
                  <YAxis stroke="#1E3822" fontSize={10} tickLine={false} />
                  <ChartTooltip 
                    contentStyle={{ borderRadius: '16px', border: '1px solid #E2E8F0', fontSize: '11px' }}
                    labelStyle={{ fontWeight: 'bold', color: '#1E3822' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                  <Area type="monotone" dataKey="Grand Total (kg)" stroke="#2E7D32" strokeWidth={3} fillOpacity={1} fill="url(#gradientTotal)" />
                  <Area type="monotone" dataKey="🚘 Transit" stroke="#f59e0b" strokeWidth={1.5} fillOpacity={0} />
                  <Area type="monotone" dataKey="💡 Utilities" stroke="#059669" strokeWidth={1.5} fillOpacity={0} />
                  <Area type="monotone" dataKey="🥗 Diet & Food" stroke="#10b981" strokeWidth={1.5} fillOpacity={0} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Historical Logs List Summary */}
      <div className="bg-white border border-emerald-100 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-emerald-50 flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-emerald-950">Logged Footprints Timeline</h3>
            <p className="text-xs text-emerald-800/70 mt-0.5">Chronological record of calculations updated on database archives.</p>
          </div>
          {history.length > 0 && (
            <button
              onClick={onClearAll}
              className="text-xs font-semibold text-red-700 hover:text-red-900 bg-red-50 hover:bg-red-100 p-2.5 px-4 rounded-xl transition focus:outline-none"
            >
              Clear DB History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="p-12 text-center text-slate-450 text-xs">
            No audits logged yet. Use the Carbon Calculator above to draft your initial analysis profile.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-sm">
              <thead className="bg-[#F8FFF8] border-b border-emerald-100 text-emerald-900 font-bold text-xs uppercase font-mono">
                <tr>
                  <th className="p-4 px-6">Evaluation Date</th>
                  <th className="p-4">Carbon Score</th>
                  <th className="p-4">Global Grade</th>
                  <th className="p-4">Combined Burden (kg)</th>
                  <th className="p-4">Transit / Energy Ratio</th>
                  <th className="p-4 text-center">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-50">
                {history.map((log) => {
                  const score = calculateCarbonScore(log.total);
                  const grade = getCarbonGrade(score);
                  const isLatest = log.id === history[history.length - 1].id;
                  
                  return (
                    <tr key={log.id} className={`hover:bg-[#F8FFF8]/60 transition ${isLatest ? 'bg-emerald-50/20 font-medium' : ''}`}>
                      <td className="p-4 px-6 font-mono text-emerald-950 whitespace-nowrap">
                        {log.date}
                        {isLatest && (
                          <span className="ml-2.5 text-[9px] font-bold bg-emerald-700 text-white px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Latest Active Profile
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="font-mono font-bold text-emerald-950">{score}</span>
                        <span className="text-xs text-slate-400">/100</span>
                      </td>
                      <td className="p-4">
                        <span className={`text-[11px] font-bold p-1 px-3 border rounded-full ${grade.color}`}>
                          {grade.grade} ({grade.label})
                        </span>
                      </td>
                      <td className="p-4 font-mono font-bold text-emerald-950">
                        {log.total.toLocaleString()} kg CO2e
                      </td>
                      <td className="p-4 text-xs text-emerald-800">
                        {Math.round((log.transportation / log.total)*100)}% / {Math.round((log.electricity / log.total)*100)}%
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => onDeleteLog(log.id)}
                          aria-label={`Delete record calculated on ${log.date}`}
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-700 hover:text-red-900 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
