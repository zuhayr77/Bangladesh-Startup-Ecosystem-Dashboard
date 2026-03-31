import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, LabelList,
} from "recharts";

interface SegmentedStackedChartProps {
  deals: Deal[];
  showBkash: boolean;
}

const STAGE_COLORS: Record<string, string> = {
  'Early Stage': '#7EC8F5',
  'Growth Stage': '#2E6EB5',
  'Late Stage': '#002D62',
};

export function SegmentedStackedChart({ deals, showBkash }: SegmentedStackedChartProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const data = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    const earlyRounds = ['Grant', 'Pre-Seed', 'Seed'];
    const growthRounds = ['Pre-Series A', 'Series A'];

    // Group sparse early years together
    const grouped: { label: string; years: string[] }[] = [];
    let earlyYears: string[] = [];
    for (const y of years) {
      const num = parseInt(y);
      if (num <= 2017) {
        earlyYears.push(y);
      } else {
        if (earlyYears.length > 0) {
          grouped.push({ label: earlyYears.length > 1 ? `${earlyYears[0]}-${earlyYears[earlyYears.length - 1]}` : earlyYears[0], years: earlyYears });
          earlyYears = [];
        }
        grouped.push({ label: y, years: [y] });
      }
    }
    if (earlyYears.length > 0) {
      grouped.push({ label: earlyYears.length > 1 ? `${earlyYears[0]}-${earlyYears[earlyYears.length - 1]}` : earlyYears[0], years: earlyYears });
    }

    return grouped.map(({ label, years: yrs }) => {
      const yd = filtered.filter((d) => yrs.includes(d.year));
      const early = yd.filter((d) => earlyRounds.includes(d.round)).reduce((s, d) => s + d.amountUSD, 0);
      const growth = yd.filter((d) => growthRounds.includes(d.round)).reduce((s, d) => s + d.amountUSD, 0);
      const late = yd.filter((d) => !earlyRounds.includes(d.round) && !growthRounds.includes(d.round)).reduce((s, d) => s + d.amountUSD, 0);
      const total = early + growth + late;
      return {
        year: label,
        'Early Stage': Math.round(early / 1_000_000),
        'Growth Stage': Math.round(growth / 1_000_000),
        'Late Stage': Math.round(late / 1_000_000),
        total: Math.round(total / 1_000_000),
      };
    });
  }, [filtered]);

  return (
    <div className="dash-card">
      <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>Funding by Stage ($M)</h3>
      <p className="text-xs mb-4" style={{ color: '#6c6c6c' }}>Early = Grant/Pre-Seed/Seed · Growth = Pre-Series A/A · Late = Series B+ & other</p>
      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={data} barCategoryGap="25%">
          <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
          <Tooltip formatter={(v: number) => `$${v}M`} contentStyle={{ fontFamily: 'Lato', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
          <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Lato' }} />
          <Bar dataKey="Late Stage" stackId="a" fill={STAGE_COLORS['Late Stage']}>
            <LabelList dataKey="Late Stage" position="inside" formatter={(v: number) => v >= 5 ? `$${v}M` : ''} style={{ fontSize: 9, fontFamily: 'Lato', fill: '#fff' }} />
          </Bar>
          <Bar dataKey="Growth Stage" stackId="a" fill={STAGE_COLORS['Growth Stage']}>
            <LabelList dataKey="Growth Stage" position="inside" formatter={(v: number) => v >= 3 ? `$${v}M` : ''} style={{ fontSize: 9, fontFamily: 'Lato', fill: '#fff' }} />
          </Bar>
          <Bar dataKey="Early Stage" stackId="a" fill={STAGE_COLORS['Early Stage']} radius={[3, 3, 0, 0]}>
            <LabelList dataKey="total" position="top" formatter={(v: number) => `$${v}M`} style={{ fontSize: 9, fontFamily: 'Lato', fill: '#0c2a4b', fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
