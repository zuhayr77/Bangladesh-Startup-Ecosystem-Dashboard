import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  ComposedChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Line,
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
        'Avg Deal Size': Math.round(avgSize / 1_000),
        'Deal Count': dealCount,
      };
    });
  }, [filtered]);

  return (
    <div className="dash-card">
      <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>Average Deal Size ($K) & Deal Count</h3>
      <p className="text-xs mb-4" style={{ color: '#6c6c6c' }}>Bars show average deal size; line shows deal count per year</p>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data}>
          <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
          <YAxis
            yAxisId="left"
            tickFormatter={(v: number) => `$${v}K`}
            tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#f4a261' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
          <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Lato' }} />
          <Bar yAxisId="left" dataKey="Avg Deal Size" fill="#002D62" name="Avg Deal Size ($K)" radius={[3, 3, 0, 0]} barSize={24} />
          <Line yAxisId="right" type="monotone" dataKey="Deal Count" stroke="#f4a261" strokeWidth={2.5} dot={{ r: 4, fill: '#f4a261' }} name="Deal Count" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
