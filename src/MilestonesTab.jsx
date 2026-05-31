import React from 'react';
import { fmtUSD, fmtFull, fmtK } from './utils';

export default function MilestonesTab({ stats }) {
  const { totalRevenue: totalRev, avg7Rev, totalViews, avgRPM } = stats;
  const today = new Date();

  // Define a comprehensive list of milestone targets
  const allMilestones = [
    100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000
  ];

  // Find the appropriate window of milestones to display
  let startIndex = 0;
  for (let i = 0; i < allMilestones.length; i++) {
    if (totalRev < allMilestones[i]) {
      startIndex = Math.max(0, i - 1);
      break;
    }
  }
  
  if (totalRev >= allMilestones[allMilestones.length - 1]) {
    startIndex = allMilestones.length - 3;
  }

  // To match Stitch design, we show 3 targets in the list: 1 Completed, 1 Active, 1 Upcoming.
  const targetMilestones = allMilestones.slice(startIndex, startIndex + 3);

  const milestones = targetMilestones.map(t => {
    const reached  = totalRev >= t;
    const daysLeft = reached ? 0 : Math.ceil((t - totalRev) / (avg7Rev || 1));
    const estD     = new Date(today);
    estD.setDate(today.getDate() + daysLeft);
    return {
      t, reached,
      pct:     Math.min(100, (totalRev / t) * 100),
      earned:  Math.min(totalRev, t),
      daysLeft,
      estDate: reached ? "Achieved" : `${fmtFull(estD.toISOString().split("T")[0])} · ${daysLeft}d left`,
    };
  });

  const nextMilestone = milestones.find(m => !m.reached) || milestones[milestones.length - 1];

  return (
    <div className="max-w-7xl mx-auto space-y-8 mt-6">
      {/* Header Section */}
      <div className="mb-10 text-center md:text-left">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-on-surface mb-2">Milestones</h1>
        <p className="text-on-surface-variant text-lg">Track your progress and celebrate achievements.</p>
      </div>

      {/* Next Milestone Focal Point */}
      <section className="mb-12">
        <div className="bg-surface-container-high rounded-full p-8 md:p-10 relative overflow-hidden group flex flex-col md:flex-row items-center md:justify-between gap-8">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/20 rounded-full blur-[80px] pointer-events-none"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-center md:justify-between gap-8 w-full">
            <div className="flex-1 w-full">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-surface-container p-2 rounded-xl text-primary">
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>rocket_launch</span>
                </div>
                <h2 className="text-2xl font-bold text-on-surface">Next Target: ${fmtK(nextMilestone.t).replace('.0', '')} Revenue</h2>
              </div>
              
              <div className="mb-3">
                <div className="flex justify-between text-sm mb-2 text-on-surface-variant font-medium">
                  <span>{fmtUSD(totalRev)} Current</span>
                  <span>{fmtUSD(nextMilestone.t).replace('.00', '')} Goal</span>
                </div>
                <div className="h-4 bg-surface-container-lowest rounded-full overflow-hidden w-full relative">
                  <div className="h-full bg-gradient-to-r from-primary to-primary-container rounded-full relative" style={{ width: `${nextMilestone.pct}%` }}>
                    <div className="absolute right-0 top-0 bottom-0 w-8 bg-white/20 blur-sm"></div>
                  </div>
                </div>
              </div>
              <p className="text-sm text-on-surface-variant mt-2">
                {nextMilestone.reached 
                  ? "Target achieved!" 
                  : `${fmtUSD(nextMilestone.t - totalRev)} to go. You're on track to hit this in ${nextMilestone.daysLeft} days!`
                }
              </p>
            </div>
            
            <div className="flex-shrink-0 text-center bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/15 w-full md:w-auto z-10">
              <span className="block text-4xl font-extrabold text-primary mb-1 tracking-tighter">{nextMilestone.pct.toFixed(0)}%</span>
              <span className="text-xs uppercase tracking-widest text-on-surface-variant font-medium">Completed</span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Revenue Targets */}
        <section>
          <h3 className="text-xl font-bold mb-6 text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">payments</span>
            Revenue Targets
          </h3>
          <div className="space-y-4">
            {milestones.map(m => {
              const formattedTarget = fmtK(m.t).replace('.0', '');
              if (m.reached) {
                return (
                  <div key={m.t} className="bg-surface-container-low p-6 rounded-xl relative overflow-hidden opacity-80 border border-primary/20">
                    <div className="absolute top-0 right-0 p-4">
                      <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                    </div>
                    <h4 className="text-lg font-semibold mb-1 text-on-surface">${formattedTarget} Milestone</h4>
                    <p className="text-sm text-on-surface-variant mb-4">Achieved</p>
                    <div className="h-2 bg-surface-container-lowest rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: '100%' }}></div>
                    </div>
                  </div>
                );
              } else if (m.t === nextMilestone.t) {
                return (
                  <div key={m.t} className="bg-surface-container-high p-6 rounded-xl relative">
                    <h4 className="text-lg font-semibold mb-1 text-on-surface">${formattedTarget} Milestone</h4>
                    <p className="text-sm text-on-surface-variant mb-4">Current Focus</p>
                    <div className="flex justify-between text-xs text-on-surface-variant mb-1 font-medium">
                      <span>${fmtK(totalRev).replace('.0', '')}</span>
                      <span>${formattedTarget}</span>
                    </div>
                    <div className="h-2 bg-surface-container-lowest rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-primary to-primary-container rounded-full" style={{ width: `${m.pct}%` }}></div>
                    </div>
                  </div>
                );
              } else {
                return (
                  <div key={m.t} className="bg-surface-container-low p-6 rounded-xl relative">
                    <div className="absolute top-0 right-0 p-4">
                      <span className="material-symbols-outlined text-on-surface-variant/50">lock</span>
                    </div>
                    <h4 className="text-lg font-semibold mb-1 text-on-surface opacity-70">${formattedTarget} Milestone</h4>
                    <p className="text-sm text-on-surface-variant mb-4 opacity-70">Locked</p>
                    <div className="flex justify-between text-xs text-on-surface-variant/50 mb-1 font-medium">
                      <span>${fmtK(totalRev).replace('.0', '')}</span>
                      <span>${formattedTarget}</span>
                    </div>
                    <div className="h-2 bg-surface-container-lowest rounded-full overflow-hidden">
                      <div className="h-full bg-primary/30 rounded-full" style={{ width: `${m.pct}%` }}></div>
                    </div>
                  </div>
                );
              }
            })}
          </div>
        </section>

        {/* Achievements & Badges */}
        <section>
          <h3 className="text-xl font-bold mb-6 text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">military_tech</span>
            Achievements
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {/* Badge 1 */}
            <div className={`p-6 rounded-xl flex flex-col items-center text-center transition-colors cursor-default ${avgRPM >= 15 ? 'bg-surface-container-high hover:bg-surface-container-highest group' : 'bg-surface-container-low opacity-60'}`}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 border ${avgRPM >= 15 ? 'bg-primary/10 border-primary/30 group-hover:scale-110 transition-transform duration-300' : 'bg-surface-container-lowest border-outline-variant/30'}`}>
                <span className={`material-symbols-outlined text-3xl ${avgRPM >= 15 ? 'text-primary' : 'text-on-surface-variant/50'}`} style={avgRPM >= 15 ? { fontVariationSettings: "'FILL' 1" } : {}}>trending_up</span>
              </div>
              <h4 className="text-sm font-bold text-on-surface mb-1">High RPM</h4>
              <p className="text-xs text-on-surface-variant">Crossed $15 RPM avg.</p>
            </div>

            {/* Badge 2 */}
            <div className={`p-6 rounded-xl flex flex-col items-center text-center transition-colors cursor-default ${totalViews >= 1000000 ? 'bg-surface-container-high hover:bg-surface-container-highest group' : 'bg-surface-container-low opacity-60'}`}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 border ${totalViews >= 1000000 ? 'bg-primary/10 border-primary/30 group-hover:scale-110 transition-transform duration-300' : 'bg-surface-container-lowest border-outline-variant/30'}`}>
                <span className={`material-symbols-outlined text-3xl ${totalViews >= 1000000 ? 'text-primary' : 'text-on-surface-variant/50'}`} style={totalViews >= 1000000 ? { fontVariationSettings: "'FILL' 1" } : {}}>visibility</span>
              </div>
              <h4 className="text-sm font-bold text-on-surface mb-1">1M Views</h4>
              <p className="text-xs text-on-surface-variant">Total channel views</p>
            </div>

            {/* Badge 3 */}
            <div className={`p-6 rounded-xl flex flex-col items-center text-center transition-colors cursor-default ${totalRev >= 100000 ? 'bg-surface-container-high hover:bg-surface-container-highest group' : 'bg-surface-container-low opacity-60'}`}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 border ${totalRev >= 100000 ? 'bg-primary/10 border-primary/30 group-hover:scale-110 transition-transform duration-300' : 'bg-surface-container-lowest border-outline-variant/30'}`}>
                <span className={`material-symbols-outlined text-3xl ${totalRev >= 100000 ? 'text-primary' : 'text-on-surface-variant/50'}`} style={totalRev >= 100000 ? { fontVariationSettings: "'FILL' 1" } : {}}>diamond</span>
              </div>
              <h4 className="text-sm font-bold text-on-surface mb-1">Diamond Tier</h4>
              <p className="text-xs text-on-surface-variant">Reach $100k total</p>
            </div>

            {/* Badge 4 */}
            <div className={`p-6 rounded-xl flex flex-col items-center text-center transition-colors cursor-default ${avg7Rev >= (totalRev/30)*0.01 ? 'bg-surface-container-high hover:bg-surface-container-highest group' : 'bg-surface-container-low opacity-60'}`}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 border ${avg7Rev >= (totalRev/30)*0.01 ? 'bg-primary/10 border-primary/30 group-hover:scale-110 transition-transform duration-300' : 'bg-surface-container-lowest border-outline-variant/30'}`}>
                <span className={`material-symbols-outlined text-3xl ${avg7Rev >= (totalRev/30)*0.01 ? 'text-primary' : 'text-on-surface-variant/50'}`} style={avg7Rev >= (totalRev/30)*0.01 ? { fontVariationSettings: "'FILL' 1" } : {}}>speed</span>
              </div>
              <h4 className="text-sm font-bold text-on-surface mb-1">Velocity</h4>
              <p className="text-xs text-on-surface-variant">Strong weekly growth</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
