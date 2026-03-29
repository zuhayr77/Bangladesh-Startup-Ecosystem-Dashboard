import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend,
} from "recharts";

interface FundingBarChartProps {
  deals: Deal[];
  showBkash: boolean;
}

const formatAxis = (val: number) => {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(0)}m`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(0)}k`;
  return val.toString();
};

const formatTooltip = (val: number) => {
  return `$${val.toLocaleString()}`;
};

export function FundingBarChart({ deals, showBkash }: FundingBarChartProps) {
  const data = useMemo(() => {
    const years = [...new Set(deals.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yearDeals = deals.filter((d) => d.year === year);
      const nonBkashDeals = yearDeals.filter((d) => !d.bkash);
      const bkashDeals = yearDeals.filter((d) => d.bkash);
      const baseFunding = nonBkashDeals.reduce((s, d) => s + d.amountUSD, 0);
      const bkashFunding = bkashDeals.reduce((s, d) => s + d.amountUSD, 0);

      return {
        year,
        base: baseFunding,
        bkash: showBkash ? bkashFunding : 0,
        total: baseFunding + (showBkash ? bkashFunding : 0),
      };
    });
  }, [deals, showBkash]);

  return (
    <div className="dash-card">
      <h3 className="text-sm font-semibold text-foreground mb-4 font-body">Startup Funding Raised (USD)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} barCategoryGap="20%">
          <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Inter' }} tickLine={false} axisLine={{ stroke: 'hsl(var(--border))' }} />
          <YAxis tickFormatter={formatAxis} tick={{ fontSize: 11, fontFamily: 'Inter' }} tickLine={false} axisLine={false} />
          <Tooltip
            formatter={formatTooltip}
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: 8,
              fontFamily: 'Inter',
              fontSize: 12,
            }}
          />
          <Bar dataKey="base" stackId="a" fill="hsl(var(--dash-navy))" name="Funding" radius={[0, 0, 0, 0]} />
          {showBkash && (
            <Bar dataKey="bkash" stackId="a" fill="hsl(var(--dash-blue-light))" name="bKash-SoftBank" radius={[2, 2, 0, 0]} />
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
