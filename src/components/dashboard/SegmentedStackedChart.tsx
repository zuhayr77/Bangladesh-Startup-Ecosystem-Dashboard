import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { useIsMobile } from "@/hooks/use-mobile";

interface SegmentedStackedChartProps {
  deals: Deal[];
  showBkash: boolean;
}

const STAGE_COLORS: Record<string, string> = {
  'Early Stage': '#bbf2ff',
  'Growth Stage': '#2E6EB5',
  'Late Stage': '#073763',
};

export function SegmentedStackedChart({ deals, showBkash }: SegmentedStackedChartProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);
  const isMobile = useIsMobile();

  const data = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    const earlyRounds = ['Grant', 'Pre-Seed', 'Seed'];
    const growthRounds = ['Pre-Series A', 'Series A'];

    const grouped: { label: string; years: string[] }[] = [];
    let earlyYears: string[] = [];
    for (const y of years) {
      const num = parseInt(y);
      if (num <= 2017) {
        earlyYears.push(y);
      } else {
        if (earlyYears.length > 0) {
          grouped.push({ label: earlyYears.length > 1 ? `${earlyYears[0]}–${earlyYears[earlyYears.length - 1]}` : earlyYears[0], years: earlyYears });
          earlyYears = [];
        }
        grouped.push({ label: y, years: [y] });
      }
    }
    if (earlyYears.length > 0) {
      grouped.push({ label: earlyYears.length > 1 ? `${earlyYears[0]}–${earlyYears[earlyYears.length - 1]}` : earlyYears[0], years: earlyYears });
    }

    return grouped.map(({ label, years: yrs }) => {
      const yd = filtered.filter((d) => yrs.includes(d.year));
      const early = yd.filter((d) => earlyRounds.includes(d.round)).reduce((s, d) => s + d.amountUSD, 0);
      const growth = yd.filter((d) => growthRounds.includes(d.round)).reduce((s, d) => s + d.amountUSD, 0);
      const late = yd.filter((d) => !earlyRounds.includes(d.round) && !growthRounds.includes(d.round)).reduce((s, d) => s + d.amountUSD, 0);
      return {
        year: label,
        'Early Stage': Math.round(early / 1_000_000),
        'Growth Stage': Math.round(growth / 1_000_000),
        'Late Stage': Math.round(late / 1_000_000),
      };
    });
  }, [filtered]);

  return (
    <div className="dash-card">
      <h3 className="text-base font-semibold mb-3 font-body" style={{ color: '#073763' }}>Funding by Stage</h3>
      <ResponsiveContainer width={isMobile ? "100%" : "99%"} height={isMobile ? 300 : 350}>
        <BarChart data={data} barCategoryGap={isMobile ? "14%" : "25%"} margin={{ top: 18, right: isMobile ? 16 : 10, bottom: 8, left: isMobile ? -12 : 0 }}>
          <XAxis dataKey="year" tick={{ fontSize: isMobile ? 8 : 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={{ stroke: '#e0e8f0' }} padding={{ left: 4, right: 4 }} />
          <YAxis
            scale="log"
            domain={[0.3, 600]}
            ticks={[1, 5, 10, 50, 100, 500]}
            allowDataOverflow
            tick={{ fontSize: isMobile ? 8 : 11, fontFamily: 'Inter', fill: '#6c6c6c' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `$${v} Mn`}
            width={isMobile ? 42 : 60}
          />
          <Tooltip
            content={({ active, payload, label }: any) => {
              if (!active || !payload?.length) return null;
              return (
                <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Inter', fontSize: 13 }}>
                  <p style={{ fontWeight: 700, color: '#073763', margin: '0 0 4px 0' }}>{label}</p>
                  {payload.map((p: any) => {
                    const isLight = p.color === '#bbf2ff';
                    return (
                      <p key={p.dataKey} style={{
                        color: p.color,
                        margin: 0,
                        ...(isLight ? { WebkitTextStroke: '0.4px #073763' } : {}),
                      }}>{p.dataKey} : ${p.value} Mn</p>
                    );
                  })}
                </div>
              );
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: 10, fontFamily: 'Inter' }}
            content={(props: any) => (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 4, fontSize: 10, fontFamily: 'Inter' }}>
                {props.payload?.map((entry: any) => {
                  const isLight = entry.value === 'Early Stage';
                  return (
                    <div key={entry.value} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{
                        display: 'inline-block', width: 12, height: 12,
                        background: entry.color,
                        border: isLight ? '1px solid #073763' : 'none',
                        borderRadius: 2,
                      }} />
                      <span style={{ color: '#333' }}>{entry.value}</span>
                    </div>
                  );
                })}
              </div>
            )}
          />
          <Bar dataKey="Late Stage" fill={STAGE_COLORS['Late Stage']} radius={[3, 3, 0, 0]} />
          <Bar dataKey="Growth Stage" fill={STAGE_COLORS['Growth Stage']} radius={[3, 3, 0, 0]} />
          <Bar dataKey="Early Stage" fill={STAGE_COLORS['Early Stage']} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <p className="mt-3 text-xs italic" style={{ color: '#6c6c6c', fontFamily: 'Inter', lineHeight: 1.5 }}>
        Note: Early Stage includes Grant, Pre-Seed, and Seed rounds — typically first-time capital for validation and MVP development. 
        Growth Stage covers Pre-Series A and Series A — capital for scaling operations and market expansion. 
        Late Stage includes Series B+, M&A, Debt, and other rounds — capital for mature companies pursuing market dominance or exits.
        <br /><span style={{ fontStyle: 'italic' }}>Note: Funding axis uses a logarithmic scale</span>
      </p>
    </div>
  );
}
