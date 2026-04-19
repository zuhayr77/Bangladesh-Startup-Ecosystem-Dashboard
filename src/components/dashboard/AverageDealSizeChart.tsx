import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Line, ComposedChart, Bar,
} from "recharts";

interface AverageDealSizeChartProps {
  deals: Deal[];
  showBkash: boolean;
}

export function AverageDealSizeChart({ deals, showBkash }: AverageDealSizeChartProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const data = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      const totalFunding = yd.reduce((s, d) => s + d.amountUSD, 0);
      const dealCount = yd.length;
      const avgSize = dealCount > 0 ? totalFunding / dealCount : 0;
      return {
        year,
        'Avg Deal Size': +(avgSize / 1_000_000).toFixed(2),
        'Deal Count': dealCount,
      };
    });
  }, [filtered]);

  return (
    <div className="dash-card">
      <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Average Deal Size & Deal Count</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} />
          <YAxis
            yAxisId="left"
            tickFormatter={(v: number) => `$${v} Mn`}
            tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#6c6c6c' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#f4a261' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip contentStyle={{ fontFamily: 'Inter', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
          <Area yAxisId="left" type="monotone" dataKey="Avg Deal Size" stroke="#002D62" fill="#002D62" fillOpacity={0.2} strokeWidth={2.5} name="Avg Deal Size ($Mn)" />
          <Area yAxisId="right" type="monotone" dataKey="Deal Count" stroke="#f4a261" fill="#f4a261" fillOpacity={0.15} strokeWidth={2} name="Deal Count" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
