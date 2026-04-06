import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  ComposedChart, Line, Area, AreaChart,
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

function compressYears(years: string[]) {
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
  return grouped;
}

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

  // Quarterly — stacked area instead of bar
  const quarterlyData = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    const grouped = compressYears(years);
    return grouped.map(({ label, years: yrs }) => {
      const yd = filtered.filter((d) => yrs.includes(d.year));
      return {
        year: label,
        Q1: Math.round(yd.filter((d) => d.quarter === "Q1").reduce((s, d) => s + d.amountUSD, 0) / 1_000_000),
        Q2: Math.round(yd.filter((d) => d.quarter === "Q2").reduce((s, d) => s + d.amountUSD, 0) / 1_000_000),
        Q3: Math.round(yd.filter((d) => d.quarter === "Q3").reduce((s, d) => s + d.amountUSD, 0) / 1_000_000),
        Q4: Math.round(yd.filter((d) => d.quarter === "Q4").reduce((s, d) => s + d.amountUSD, 0) / 1_000_000),
      };
    });
  }, [filtered]);

  // Deals vs funding — composed chart (bar + line)
  const dealsVsFunding = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    const grouped = compressYears(years);
    return grouped.map(({ label, years: yrs }) => {
      const yd = filtered.filter((d) => yrs.includes(d.year));
      return { year: label, deals: yd.length, funding: Math.round(yd.reduce((s, d) => s + d.amountUSD, 0) / 1_000_000) };
    });
  }, [filtered]);

  const fmtAxis = (v: number) => `$${v} Mn`;

  return (
    <div>
      <h2 className="dash-section-title mb-4">Market Structure</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Funding by Round</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stageData} barCategoryGap="30%">
              <XAxis dataKey="round" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} interval={0} angle={-20} textAnchor="end" height={50} />
              <YAxis tickFormatter={(v) => `$${Math.round(v / 1_000_000)} Mn`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Bar dataKey="amount" radius={[3, 3, 0, 0]}>
                {stageData.map((entry, i) => (
                  <Cell key={i} fill={STAGE_COLORS[entry.round] || '#1B4A8C'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Quarterly — stacked area */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Quarterly Funding</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={quarterlyData}>
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={(v) => `$${v} Mn`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => `$${v} Mn`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Area type="monotone" dataKey="Q1" stackId="1" stroke="#002D62" fill="#002D62" fillOpacity={0.85} />
              <Area type="monotone" dataKey="Q2" stackId="1" stroke="#2E6EB5" fill="#2E6EB5" fillOpacity={0.75} />
              <Area type="monotone" dataKey="Q3" stackId="1" stroke="#7EC8F5" fill="#7EC8F5" fillOpacity={0.65} />
              <Area type="monotone" dataKey="Q4" stackId="1" stroke="#aee8fb" fill="#aee8fb" fillOpacity={0.55} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Annual Deals & Funding — composed: bar + line */}
        <div className="dash-card lg:col-span-2">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Annual Deals & Funding</h3>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={dealsVsFunding}>
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis yAxisId="left" tickFormatter={(v) => `$${v} Mn`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#f4a261' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Bar yAxisId="left" dataKey="funding" fill="#021b3b" name="Funding (Mn)" radius={[3, 3, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="deals" stroke="#f4a261" strokeWidth={2.5} dot={{ r: 4, fill: '#f4a261' }} name="Deals" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
