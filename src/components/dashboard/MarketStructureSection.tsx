import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

interface MarketStructureProps {
  deals: Deal[];
  showBkash: boolean;
}

export function MarketStructureSection({ deals, showBkash }: MarketStructureProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const stageData = useMemo(() => {
    const stages: Record<string, number> = {};
    filtered.forEach((d) => { if (d.stage) stages[d.stage] = (stages[d.stage] || 0) + d.amountUSD; });
    return Object.entries(stages).sort((a, b) => b[1] - a[1]).map(([stage, amount]) => ({ stage, amount }));
  }, [filtered]);

  const quarterlyData = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      return {
        year,
        Q1: yd.filter((d) => d.quarter === "Q1").reduce((s, d) => s + d.amountUSD, 0),
        Q2: yd.filter((d) => d.quarter === "Q2").reduce((s, d) => s + d.amountUSD, 0),
        Q3: yd.filter((d) => d.quarter === "Q3").reduce((s, d) => s + d.amountUSD, 0),
        Q4: yd.filter((d) => d.quarter === "Q4").reduce((s, d) => s + d.amountUSD, 0),
      };
    });
  }, [filtered]);

  const dealsVsFunding = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      return { year, deals: yd.length, funding: yd.reduce((s, d) => s + d.amountUSD, 0) };
    });
  }, [filtered]);

  const fmtAxis = (v: number) => {
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(0)}M`;
    if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
    return v.toString();
  };

  return (
    <div>
      <h2 className="dash-section-title mb-4">Market Structure & Distribution</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Funding by Investment Stage</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stageData} barCategoryGap="30%">
              <XAxis dataKey="stage" tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={fmtAxis} tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Bar dataKey="amount" fill="#021b3b" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Quarterly Funding Distribution (USD)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={quarterlyData}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={fmtAxis} tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Inter' }} />
              <Bar dataKey="Q1" stackId="a" fill="#002D62" />
              <Bar dataKey="Q2" stackId="a" fill="#2E6EB5" />
              <Bar dataKey="Q3" stackId="a" fill="#7EC8F5" />
              <Bar dataKey="Q4" stackId="a" fill="#aee8fb" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card lg:col-span-2">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Deals Per Year vs. Funding Volume</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dealsVsFunding}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis yAxisId="left" tickFormatter={fmtAxis} tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number, name: string) => name === 'Funding (USD)' ? formatUSD(v) : v} contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Inter' }} />
              <Bar yAxisId="left" dataKey="funding" fill="#021b3b" name="Funding (USD)" radius={[3, 3, 0, 0]} />
              <Bar yAxisId="right" dataKey="deals" fill="#aee8fb" name="Deal Count" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
