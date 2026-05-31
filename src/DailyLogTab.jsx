import React, { useState } from 'react';
import { fmtUSD, fmtFull, fmtShort } from './utils';

export default function DailyLogTab({ data, onAdd }) {
  const [form, setForm] = useState({ date: "", revenue: "", views: "", subs: "" });
  const [err, setErr] = useState("");
  const [ok, setOk] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [filterDate, setFilterDate] = useState("");
  const [expandedMonths, setExpandedMonths] = useState({});
  const [visibleMonthsCount, setVisibleMonthsCount] = useState(3);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = () => {
    if (!form.date || !form.revenue || !form.views) {
      setErr("Date, revenue and views are required."); return;
    }
    const rev = parseFloat(form.revenue);
    const vw  = parseInt(form.views);
    if (isNaN(rev) || rev < 0 || isNaN(vw) || vw < 0) {
      setErr("Revenue and views must be valid positive numbers."); return;
    }
    onAdd({ date: form.date, revenue: rev, views: vw, subs: parseInt(form.subs) || 0 });
    setForm({ date: "", revenue: "", views: "", subs: "" });
    setErr(""); setOk(true);
    setTimeout(() => { setOk(false); setShowForm(false); }, 1500);
  };

  const sorted = [...data].sort((a, b) => b.date.localeCompare(a.date));
  const displayed = filterDate ? sorted.filter(e => e.date === filterDate) : sorted;

  return (
    <div className="max-w-7xl mx-auto space-y-8 mt-6">
      {/* Page Header & Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-headline font-bold text-on-surface tracking-tight">Daily Log</h2>
          <p className="text-on-surface-variant text-sm mt-1">Manage and track your daily revenue entries.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-primary to-primary-container text-on-primary font-medium px-6 py-3 rounded-xl shadow-lg shadow-primary/20 hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-lg">{showForm ? 'close' : 'add'}</span>
          {showForm ? 'Cancel' : 'Add Entry'}
        </button>
      </div>

      {showForm && (
        <div className="bg-surface-container-high p-6 rounded-xl mb-8 group">
          <h3 className="text-lg font-semibold text-on-surface mb-4">Log new day</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2 block">Date</label>
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded-xl py-2 px-3 text-on-surface focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all" />
            </div>
            <div>
              <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2 block">Revenue ($)</label>
              <input type="number" placeholder="e.g. 7.50" value={form.revenue} onChange={e => set('revenue', e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded-xl py-2 px-3 text-on-surface focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all" />
            </div>
            <div>
              <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2 block">Views</label>
              <input type="number" placeholder="e.g. 3500" value={form.views} onChange={e => set('views', e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded-xl py-2 px-3 text-on-surface focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all" />
            </div>
            <div>
              <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2 block">Subs gained</label>
              <input type="number" placeholder="e.g. 25" value={form.subs} onChange={e => set('subs', e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded-xl py-2 px-3 text-on-surface focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all" />
            </div>
          </div>
          {err && <div className="text-error text-sm mb-4">{err}</div>}
          {ok && <div className="text-primary text-sm mb-4">Entry saved successfully.</div>}
          <button onClick={submit} className="bg-primary text-on-primary font-medium px-6 py-2 rounded-xl hover:bg-primary-container transition-colors">
            Save Entry
          </button>
        </div>
      )}

      {/* Data Table */}
      <div className="bg-surface-container-low rounded-xl overflow-hidden">
        <div className="p-4 border-b border-surface-container-high flex flex-wrap justify-between items-center bg-surface-container-low gap-4">
          <div className="text-on-surface-variant font-medium">
            {filterDate ? `Stats for ${fmtFull(filterDate)}` : `All Entries (${data.length} days)`}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-on-surface-variant flex items-center gap-1"><span className="material-symbols-outlined text-[20px]">calendar_today</span> Filter Date:</span>
            <input 
              type="date"
              value={filterDate}
              onChange={e => setFilterDate(e.target.value)}
              className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg py-1.5 px-3 text-sm text-on-surface focus:ring-1 focus:ring-primary focus:border-primary outline-none"
            />
            {filterDate && (
              <button 
                onClick={() => setFilterDate("")}
                className="text-on-surface-variant hover:text-on-surface text-sm underline decoration-outline-variant underline-offset-4"
              >
                Clear
              </button>
            )}
          </div>
        </div>
        
        {displayed.length === 0 ? (
          <div className="p-8 text-center text-on-surface-variant flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-4xl opacity-50">event_busy</span>
            No entries found for this date.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-5 gap-4 p-4 text-on-surface-variant text-sm font-medium tracking-wide uppercase border-b border-surface-container-high hidden md:grid">
              <div>Date</div>
              <div>Revenue</div>
              <div>Views</div>
              <div>RPM</div>
              <div className="text-right">Actions</div>
            </div>
            
            <div className="flex flex-col h-[500px] overflow-y-auto custom-scroll pr-2 relative">
              {(() => {
                const groupedArray = [];
                let currentMonthStr = "";
                let currentGroup = null;

                displayed.forEach(entry => {
                   const d = new Date(entry.date + "T12:00:00");
                   const monthStr = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
                   if (monthStr !== currentMonthStr) {
                      currentGroup = { month: monthStr, entries: [] };
                      groupedArray.push(currentGroup);
                      currentMonthStr = monthStr;
                   }
                   currentGroup.entries.push(entry);
                });

                const visibleGroups = groupedArray.slice(0, visibleMonthsCount);
                const hasMore = visibleMonthsCount < groupedArray.length;

                return (
                  <>
                    {visibleGroups.map((group, gIndex) => {
                      const expanded = expandedMonths[group.month] !== undefined 
                        ? expandedMonths[group.month] 
                        : (gIndex === 0 || filterDate !== ""); // auto-expand if filtered
                      
                      return (
                        <div key={group.month} className="border-b border-surface-container-high/50 last:border-0 pb-2 mb-4 last:mb-0">
                          <button 
                            onClick={() => setExpandedMonths(p => ({ ...p, [group.month]: !expanded }))}
                            className="w-[calc(100%-1rem)] px-4 py-3 bg-surface-container-high/20 hover:bg-surface-container-high/40 transition-colors flex justify-between items-center gap-2 rounded-lg mb-2 mx-2"
                          >
                              <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary text-sm">calendar_today</span>
                                <h3 className="text-sm font-bold uppercase tracking-widest text-on-surface">{group.month}</h3>
                              </div>
                              <div className="flex items-center text-on-surface-variant text-sm gap-2">
                                <span>{group.entries.length} entries</span>
                                <span className="material-symbols-outlined">{expanded ? 'expand_less' : 'expand_more'}</span>
                              </div>
                          </button>
                          
                          {expanded && (
                            <div className="flex flex-col gap-2 p-2">
                              {group.entries.map((e, i) => {
                        const dayParts = fmtShort(e.date).split(' ');
                        return (
                          <div key={e.date} className="bg-surface-container-high hover:bg-surface-container-highest transition-colors rounded-xl p-4 grid grid-cols-1 md:grid-cols-5 gap-4 items-center group">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary font-medium">
                                {dayParts[1]}
                              </div>
                              <div>
                                <div className="text-on-surface font-medium">{fmtFull(e.date)}</div>
                                <div className="text-on-surface-variant text-xs md:hidden">{dayParts[0]}</div>
                              </div>
                            </div>
                            <div>
                              <div className="text-on-surface-variant text-xs mb-1 md:hidden">Revenue</div>
                              <div className="text-primary font-semibold text-lg">{fmtUSD(e.revenue)}</div>
                            </div>
                            <div>
                              <div className="text-on-surface-variant text-xs mb-1 md:hidden">Views</div>
                              <div className="text-on-surface">{e.views.toLocaleString()}</div>
                            </div>
                            <div>
                              <div className="text-on-surface-variant text-xs mb-1 md:hidden">RPM</div>
                              <div className="text-secondary">${e.rpm.toFixed(2)}</div>
                            </div>
                            <div className="flex items-center justify-end gap-2 md:opacity-0 group-hover:opacity-100 transition-opacity">
                              <span className="text-on-surface-variant text-xs">{e.subs} subs</span>
                            </div>
                          </div>
                        );
                      })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    
                    {hasMore && (
                      <div className="p-6 flex justify-center sticky bottom-0 bg-gradient-to-t from-surface-container-low to-transparent pt-10">
                        <button 
                          onClick={() => setVisibleMonthsCount(p => p + 3)}
                          className="bg-surface-container-high text-on-surface hover:text-primary transition-colors flex items-center gap-2 px-6 py-3 rounded-full shadow-lg border border-outline-variant/20 hover:border-primary/50"
                        >
                          <span className="material-symbols-outlined text-sm">autorenew</span>
                          Load More Months
                        </button>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
        </>
        )}
      </div>
    </div>
  );
}
