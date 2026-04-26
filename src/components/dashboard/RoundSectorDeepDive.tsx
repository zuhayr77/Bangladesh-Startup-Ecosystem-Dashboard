import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useIsMobile } from "@/hooks/use-mobile";

interface RoundSectorDeepDiveProps {
  deals: Deal[];
  showBkash: boolean;
}

const ROUND_COLORS: Record<string, string> = {
  'Grant': '#bbf2ff',
  'Pre-Seed': '#90CAF9',
  'Seed': '#4A9BE8',
  'Pre-Series A': '#2E6EB5',
  'Series A': '#1B4A8C',
  'Series B+': '#073763',
  'M&A': '#f4a261',
  'Debt': '#374151',
  'Unknown': '#9CA3AF',
};

export function RoundSectorDeepDive({ deals, showBkash }: RoundSectorDeepDiveProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);
  const isMobile = useIsMobile();
  const allRounds = useMemo(() => [...new Set(filtered.map((d) => d.round).filter(Boolean))], [filtered]);

  const roundByYear = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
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
      const yd = filtered.filter((d) => yrs.includes(d.year));
      const totals: Record<string, number> = {};
      let total = 0;
      allRounds.forEach((r) => {
        const v = yd.filter((d) => d.round === r).reduce((s, d) => s + d.amountUSD, 0);
        totals[r] = v;
        total += v;
      });
      const row: Record<string, any> = { year: label };
      allRounds.forEach((r) => {
        row[r] = total > 0 ? Math.round((totals[r] / total) * 1000) / 10 : 0;
      });
      return row;
    });
  }, [filtered, allRounds]);

  return (
    <div className="dash-card">
      <h3 className="text-base font-semibold mb-4 font-body" style={{ color: '#073763' }}>Round-Level Funding Over Time</h3>
      <ResponsiveContainer width={isMobile ? "100%" : "99%"} height={isMobile ? 260 : 310}>
        <BarChart data={roundByYear} barCategoryGap={isMobile ? "14%" : "20%"} margin={{ top: 18, right: isMobile ? 14 : 10, left: isMobile ? -12 : 0, bottom: 12 }}>
          <XAxis dataKey="year" tick={{ fontSize: isMobile ? 8 : 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={{ stroke: '#e0e8f0' }} padding={{ left: 4, right: 4 }} />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: isMobile ? 8 : 11, fontFamily: 'Inter', fill: '#6c6c6c' }}
            tickLine={false}
            axisLine={false}
            width={isMobile ? 34 : 45}
          />
          <Tooltip
            content={({ active, payload, label }: any) => {
              if (!active || !payload?.length) return null;
              const lightColors = ['#bbf2ff', '#90CAF9'];
              return (
                <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Inter', fontSize: 13 }}>
                  <p style={{ fontWeight: 700, color: '#073763', margin: '0 0 4px 0' }}>{label}</p>
                  {payload.map((p: any) => {
                    const isLight = lightColors.includes(p.color);
                    return (
                      <p key={p.dataKey} style={{
                        color: p.color,
                        margin: 0,
                        ...(isLight ? { WebkitTextStroke: '0.4px #073763' } : {}),
                      }}>{p.dataKey} : {p.value}%</p>
                    );
                  })}
                </div>
              );
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: 10, fontFamily: 'Inter' }}
            content={(props: any) => (
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 4, fontSize: 10, fontFamily: 'Inter' }}>
                {props.payload?.map((entry: any) => {
                  const lightColors = ['#bbf2ff', '#90CAF9', '#aee8fb', '#b0d9f7', '#c8e6ff', '#d1e9ff'];
                  const isLight = lightColors.includes(entry.color);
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
          {allRounds.map((r, i) => {
            const isTop = i === allRounds.length - 1;
            return <Bar key={r} dataKey={r} stackId="a" fill={ROUND_COLORS[r] || '#1B4A8C'} radius={isTop ? [4, 4, 0, 0] : [0, 0, 0, 0]} />;
          })}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
