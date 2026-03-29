import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

interface RoundSectorDeepDiveProps {
  deals: Deal[];
  showBkash: boolean;
}

const ROUND_COLORS: Record<string, string> = {
  'Grant': 'hsl(152, 55%, 45%)',
  'Pre-Seed': 'hsl(85, 55%, 50%)',
  'Seed': 'hsl(43, 96%, 56%)',
  'Pre-Series A': 'hsl(25, 95%, 55%)',
  'Series A': 'hsl(204, 85%, 55%)',
  'Series B+': 'hsl(213, 62%, 15%)',
  'M&A': 'hsl(0, 72%, 55%)',
  'Debt': 'hsl(270, 55%, 55%)',
  'Unknown': 'hsl(0, 0%, 70%)',
};

const SECTOR_COLORS: Record<string, string> = {
  'Financial Services': 'hsl(213, 62%, 15%)',
  'Logistics & Mobility': 'hsl(204, 85%, 55%)',
  'Ecommerce & Retail': 'hsl(43, 96%, 56%)',
  'Healthcare': 'hsl(152, 55%, 45%)',
  'Software, Technology & Enterprise Solutions': 'hsl(25, 95%, 55%)',
  'Consumer Services': 'hsl(0, 72%, 55%)',
};

export function RoundSectorDeepDive({ deals, showBkash }: RoundSectorDeepDiveProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const allRounds = useMemo(() => [...new Set(filtered.map((d) => d.round).filter(Boolean))], [filtered]);
  const top6Sectors = useMemo(() => {
    const sectors: Record<string, number> = {};
    filtered.forEach((d) => { if (d.sector) sectors[d.sector] = (sectors[d.sector] || 0) + d.amountUSD; });
    return Object.entries(sectors).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([s]) => s);
  }, [filtered]);

  const roundByYear = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      const row: Record<string, any> = { year };
      allRounds.forEach((r) => {
        row[r] = yd.filter((d) => d.round === r).reduce((s, d) => s + d.amountUSD, 0);
      });
      return row;
    });
  }, [filtered, allRounds]);

  const sectorByYear = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      const row: Record<string, any> = { year };
      top6Sectors.forEach((s) => {
        row[s] = yd.filter((d) => d.sector === s).reduce((sum, d) => sum + d.amountUSD, 0) / 1_000_000;
      });
      return row;
    });
  }, [filtered, top6Sectors]);

  const fmtAxis = (v: number) => {
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(0)}M`;
    if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
    return v.toString();
  };

  return (
    <div>
      <h2 className="dash-section-title mb-4">Round & Sector Deep Dive</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold text-foreground mb-4 font-body">Funding by Round Type Over Time (Stacked, USD)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={roundByYear}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} />
              <YAxis tickFormatter={fmtAxis} tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Inter', fontSize: 11, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 9, fontFamily: 'Inter' }} />
              {allRounds.map((r) => (
                <Bar key={r} dataKey={r} stackId="a" fill={ROUND_COLORS[r] || 'hsl(var(--dash-navy))'} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold text-foreground mb-4 font-body">Sum of Amount USD by Year and Sector (Top 6, $M)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sectorByYear}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => `$${v.toFixed(1)}M`} contentStyle={{ fontFamily: 'Inter', fontSize: 11, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 9, fontFamily: 'Inter' }} />
              {top6Sectors.map((s, i) => (
                <Bar key={s} dataKey={s} stackId="a" fill={SECTOR_COLORS[s] || `hsl(${(i * 60) % 360}, 55%, 50%)`} name={s.length > 20 ? s.slice(0, 18) + '...' : s} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
