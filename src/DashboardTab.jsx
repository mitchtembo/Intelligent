import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { fmtUSD, fmtK, fmtShort } from './utils';

function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-panel p-3 rounded-lg shadow-lg border border-outline-variant/15 z-20">
      <div className="text-xs text-on-surface-variant mb-1">{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} className="text-lg font-bold" style={{ color: p.color || "var(--text)" }}>
          {p.name}: {p.name === "Views" || p.name === "Subs" ? fmtK(p.value) : fmtUSD(p.value)}
        </div>
      ))}
    </div>
  );
}

export default function DashboardTab({ data, stats }) {
  const [timeRange, setTimeRange] = useState(30);

  const filteredData = timeRange === 0 ? data : data.slice(-timeRange);

  const chart = filteredData.map(e => ({
    d:          fmtShort(e.date),
    "Daily Rev": +e.revenue.toFixed(2),
    Views:       e.views,
    RPM:         +e.rpm.toFixed(2),
  }));

  const now = new Date();
  const currentMonthData = data.filter(e => {
    const d = new Date(e.date + "T12:00:00");
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const currentMonthRevenue = currentMonthData.reduce((sum, e) => sum + e.revenue, 0);
  const daysInCurrentMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const currentAvgDaily = currentMonthData.length > 0 ? currentMonthRevenue / currentMonthData.length : 0;
  const projectedMonthlyRevenue = currentAvgDaily * daysInCurrentMonth;

  // --- PAYOUT LOGIC ---
  const todayAtMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monthlyRevenue = {};
  data.forEach(e => {
    const d = new Date(e.date + "T12:00:00");
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthlyRevenue[monthKey] = (monthlyRevenue[monthKey] || 0) + e.revenue;
  });

  const sortedMonths = Object.keys(monthlyRevenue).sort();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  let unpaidBalance = 0;
  let pendingPayout = null;
  let rollingMonths = [];

  for (const month of sortedMonths) {
    if (month === currentMonthKey) break;

    unpaidBalance += monthlyRevenue[month];
    rollingMonths.push(month);

    if (unpaidBalance >= 100) {
      const [y, m] = month.split('-').map(Number);
      const payoutDate = new Date(y, m, 21);
      
      if (todayAtMidnight < payoutDate) {
        pendingPayout = { amount: unpaidBalance, date: payoutDate };
      }
      
      unpaidBalance = 0;
      rollingMonths = [];
    }
  }

  const currentEst = monthlyRevenue[currentMonthKey] || 0;
  const totalProgressBalance = unpaidBalance + currentEst;
  const payoutGoal = 100;
  const pct = Math.min(100, (totalProgressBalance / payoutGoal) * 100);
  
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const formattedRollingMonths = rollingMonths.map(m => monthNames[parseInt(m.split('-')[1]) - 1]);
  if (currentEst > 0 || formattedRollingMonths.length === 0) {
    formattedRollingMonths.push(monthNames[now.getMonth()] + ' (Est)');
  }
  
  const rolloverText = formattedRollingMonths.join(" + ");
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthName = monthNames[prevMonthDate.getMonth()];
  const currentMonthName = monthNames[now.getMonth()];
  const prevMonthKeyForLabel = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;
  const prevMonthEarnings = monthlyRevenue[prevMonthKeyForLabel] || 0;

  const periodLabel = timeRange === 0 ? "Lifetime total" : `Last ${timeRange} days`;
  const periodRevenue = filteredData.reduce((sum, e) => sum + e.revenue, 0);
  const periodViews = filteredData.reduce((sum, e) => sum + e.views, 0);
  const periodRPM = filteredData.length > 0 ? filteredData.reduce((sum, e) => sum + e.rpm, 0) / filteredData.length : 0;
  const periodSubs = filteredData.reduce((sum, e) => sum + e.subs, 0);

  // --- END PAYOUT LOGIC ---

  return (
    <div className="flex-grow w-full max-w-7xl mx-auto space-y-8 mt-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-on-surface mb-2">Portfolio Overview</h1>
          <p className="text-on-surface-variant text-sm md:text-base font-medium">Tracking aggregate performance metrics.</p>
        </div>
        <div className="glass-panel px-4 py-2 rounded-xl flex items-center gap-2 relative cursor-pointer">
          <select 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
            value={timeRange}
            onChange={e => setTimeRange(Number(e.target.value))}
          >
            <option value={7} className="bg-surface-container text-on-surface">Last 7 Days</option>
            <option value={30} className="bg-surface-container text-on-surface">Last 30 Days</option>
            <option value={90} className="bg-surface-container text-on-surface">Last 90 Days</option>
            <option value={0} className="bg-surface-container text-on-surface">Lifetime</option>
          </select>
          <span className="material-symbols-outlined text-primary text-sm z-10">calendar_today</span>
          <span className="text-sm font-semibold text-on-surface z-10">
             {timeRange === 0 ? "Lifetime" : `Last ${timeRange} Days`}
          </span>
          <span className="material-symbols-outlined text-on-surface-variant text-sm z-10">expand_more</span>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* KPI 1: Revenue */}
        <div className="bg-surface-container-high p-6 rounded-[24px] flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="flex justify-between items-start mb-6 z-10">
            <span className="text-sm font-semibold text-on-surface-variant uppercase tracking-wider">Revenue</span>
            <div className="bg-surface-container-lowest p-2 rounded-full">
              <span className="material-symbols-outlined text-primary">account_balance_wallet</span>
            </div>
          </div>
          <div className="z-10">
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tighter text-on-surface mb-2">{fmtUSD(periodRevenue)}</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-on-surface-variant">{periodLabel}</span>
            </div>
          </div>
        </div>

        {/* KPI 2: Views */}
        <div className="bg-surface-container-high p-6 rounded-[24px] flex flex-col justify-between relative overflow-hidden group">
          <div className="flex justify-between items-start mb-6 z-10">
            <span className="text-sm font-semibold text-on-surface-variant uppercase tracking-wider">Views</span>
            <div className="bg-surface-container-lowest p-2 rounded-full">
              <span className="material-symbols-outlined text-secondary">visibility</span>
            </div>
          </div>
          <div className="z-10">
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tighter text-on-surface mb-2">{fmtK(periodViews)}</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-on-surface-variant">{periodLabel}</span>
            </div>
          </div>
        </div>

        {/* KPI 3: Current Month */}
        <div className="bg-surface-container-high p-6 rounded-[24px] flex flex-col justify-between relative overflow-hidden group">
          <div className="flex justify-between items-start mb-6 z-10">
            <span className="text-sm font-semibold text-on-surface-variant uppercase tracking-wider">Current Month</span>
            <div className="bg-surface-container-lowest p-2 rounded-full">
              <span className="material-symbols-outlined text-tertiary">calendar_month</span>
            </div>
          </div>
          <div className="z-10">
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tighter text-on-surface mb-2">{fmtUSD(currentMonthRevenue)}</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-on-surface-variant">Est. so far this month</span>
            </div>
          </div>
        </div>

        {/* KPI 4: Avg RPM */}
        <div className="bg-surface-container-high p-6 rounded-[24px] flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent opacity-50"></div>
          <div className="flex justify-between items-start mb-6 z-10">
            <span className="text-sm font-semibold text-on-surface-variant uppercase tracking-wider">Avg RPM</span>
            <div className="bg-surface-container-lowest p-2 rounded-full">
              <span className="material-symbols-outlined text-primary">speed</span>
            </div>
          </div>
          <div className="z-10">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tighter text-gradient mb-2">
              ${periodRPM.toFixed(2)}
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-on-surface-variant">{periodLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chart Section */}
      <div className="bg-surface-container-low rounded-[32px] p-6 md:p-8 relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h3 className="text-xl font-bold text-on-surface">Revenue Over Time</h3>
            <p className="text-sm text-on-surface-variant mt-1">
              {timeRange === 0 ? "Lifetime analysis." : `Last ${timeRange} days analysis.`}
            </p>
          </div>
        </div>

        <div className="w-full h-72 md:h-96 relative flex items-end">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4edea3" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#4edea3" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="d" stroke="#86948a" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#86948a" fontSize={12} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="Daily Rev" stroke="#4edea3" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Secondary Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
        {/* Cumulative Totals */}
        <div className="bg-surface-container-high rounded-[24px] p-6 lg:col-span-1 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-on-surface mb-6">Payout Progress</h3>
            
            {pendingPayout && (
              <div className="mb-6 bg-tertiary/10 border border-tertiary/20 p-4 rounded-xl">
                <div className="flex items-center gap-2 mb-1">
                  <span className="material-symbols-outlined text-tertiary text-sm">redeem</span>
                  <span className="font-bold text-tertiary text-sm">Pending Payout</span>
                </div>
                <div className="text-2xl font-black text-on-surface mb-1">{fmtUSD(pendingPayout.amount)}</div>
                <div className="text-xs text-on-surface-variant">
                  Scheduled for {pendingPayout.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </div>
              </div>
            )}

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-on-surface-variant font-medium">Next $100 Threshold</span>
                <span className="text-on-surface font-bold">{pct.toFixed(0)}%</span>
              </div>
              <div className="h-2 w-full bg-surface-container-lowest rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary to-primary-container rounded-full" style={{ width: `${pct}%`}}></div>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-on-surface-variant line-clamp-1 flex-1 pr-2" title={rolloverText}>
                  {rolloverText}
                </span>
                <span className="text-xs font-medium text-on-surface text-right">{fmtUSD(totalProgressBalance)} / $100</span>
              </div>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-outline-variant/20">
             <div className="flex justify-between text-sm mb-2">
               <span className="text-on-surface-variant">{prevMonthName} (Finalized)</span>
               <span className="font-medium text-on-surface">{fmtUSD(prevMonthEarnings)}</span>
             </div>
             <div className="flex justify-between text-sm">
               <span className="text-on-surface-variant">{currentMonthName} (Est)</span>
               <span className="font-medium text-on-surface">{fmtUSD(currentEst)}</span>
             </div>
          </div>
        </div>

        {/* Performance Breakdown List */}
        <div className="bg-surface-container-low rounded-[24px] p-6 lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-on-surface">Recent Days</h3>
            <span className="text-xs text-on-surface-variant">{filteredData.length} entries</span>
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-2 custom-scroll">
            {filteredData.slice().reverse().map((day, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-surface-container hover:bg-surface-container-highest transition-colors rounded-xl group cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-lowest flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary">event</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors">{fmtShort(day.date)}</h4>
                    <span className="text-xs text-on-surface-variant">RPM: ${day.rpm.toFixed(2)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-on-surface">{fmtUSD(day.revenue)}</div>
                  <div className="text-xs text-primary">{fmtK(day.views)} views</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
