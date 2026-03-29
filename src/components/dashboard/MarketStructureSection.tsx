import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
  ScatterChart, Scatter, ZAxis, Cell,
} from "recharts";

interface MarketStructureProps {
  deals: Deal[];
  showBkash: boolean;
}

const COLORS = [
  'hsl(213, 62%, 15%)', 'hsl(204, 85%, 55%)', 'hsl(43, 96%, 56%)',
  'hsl(152, 55%, 45%)', 'hsl(25, 95%, 55%)', 'hsl(0, 72%, 55%)',
  'hsl(270, 55%, 55%)', 'hsl(180, 55%, 45%)', 'hsl(330, 65%, 55%)',
  'hsl(85, 55%, 50%)', 'hsl(213, 45%, 25%)', 'hsl(204, 85%, 72%)',
];

export function MarketStructureSection({ deals, showBkash }: MarketStructureProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  // Funding by Stage
  const stageData = useMemo(() => {
    const stages: Record<string, number> = {};
    filtered.forEach((d) => {
      if (d.stage) stages[d.stage] = (stages[d.stage] || 0) + d.amountUSD;
    });
    return Object.entries(stages)
      .sort((a, b) => b[1] - a[1])
      .map(([stage, amount]) => ({ stage, amount }));
  }, [filtered]);

  // Quarterly Funding Distribution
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

  // Deals per year vs funding volume
  const dealsVsFunding = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      return {
        year,
        deals: yd.length,
        funding: yd.reduce((s, d) => s + d.amountUSD, 0),
      };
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
          <h3 className="text-sm font-semibold text-foreground mb-4 font-body">Funding by Investment Stage</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stageData} barCategoryGap="30%">
              <XAxis dataKey="stage" tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} />
              <YAxis tickFormatter={fmtAxis} tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="amount" fill="hsl(var(--dash-navy))" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold text-foreground mb-4 font-body">Quarterly Funding Distribution (USD)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={quarterlyData}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} />
              <YAxis tickFormatter={fmtAxis} tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Inter' }} />
              <Bar dataKey="Q1" stackId="a" fill="hsl(var(--dash-navy))" />
              <Bar dataKey="Q2" stackId="a" fill="hsl(var(--dash-blue))" />
              <Bar dataKey="Q3" stackId="a" fill="hsl(var(--dash-gold))" />
              <Bar dataKey="Q4" stackId="a" fill="hsl(var(--dash-green))" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card lg:col-span-2">
          <h3 className="text-sm font-semibold text-foreground mb-4 font-body">Deals Per Year vs. Funding Volume</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dealsVsFunding}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} />
              <YAxis yAxisId="left" tickFormatter={fmtAxis} tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number, name: string) => name === 'funding' ? formatUSD(v) : v} contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Inter' }} />
              <Bar yAxisId="left" dataKey="funding" fill="hsl(var(--dash-navy))" name="Funding (USD)" radius={[3, 3, 0, 0]} />
              <Bar yAxisId="right" dataKey="deals" fill="hsl(var(--dash-blue-light))" name="Deal Count" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
