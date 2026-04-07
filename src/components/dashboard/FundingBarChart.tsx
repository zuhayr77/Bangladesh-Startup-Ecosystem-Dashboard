import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList,
} from "recharts";

interface FundingBarChartProps {
  deals: Deal[];
  showBkash: boolean;
}

const formatAxis = (val: number) => {
  if (val >= 1_000_000) return `${Math.round(val / 1_000_000)} Mn`;
  if (val >= 1_000) return `${Math.round(val / 1_000)}k`;
  return val.toString();
};

const formatTooltip = (val: number) => `$${val.toLocaleString()}`;

const formatLabel = (val: number) => {
  if (val >= 1_000_000) return `$${Math.round(val / 1_000_000)} Mn`;
  if (val >= 1_000) return `$${Math.round(val / 1_000)}k`;
  return `$${val}`;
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
      <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: 'hsl(var(--dash-navy))' }}>Annual Startup Funding Raised</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} barCategoryGap="20%" margin={{ top: 20, right: 5, bottom: 0, left: 0 }}>
          <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={{ stroke: '#e0e8f0' }} />
          <YAxis tickFormatter={formatAxis} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
          <Tooltip
            formatter={formatTooltip}
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e0e8f0',
              borderRadius: 8,
              fontFamily: 'Lato',
              fontSize: 12,
            }}
          />
          <Bar dataKey="base" stackId="a" fill="#021b3b" name="Funding" radius={[0, 0, 0, 0]}>
            {!showBkash && <LabelList dataKey="total" position="top" formatter={formatLabel} style={{ fontSize: 9, fontFamily: 'Lato', fill: '#0c2a4b' }} />}
          </Bar>
          {showBkash && (
            <Bar dataKey="bkash" stackId="a" fill="#aee8fb" name="bKash-SoftBank" radius={[2, 2, 0, 0]}>
              <LabelList dataKey="total" position="top" formatter={formatLabel} style={{ fontSize: 9, fontFamily: 'Lato', fill: '#0c2a4b' }} />
            </Bar>
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
