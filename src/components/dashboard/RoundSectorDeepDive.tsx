import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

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

export function RoundSectorDeepDive({ deals, showBkash }: RoundSectorDeepDiveProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);
  const allRounds = useMemo(() => [...new Set(filtered.map((d) => d.round).filter(Boolean))], [filtered]);

  const roundByYear = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    const grouped: { label: string; years: string[] }[] = [];
    let earlyYears: string[] = [];
    for (const y of years) {
      if (parseInt(y) <= 2017) {
        earlyYears.push(y);
      } else {
        if (earlyYears.length > 0) {
          grouped.push({ label: '2010–17', years: earlyYears });
          earlyYears = [];
        }
        grouped.push({ label: y, years: [y] });
      }
    }
    if (earlyYears.length > 0) grouped.push({ label: '2010–17', years: earlyYears });

    return grouped.map(({ label, years: yrs }) => {
      const yd = filtered.filter((d) => yrs.includes(d.year));
      const row: Record<string, any> = { year: label };
      allRounds.forEach((r) => { row[r] = Math.round(yd.filter((d) => d.round === r).reduce((s, d) => s + d.amountUSD, 0) / 1_000_000); });
      return row;
    });
  }, [filtered, allRounds]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Round Analysis</h2>
      <div className="dash-card">
        <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Funding by Round Over Time</h3>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={roundByYear} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
            <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
            <YAxis tickFormatter={(v) => `$${v} Mn`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
            <Tooltip formatter={(v: number) => `$${v} Mn`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
            <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
            {allRounds.map((r) => (
              <Area key={r} type="monotone" dataKey={r} stackId="1" stroke={ROUND_COLORS[r] || '#1B4A8C'} fill={ROUND_COLORS[r] || '#1B4A8C'} fillOpacity={0.7} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
