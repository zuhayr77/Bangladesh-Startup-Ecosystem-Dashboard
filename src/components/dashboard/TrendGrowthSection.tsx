import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, Cell,
} from "recharts";

interface TrendGrowthProps {
  deals: Deal[];
  showBkash: boolean;
}

const SECTOR_COLORS: Record<string, string> = {
  'Financial Services': '#002D62',
  'Logistics & Mobility': '#2E6EB5',
  'Ecommerce & Retail': '#f4a261',
  'Healthcare': '#4A9BE8',
  'Software, Technology & Enterprise Solutions': '#7EC8F5',
};

const BLUE_SHADES = [
  '#002D62', '#0c2a4b', '#1B4A8C', '#2E6EB5', '#4A9BE8',
  '#7EC8F5', '#aee8fb', '#b0d9f7', '#c8e6ff', '#d1e9ff',
  '#bfefff', '#e6f8ff', '#f0f6fb', '#d9f3ff',
];

export function TrendGrowthSection({ deals, showBkash }: TrendGrowthProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const top5Sectors = useMemo(() => {
    const sectors: Record<string, number> = {};
    filtered.forEach((d) => { if (d.sector) sectors[d.sector] = (sectors[d.sector] || 0) + d.amountUSD; });
    return Object.entries(sectors).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([s]) => s);
  }, [filtered]);

  const trendData = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      const row: Record<string, any> = { year };
      top5Sectors.forEach((s) => { row[s] = yd.filter((d) => d.sector === s).reduce((sum, d) => sum + d.amountUSD, 0); });
      return row;
    });
  }, [filtered, top5Sectors]);

  const yoyGrowth = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    const yearTotals = years.map((y) => ({ year: y, total: filtered.filter((d) => d.year === y).reduce((s, d) => s + d.amountUSD, 0) }));
    return yearTotals.map((yt, i) => ({
      year: yt.year,
      growth: i === 0 ? 0 : yearTotals[i - 1].total > 0 ? Math.round(((yt.total - yearTotals[i - 1].total) / yearTotals[i - 1].total) * 100) : 0,
    }));
  }, [filtered]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Trends & Growth</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Top 5 Sectors — Funding Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={(v) => v >= 1_000_000 ? `$${Math.round(v / 1_000_000)}M` : `$${Math.round(v / 1_000)}K`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Lato' }} />
              {top5Sectors.map((s) => (
                <Line key={s} type="monotone" dataKey={s} stroke={SECTOR_COLORS[s] || '#1B4A8C'} strokeWidth={2} dot={{ r: 2 }} name={s.length > 25 ? s.slice(0, 22) + '…' : s} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Year-over-Year Growth</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={yoyGrowth}>
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={(v) => `${Math.round(v)}%`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => `${Math.round(v)}%`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Bar dataKey="growth" radius={[3, 3, 0, 0]}>
                {yoyGrowth.map((entry, i) => (
                  <Cell key={i} fill={entry.growth >= 0 ? BLUE_SHADES[i % BLUE_SHADES.length] : '#f4a261'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
