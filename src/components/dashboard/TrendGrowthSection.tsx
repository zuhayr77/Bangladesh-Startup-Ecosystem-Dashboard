import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

interface TrendGrowthProps {
  deals: Deal[];
  showBkash: boolean;
}

const SECTOR_COLORS: Record<string, string> = {
  'Financial Services': '#002D62',
  'Logistics & Mobility': '#2E6EB5',
  'Ecommerce & Retail': '#f4a261',
  'Healthcare': '#4A9BE8',
  'Software, Technology & Enterprise Solutions': '#7EC8F5',
};

export function TrendGrowthSection({ deals, showBkash }: TrendGrowthProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const top5Sectors = useMemo(() => {
    const sectors: Record<string, number> = {};
    filtered.forEach((d) => { if (d.sector) sectors[d.sector] = (sectors[d.sector] || 0) + d.amountUSD; });
    return Object.entries(sectors).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([s]) => s);
  }, [filtered]);

  const trendData = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      const row: Record<string, any> = { year };
      top5Sectors.forEach((s) => { row[s] = Math.round(yd.filter((d) => d.sector === s).reduce((sum, d) => sum + d.amountUSD, 0) / 1_000_000); });
      return row;
    });
  }, [filtered, top5Sectors]);

  return (
    <div className="dash-card">
      <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Top 5 Sectors — Funding Trend</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={trendData} margin={{ top: 20, right: 10, bottom: 0, left: 0 }}>
          <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
          <YAxis tickFormatter={(v) => `$${v} Mn`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
          <Tooltip formatter={(v: number) => `$${v} Mn`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
          <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
          {top5Sectors.map((s) => (
            <Line key={s} type="monotone" dataKey={s} stroke={SECTOR_COLORS[s] || '#1B4A8C'} strokeWidth={2} dot={{ r: 2 }} name={s.length > 25 ? s.slice(0, 22) + '…' : s} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
