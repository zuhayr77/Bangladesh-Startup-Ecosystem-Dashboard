import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Line, ComposedChart, Legend,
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
      const medianArr = yd.map((d) => d.amountUSD).sort((a, b) => a - b);
      const median = medianArr.length > 0
        ? medianArr.length % 2 === 0
          ? (medianArr[medianArr.length / 2 - 1] + medianArr[medianArr.length / 2]) / 2
          : medianArr[Math.floor(medianArr.length / 2)]
        : 0;
      return { year, average: avgSize, median };
    });
  }, [filtered]);

  const fmtAxis = (v: number) => {
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000) return `$${(v / 1_000).toFixed(0)}K`;
    return `$${v}`;
  };

  return (
    <div className="dash-card">
      <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>Average & Median Deal Size Over Time</h3>
      <p className="text-xs mb-4" style={{ color: '#6c6c6c' }}>Bars show average deal size; line shows median — indicating how typical deals compare to the mean</p>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data}>
          <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
          <YAxis tickFormatter={fmtAxis} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
          <Tooltip formatter={(v: number) => fmtAxis(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
          <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Lato' }} />
          <Bar dataKey="average" fill="#002D62" name="Average Deal Size" radius={[3, 3, 0, 0]} barSize={24} />
          <Line type="monotone" dataKey="median" stroke="#f4a261" strokeWidth={2.5} dot={{ r: 4, fill: '#f4a261' }} name="Median Deal Size" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
