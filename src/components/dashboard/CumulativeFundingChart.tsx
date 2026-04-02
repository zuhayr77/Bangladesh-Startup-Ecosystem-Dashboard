import { Deal, formatUSD } from "@/hooks/useSheetData";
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
        Global: cumGlobal / 1_000_000,
        Local: cumLocal / 1_000_000,
        Total: (cumGlobal + cumLocal) / 1_000_000,
      };
    });
  }, [filtered]);

  const ticks = [0, 100, 250, 500, 750, 1000, 1500];

  return (
    <div className="dash-card">
      <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>Cumulative Funding Over Time ($M)</h3>
      <p className="text-xs mb-4" style={{ color: '#6c6c6c' }}>Running total of Global vs Local investment since 2010</p>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
          <YAxis
            ticks={ticks}
            domain={[0, 'auto']}
            tickFormatter={(v: number) => `$${v}M`}
            tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip formatter={(v: number) => `$${(v ?? 0).toFixed(0)}M`} contentStyle={{ fontFamily: 'Lato', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
          <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Lato' }} />
          <Area type="monotone" dataKey="Global" stackId="1" stroke="#002D62" fill="#002D62" fillOpacity={0.85} strokeWidth={2} />
          <Area type="monotone" dataKey="Local" stackId="1" stroke="#f4a261" fill="#f4a261" fillOpacity={0.75} strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
