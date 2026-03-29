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
  'Financial Services': 'hsl(213, 62%, 15%)',
  'Logistics & Mobility': 'hsl(204, 85%, 55%)',
  'Ecommerce & Retail': 'hsl(43, 96%, 56%)',
  'Healthcare': 'hsl(152, 55%, 45%)',
  'Software, Technology & Enterprise Solutions': 'hsl(25, 95%, 55%)',
};

export function TrendGrowthSection({ deals, showBkash }: TrendGrowthProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  // Top 5 sectors
  const top5Sectors = useMemo(() => {
    const sectors: Record<string, number> = {};
    filtered.forEach((d) => {
      if (d.sector) sectors[d.sector] = (sectors[d.sector] || 0) + d.amountUSD;
    });
    return Object.entries(sectors).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([s]) => s);
  }, [filtered]);

  const trendData = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      const row: Record<string, any> = { year };
      top5Sectors.forEach((s) => {
        row[s] = yd.filter((d) => d.sector === s).reduce((sum, d) => sum + d.amountUSD, 0);
      });
      return row;
    });
  }, [filtered, top5Sectors]);

  const yoyGrowth = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    const yearTotals = years.map((y) => ({
      year: y,
      total: filtered.filter((d) => d.year === y).reduce((s, d) => s + d.amountUSD, 0),
    }));
    return yearTotals.map((yt, i) => ({
      year: yt.year,
      growth: i === 0 ? 0 : yearTotals[i - 1].total > 0 ? ((yt.total - yearTotals[i - 1].total) / yearTotals[i - 1].total) * 100 : 0,
    }));
  }, [filtered]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Trend & Growth Analysis</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold text-foreground mb-4 font-body">Funding Trend By Sector (Top 5 Sectors, USD)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} />
              <YAxis tickFormatter={(v) => v >= 1_000_000 ? `${(v / 1_000_000).toFixed(0)}M` : `${(v / 1_000).toFixed(0)}K`} tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Inter', fontSize: 11, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Inter' }} />
              {top5Sectors.map((s) => (
                <Line key={s} type="monotone" dataKey={s} stroke={SECTOR_COLORS[s] || 'hsl(var(--dash-navy))'} strokeWidth={2} dot={{ r: 2 }} name={s.length > 25 ? s.slice(0, 22) + '...' : s} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold text-foreground mb-4 font-body">Year-on-Year Funding Growth (%)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={yoyGrowth}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} />
              <YAxis tickFormatter={(v) => `${v.toFixed(0)}%`} tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => `${v.toFixed(1)}%`} contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="growth" radius={[3, 3, 0, 0]}>
                {yoyGrowth.map((entry, i) => (
                  <Cell key={i} fill={entry.growth >= 0 ? 'hsl(var(--dash-navy))' : 'hsl(var(--dash-red))'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
