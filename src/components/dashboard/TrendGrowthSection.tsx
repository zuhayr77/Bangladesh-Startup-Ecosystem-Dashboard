import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface TrendGrowthProps {
  deals: Deal[];
  showBkash: boolean;
}

const GLOBAL_COLOR = '#002d62';
const LOCAL_COLOR = '#4A9BE8';

export function TrendGrowthSection({ deals, showBkash }: TrendGrowthProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  // Merged: Funding by Source over Time (year x-axis, total funding y-axis, Global/Local stacked)
  const sourceByYear = useMemo(() => {
    const years = [...new Set(filtered.map(d => d.year))].filter(Boolean).sort();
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

    return grouped.map(({ label, years: yrs }) => {
      const yd = filtered.filter(d => yrs.includes(d.year));
      const global = yd.filter(d => d.investmentSource === 'Global').reduce((s, d) => s + d.amountUSD, 0);
      const local = yd.filter(d => d.investmentSource === 'Local').reduce((s, d) => s + d.amountUSD, 0);
      return {
        year: label,
        Global: Math.round(global / 1_000_000),
        Local: Math.round(local / 1_000_000),
      };
    });
  }, [filtered]);

  return (
    <div className="dash-card">
      <h3 className="text-sm font-semibold mb-2 font-body" style={{ color: '#0c2a4b' }}>Funding by Investment Source Over Time</h3>
      <p className="text-xs mb-4" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>
        Global vs local funding breakdown by year
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={sourceByYear} barCategoryGap="20%" margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
          <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
          <YAxis tickFormatter={(v) => `$${v} Mn`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
          <Tooltip formatter={(v: number) => `$${v} Mn`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
          <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
          <Bar dataKey="Global" stackId="a" fill={GLOBAL_COLOR} />
          <Bar dataKey="Local" stackId="a" fill={LOCAL_COLOR} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
