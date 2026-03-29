import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface RoundSectorDeepDiveProps {
  deals: Deal[];
  showBkash: boolean;
}

const ROUND_COLORS: Record<string, string> = {
  'Grant': '#7EC8F5',
  'Pre-Seed': '#aee8fb',
  'Seed': '#4A9BE8',
  'Pre-Series A': '#2E6EB5',
  'Series A': '#1B4A8C',
  'Series B+': '#002D62',
  'M&A': '#f4a261',
  'Debt': '#374151',
  'Unknown': '#9CA3AF',
};

const SECTOR_COLORS: Record<string, string> = {
  'Financial Services': '#002D62',
  'Logistics & Mobility': '#1B4A8C',
  'Ecommerce & Retail': '#f4a261',
  'Healthcare': '#4A9BE8',
  'Software, Technology & Enterprise Solutions': '#7EC8F5',
  'Consumer Services': '#374151',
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
      allRounds.forEach((r) => { row[r] = yd.filter((d) => d.round === r).reduce((s, d) => s + d.amountUSD, 0); });
      return row;
    });
  }, [filtered, allRounds]);

  const sectorByYear = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      const row: Record<string, any> = { year };
      top6Sectors.forEach((s) => { row[s] = yd.filter((d) => d.sector === s).reduce((sum, d) => sum + d.amountUSD, 0) / 1_000_000; });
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
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Funding by Round Type Over Time (Stacked, USD)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={roundByYear}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={fmtAxis} tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Inter', fontSize: 11, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 9, fontFamily: 'Inter' }} />
              {allRounds.map((r) => (
                <Bar key={r} dataKey={r} stackId="a" fill={ROUND_COLORS[r] || '#1B4A8C'} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Sum of Amount USD by Year and Sector (Top 6, $M)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sectorByYear}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => `$${v.toFixed(1)}M`} contentStyle={{ fontFamily: 'Inter', fontSize: 11, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 9, fontFamily: 'Inter' }} />
              {top6Sectors.map((s, i) => (
                <Bar key={s} dataKey={s} stackId="a" fill={SECTOR_COLORS[s] || `hsl(${210 + i * 25}, 55%, ${40 + i * 8}%)`} name={s.length > 20 ? s.slice(0, 18) + '...' : s} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
