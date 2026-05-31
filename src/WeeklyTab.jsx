import React, { useState } from 'react';
import { groupWeeks, fmtUSD, fmtK, fmtShort } from './utils';

export default function WeeklyTab({ data }) {
  const [timeRange, setTimeRange] = useState(0); // 0 = All Time, 4 = Last 4 weeks, 12 = Last 12 weeks

  let weeks = groupWeeks(data).reverse();
  
  if (timeRange > 0) {
    weeks = weeks.slice(0, timeRange);
  }

  const peakWeek = [...weeks].sort((a, b) => b.revenue - a.revenue)[0];

  return (
    <div className="max-w-7xl mx-auto space-y-8 mt-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-on-surface mb-2">Weekly Summary</h2>
          <p className="text-on-surface-variant text-sm font-medium">Analyze your channel's performance week over week.</p>
        </div>
        <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2 rounded-full relative cursor-pointer">
          <select 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
            value={timeRange}
            onChange={e => setTimeRange(Number(e.target.value))}
          >
            <option value={4} className="bg-surface-container text-on-surface">Last 4 Weeks</option>
            <option value={12} className="bg-surface-container text-on-surface">Last 12 Weeks</option>
            <option value={0} className="bg-surface-container text-on-surface">All Time</option>
          </select>
          <span className="material-symbols-outlined text-primary text-sm z-10">calendar_month</span>
          <span className="text-sm font-semibold text-on-surface z-10">
             {timeRange === 0 ? "All Time" : `Last ${timeRange} Weeks`}
          </span>
          <span className="material-symbols-outlined text-on-surface-variant text-sm z-10">expand_more</span>
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Best Performing Week Highlight */}
        {peakWeek && (
          <div className="bg-surface-container-high rounded-xl p-6 lg:col-span-1 relative overflow-hidden group">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-500"></div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">emoji_events</span>
              </div>
              <h3 className="text-lg font-semibold text-on-surface">Peak Week</h3>
            </div>
            <div className="space-y-4 relative z-10">
              <div>
                <p className="text-on-surface-variant text-sm mb-1">Week of {fmtShort(peakWeek.key)}</p>
                <p className="text-4xl font-bold text-on-surface tracking-tighter">{fmtUSD(peakWeek.revenue)}</p>
              </div>
              <div className="space-y-3 pt-4 border-t border-surface-container-lowest/50">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-on-surface-variant">Total Views</span>
                  <span className="text-primary font-medium">{fmtK(peakWeek.views)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-on-surface-variant">Subs Gained</span>
                  <span className="text-on-surface font-medium">{peakWeek.subs}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Weekly Aggregates List */}
        <div className="bg-surface-container-low rounded-xl p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-on-surface mb-6">Recent Weeks Overview</h3>
          <div className="space-y-4 h-96 overflow-y-auto pr-2 custom-scroll">
            {weeks.map((w, i) => {
              const prev = weeks[i + 1];
              const trend = prev ? ((w.revenue - prev.revenue) / prev.revenue) * 100 : null;
              const isPeak = peakWeek && w.revenue === peakWeek.revenue;
              
              // Determine if this is the current week based on today's date
              const now = new Date();
              const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
              const todayD = new Date(todayStr + "T12:00:00");
              const diff = todayD.getDay() === 0 ? -6 : 1 - todayD.getDay();
              const currentMonday = new Date(todayD);
              currentMonday.setDate(todayD.getDate() + diff);
              const currentWeekKeyStr = currentMonday.toISOString().split("T")[0];
              const isCurrent = w.key === currentWeekKeyStr;
              
              let highlightClass = 'bg-surface-container-highest/50 hover:bg-surface-container-highest';
              if (isCurrent) {
                highlightClass = 'bg-primary/10 border-l-2 border-primary';
              } else if (isPeak) {
                highlightClass = 'bg-surface-container-highest border-l-2 border-secondary';
              }
              
              return (
                <div key={w.key} className={`p-4 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${highlightClass}`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-lg flex flex-col items-center justify-center ${(isCurrent || isPeak) ? (isCurrent ? 'bg-primary/20' : 'bg-secondary/10') : 'bg-surface-container-lowest'}`}>
                      <span className={`text-xs uppercase font-semibold ${(isCurrent || isPeak) ? (isCurrent ? 'text-primary' : 'text-secondary') : 'text-on-surface-variant'}`}>{fmtShort(w.key).split(' ')[0]}</span>
                      <span className={`text-lg font-bold ${(isCurrent || isPeak) ? (isCurrent ? 'text-primary' : 'text-secondary') : 'text-on-surface'}`}>{fmtShort(w.key).split(' ')[1]}</span>
                    </div>
                    <div>
                      <h4 className="text-on-surface font-medium flex items-center gap-2">
                        {isCurrent && isPeak ? 'Current Week (Peak) ' : isCurrent ? 'Current Week ' : isPeak ? 'Peak Week ' : `Week ${weeks.length - i}`}
                        {isCurrent && <span className="material-symbols-outlined text-primary text-sm">schedule</span>}
                        {isPeak && <span className="material-symbols-outlined text-secondary text-sm">star</span>}
                      </h4>
                      <p className="text-on-surface-variant text-sm">{w.label}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 md:gap-8 bg-surface-container-lowest px-6 py-3 rounded-lg overflow-x-auto">
                    <div className="flex flex-col">
                      <span className="text-xs text-on-surface-variant mb-1">Revenue</span>
                      <span className="text-on-surface font-semibold">{fmtUSD(w.revenue)}</span>
                    </div>
                    <div className="w-px h-8 bg-surface-container-highest"></div>
                    <div className="flex flex-col">
                      <span className="text-xs text-on-surface-variant mb-1">Views</span>
                      <span className="text-secondary font-semibold">{fmtK(w.views)}</span>
                    </div>
                    {trend !== null && (
                      <>
                        <div className="w-px h-8 bg-surface-container-highest"></div>
                        <div className="flex flex-col">
                          <span className="text-xs text-on-surface-variant mb-1">Trend</span>
                          <span className={`${trend >= 0 ? 'text-primary' : 'text-error'} flex items-center gap-1 text-sm font-medium`}>
                            <span className="material-symbols-outlined text-[16px]">
                              {trend >= 0 ? 'trending_up' : 'trending_down'}
                            </span>
                            {trend >= 0 ? '+' : ''}{trend.toFixed(1)}%
                          </span>
                        </div>
                      </>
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
