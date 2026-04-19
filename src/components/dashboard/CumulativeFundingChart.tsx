import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

interface CumulativeFundingChartProps {
  deals: Deal[];
  showBkash: boolean;
}

export function CumulativeFundingChart({ deals, showBkash }: CumulativeFundingChartProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const data = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    let cumGlobal = 0;
    let cumLocal = 0;
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      cumGlobal += yd.filter((d) => d.investmentSource === "Global").reduce((s, d) => s + d.amountUSD, 0);
      cumLocal += yd.filter((d) => d.investmentSource === "Local").reduce((s, d) => s + d.amountUSD, 0);
      return {
        year,
        Global: Math.round(cumGlobal / 1_000_000),
        Local: Math.round(cumLocal / 1_000_000),
        Total: Math.round((cumGlobal + cumLocal) / 1_000_000),
      };
    });
  }, [filtered]);

  const ticks = [0, 100, 250, 500, 750, 1000, 1500];

  return (
    <div className="dash-card">
      <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Cumulative Funding Over Time</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data} margin={{ top: 20, right: 10, bottom: 0, left: 0 }}>
          <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} />
          <YAxis
            ticks={ticks}
            domain={[0, 'auto']}
            tickFormatter={(v: number) => `$${v} Mn`}
            tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#6c6c6c' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip formatter={(v: number) => `$${v ?? 0} Mn`} contentStyle={{ fontFamily: 'Inter', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
          <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Inter' }} />
          <Area type="monotone" dataKey="Global" stackId="1" stroke="#002D62" fill="#002D62" fillOpacity={0.85} strokeWidth={2} />
          <Area type="monotone" dataKey="Local" stackId="1" stroke="#f4a261" fill="#f4a261" fillOpacity={0.75} strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
