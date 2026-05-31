
export const fmtUSD   = n => `$${(+n).toFixed(2)}`;
export const fmtK     = n => n >= 1000 ? `${(n / 1000).toFixed(1)}K` : `${Math.round(n)}`;
export const fmtShort = d => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
export const fmtFull  = d => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
export const rpm      = (rev, views) => views > 0 ? (rev / views) * 1000 : 0;

export function enrich(raw) {
  const sorted = [...raw].sort((a, b) => a.date.localeCompare(b.date));
  let cR = 0, cV = 0, cS = 0;
  return sorted.map((e, i) => {
    cR += e.revenue; cV += e.views; cS += e.subs;
    const win = sorted.slice(Math.max(0, i - 6), i + 1);
    const a7r = win.reduce((s, x) => s + x.revenue, 0) / win.length;
    const a7v = win.reduce((s, x) => s + x.views, 0) / win.length;
    return {
      ...e,
      cumRev: cR, cumViews: cV, cumSubs: cS,
      rpm: rpm(e.revenue, e.views),
      avg7Rev: a7r, avg7Views: a7v,
    };
  });
}

function mondayOf(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  const diff = d.getDay() === 0 ? -6 : 1 - d.getDay();
  const m = new Date(d);
  m.setDate(d.getDate() + diff);
  return m.toISOString().split("T")[0];
}

export function groupWeeks(entries) {
  const map = {};
  entries.forEach(e => {
    const k = mondayOf(e.date);
    if (!map[k]) map[k] = [];
    map[k].push(e);
  });
  return Object.entries(map).sort().map(([k, days]) => {
    const sun = new Date(k + "T12:00:00");
    sun.setDate(sun.getDate() + 6);
    const rev   = days.reduce((s, e) => s + e.revenue, 0);
    const views = days.reduce((s, e) => s + e.views, 0);
    const subs  = days.reduce((s, e) => s + e.subs, 0);
    return {
      key: k,
      label: `${fmtShort(k)} – ${fmtFull(sun.toISOString().split("T")[0])}`,
      revenue: rev, views, subs,
      rpm: rpm(rev, views),
      days: days.length,
      avgDaily: rev / days.length,
    };
  });
}
