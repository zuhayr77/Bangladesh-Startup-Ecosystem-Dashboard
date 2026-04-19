import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LabelList,
} from "recharts";

interface FundingBarChartProps {
  deals: Deal[];
  showBkash?: boolean;
}

const DARK_BLUE = '#073763';

const formatAxis = (val: number) => {
  if (val >= 1_000_000) return `$${Math.round(val / 1_000_000)} Mn`;
  if (val >= 1_000) return `$${Math.round(val / 1_000)}k`;
  return `$${val}`;
};

const formatLabel = (val: number) => {
  if (val >= 1_000_000) return `$${Math.round(val / 1_000_000)} Mn`;
  if (val >= 1_000) return `$${Math.round(val / 1_000)}k`;
  return `$${val}`;
};

export function FundingBarChart({ deals }: FundingBarChartProps) {
  const data = useMemo(() => {
    const years = [...new Set(deals.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yearDeals = deals.filter((d) => d.year === year);
      const total = yearDeals.reduce((s, d) => s + d.amountUSD, 0);
      return { year, total };
    });
  }, [deals]);

  return (
    <div className="dash-card">
      <h3 className="text-base font-semibold mb-4 font-body" style={{ color: '#073763' }}>Annual Startup Funding Raised</h3>
      <ResponsiveContainer width="100%" height={340}>
        <BarChart data={data} barCategoryGap="20%" margin={{ top: 20, right: 5, bottom: 0, left: 0 }}>
          <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={{ stroke: '#e0e8f0' }} />
          <YAxis tickFormatter={formatAxis} tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} scale="log" domain={[1_000_000, 1_000_000_000]} ticks={[1_000_000, 5_000_000, 10_000_000, 50_000_000, 100_000_000, 500_000_000, 1_000_000_000]} allowDataOverflow />
          <Bar dataKey="total" fill={DARK_BLUE} name="Funding" radius={[4, 4, 0, 0]}>
            <LabelList dataKey="total" position="top" formatter={formatLabel} style={{ fontSize: 9, fontFamily: 'Inter', fill: '#073763' }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="mt-2 text-xs italic" style={{ color: '#6c6c6c', fontFamily: 'Inter' }}>Note: Funding axis uses a logarithmic scale</p>
    </div>
  );
}
