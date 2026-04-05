import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Cell,
} from "recharts";

interface MarketStructureProps {
  deals: Deal[];
  showBkash: boolean;
}

const STAGE_COLORS: Record<string, string> = {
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

export function MarketStructureSection({ deals, showBkash }: MarketStructureProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const stageData = useMemo(() => {
    const rounds: Record<string, number> = {};
    filtered.forEach((d) => {
      const r = d.round || 'Unknown';
      rounds[r] = (rounds[r] || 0) + d.amountUSD;
    });
    return Object.entries(rounds)
      .sort((a, b) => b[1] - a[1])
      .map(([round, amount]) => ({ round, amount }));
  }, [filtered]);

  // Compress 2010-2017 into one bucket for quarterly
  const quarterlyData = useMemo(() => {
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
      return {
        year: label,
        Q1: yd.filter((d) => d.quarter === "Q1").reduce((s, d) => s + d.amountUSD, 0),
        Q2: yd.filter((d) => d.quarter === "Q2").reduce((s, d) => s + d.amountUSD, 0),
        Q3: yd.filter((d) => d.quarter === "Q3").reduce((s, d) => s + d.amountUSD, 0),
        Q4: yd.filter((d) => d.quarter === "Q4").reduce((s, d) => s + d.amountUSD, 0),
      };
    });
  }, [filtered]);

  // Compress 2010-2017 for deals vs funding
  const dealsVsFunding = useMemo(() => {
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
      return { year: label, deals: yd.length, funding: yd.reduce((s, d) => s + d.amountUSD, 0) };
    });
  }, [filtered]);

  const fmtAxis = (v: number) => {
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(0)}M`;
    if (v >= 1_000) return `$${(v / 1_000).toFixed(0)}K`;
    return `$${v}`;
  };

  return (
    <div>
      <h2 className="dash-section-title mb-4">Market Structure</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Funding by Round</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stageData} barCategoryGap="30%">
              <XAxis dataKey="round" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} interval={0} angle={-20} textAnchor="end" height={50} />
              <YAxis tickFormatter={fmtAxis} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Bar dataKey="amount" radius={[3, 3, 0, 0]}>
                {stageData.map((entry, i) => (
                  <Cell key={i} fill={STAGE_COLORS[entry.round] || '#1B4A8C'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Quarterly Funding</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={quarterlyData}>
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={fmtAxis} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Lato' }} />
              <Bar dataKey="Q1" stackId="a" fill="#002D62" />
              <Bar dataKey="Q2" stackId="a" fill="#2E6EB5" />
              <Bar dataKey="Q3" stackId="a" fill="#7EC8F5" />
              <Bar dataKey="Q4" stackId="a" fill="#aee8fb" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card lg:col-span-2">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Annual Deals & Funding</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={dealsVsFunding}>
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis yAxisId="left" tickFormatter={fmtAxis} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number, name: string) => name === 'Funding' ? formatUSD(v) : v} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Lato' }} />
              <Bar yAxisId="left" dataKey="funding" fill="#021b3b" name="Funding" radius={[3, 3, 0, 0]} />
              <Bar yAxisId="right" dataKey="deals" fill="#aee8fb" name="Deals" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
