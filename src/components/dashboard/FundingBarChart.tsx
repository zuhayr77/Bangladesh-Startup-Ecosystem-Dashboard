import { Deal } from "@/hooks/useSheetData";
import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LabelList, Cell } from "recharts";
import { useIsMobile } from "@/hooks/use-mobile";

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
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const isMobile = useIsMobile();
  const data = useMemo(() => {
    const years = [...new Set(deals.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yearDeals = deals.filter((d) => d.year === year);
      const total = yearDeals.reduce((s, d) => s + d.amountUSD, 0);
      return { year, total };
    });
  }, [deals]);

  return (
    <div className="dash-card overflow-hidden">
      <h3 className="text-base font-semibold mb-4 font-body" style={{ color: '#073763' }}>Annual Startup Funding Raised</h3>
      <ResponsiveContainer width="100%" height={isMobile ? 380 : 340}>
        <BarChart data={data} barCategoryGap={isMobile ? '10%' : '20%'} margin={{ top: 20, right: isMobile ? 14 : 5, bottom: 0, left: isMobile ? -22 : 0 }}>
          <XAxis dataKey="year" tick={{ fontSize: isMobile ? 9 : 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={{ stroke: '#e0e8f0' }} interval={0} angle={isMobile ? -45 : 0} textAnchor={isMobile ? 'end' : 'middle'} height={isMobile ? 56 : 30} />
          <YAxis tickFormatter={formatAxis} width={isMobile ? 46 : 60} tick={{ fontSize: isMobile ? 9 : 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} scale="log" domain={[50_000, 1_000_000_000]} ticks={[100_000, 1_000_000, 10_000_000, 100_000_000, 1_000_000_000]} allowDataOverflow />
          <Bar
            dataKey="total"
            name="Funding"
            radius={[4, 4, 0, 0]}
            maxBarSize={isMobile ? 20 : 32}
            onMouseEnter={(_, idx) => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {data.map((_, i) => (
              <Cell
                key={i}
                fill={hoveredIdx === i ? '#bbf2ff' : DARK_BLUE}
                stroke={hoveredIdx === i ? DARK_BLUE : 'none'}
                strokeWidth={hoveredIdx === i ? 1.5 : 0}
              />
            ))}
            <LabelList
              dataKey="total"
              position="top"
              formatter={formatLabel}
              content={(props: any) => {
                const { x, y, width, value, index } = props;
                const isHover = hoveredIdx === index;
                return (
                  <text
                    x={x + width / 2}
                    y={(y ?? 0) - (isHover ? 8 : 4)}
                    textAnchor="middle"
                    fill="#073763"
                    stroke="none"
                    style={{ fontSize: isMobile ? 8 : 9, fontFamily: 'Inter', pointerEvents: 'none' }}
                  >
                    {formatLabel(value)}
                  </text>
                );
              }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="mt-2 text-xs italic" style={{ color: '#6c6c6c', fontFamily: 'Inter' }}>Note: Funding axis uses a logarithmic scale</p>
    </div>
  );
}
