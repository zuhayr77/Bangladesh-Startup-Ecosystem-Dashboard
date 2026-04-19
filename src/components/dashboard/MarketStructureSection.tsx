import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend,
  AreaChart, Area, ScatterChart, Scatter, ZAxis,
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

const Q_COLORS = { Q1: '#002D62', Q2: '#2E6EB5', Q3: '#7EC8F5', Q4: '#aee8fb' };

const BLUE_SCATTER = [
  '#002D62', '#0c2a4b', '#1B4A8C', '#2E6EB5', '#4A9BE8',
  '#7EC8F5', '#aee8fb', '#b0d9f7', '#c8e6ff', '#d1e9ff',
];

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

  // Quarterly — stacked area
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

  // Annual deals vs funding — scatter/bubble style
  const dealsVsFunding = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    const grouped = compressYears(years);
    return grouped.map(({ label, years: yrs }) => {
      const yd = filtered.filter((d) => yrs.includes(d.year));
      return { year: label, deals: yd.length, funding: Math.round(yd.reduce((s, d) => s + d.amountUSD, 0) / 1_000_000) };
    });
  }, [filtered]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Market Structure</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Quarterly — stacked area */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Quarterly Funding</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={quarterlyData} margin={{ top: 15, right: 10, bottom: 0, left: 0 }}>
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={(v) => `$${v} Mn`} tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => `$${v} Mn`} contentStyle={{ fontFamily: 'Inter', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Inter' }} />
              <Area type="monotone" dataKey="Q1" stackId="1" stroke={Q_COLORS.Q1} fill={Q_COLORS.Q1} fillOpacity={0.85} />
              <Area type="monotone" dataKey="Q2" stackId="1" stroke={Q_COLORS.Q2} fill={Q_COLORS.Q2} fillOpacity={0.75} />
              <Area type="monotone" dataKey="Q3" stackId="1" stroke={Q_COLORS.Q3} fill={Q_COLORS.Q3} fillOpacity={0.65} />
              <Area type="monotone" dataKey="Q4" stackId="1" stroke={Q_COLORS.Q4} fill={Q_COLORS.Q4} fillOpacity={0.55} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Annual Deals & Funding — scatter plot with blue shades */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Annual Deals & Funding</h3>
          <ResponsiveContainer width="100%" height={280}>
            <ScatterChart margin={{ top: 15, right: 10, bottom: 10, left: 10 }}>
              <XAxis type="number" dataKey="deals" name="Deals" tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} label={{ value: "Deal Count", position: "bottom", offset: -2, style: { fontSize: 11, fontFamily: 'Inter', fill: '#0c2a4b' } }} />
              <YAxis type="number" dataKey="funding" name="Funding" tickFormatter={(v) => `$${v} Mn`} tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <ZAxis range={[200, 200]} />
              <Tooltip
                content={({ payload }) => {
                  if (!payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Inter', fontSize: 13 }}>
                      <p style={{ fontWeight: 700, color: '#0c2a4b' }}>{d.year}</p>
                      <p style={{ color: '#6c6c6c' }}>Deals: {d.deals}</p>
                      <p style={{ color: '#6c6c6c' }}>Funding: ${d.funding} Mn</p>
                    </div>
                  );
                }}
              />
              <Scatter data={dealsVsFunding} fill="#002D62">
                {dealsVsFunding.map((_, i) => (
                  <Cell key={i} fill={BLUE_SCATTER[i % BLUE_SCATTER.length]} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
