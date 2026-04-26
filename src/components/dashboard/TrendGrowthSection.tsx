import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useIsMobile } from "@/hooks/use-mobile";

interface TrendGrowthProps {
  deals: Deal[];
  showBkash: boolean;
}

const GLOBAL_COLOR = '#073763';
const LOCAL_COLOR = '#bbf2ff';

export function TrendGrowthSection({ deals, showBkash }: TrendGrowthProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);
  const isMobile = useIsMobile();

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
      const total = global + local;
      return {
        year: label,
        Global: total > 0 ? Math.round((global / total) * 1000) / 10 : 0,
        Local: total > 0 ? Math.round((local / total) * 1000) / 10 : 0,
        _globalAbs: global,
        _localAbs: local,
      };
    });
  }, [filtered]);

  const fmtMn = (v: number) => {
    const mn = v / 1_000_000;
    if (mn >= 1) return `$${Math.round(mn)} Mn`;
    if (v >= 1000) return `$${Math.round(v / 1000)}K`;
    return `$${Math.round(v)}`;
  };

  const renderTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const row = payload[0].payload;
    return (
      <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Inter', fontSize: 13 }}>
        <p style={{ fontWeight: 700, color: '#073763', marginBottom: 4 }}>{label}</p>
        <p style={{ color: '#073763', margin: 0 }}>Global : {row.Global}% ({fmtMn(row._globalAbs)})</p>
        <p style={{
          color: '#bbf2ff',
          margin: 0,
          textShadow: '0 0 1px #073763',
          WebkitTextStroke: '0.4px #073763',
        }}>Local : {row.Local}% ({fmtMn(row._localAbs)})</p>
      </div>
    );
  };

  return (
    <div className="dash-card">
      <h3 className="text-base font-semibold mb-4 font-body" style={{ color: '#073763' }}>Funding by Investment Source Over Time</h3>
      <ResponsiveContainer width={isMobile ? "100%" : "99%"} height={isMobile ? 250 : 300}>
        <BarChart data={sourceByYear} barCategoryGap={isMobile ? "14%" : "20%"} margin={{ top: 18, right: isMobile ? 14 : 10, left: isMobile ? -12 : 0, bottom: 0 }}>
          <XAxis dataKey="year" tick={{ fontSize: isMobile ? 8 : 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: isMobile ? 8 : 11, fontFamily: 'Inter', fill: '#6c6c6c' }}
            tickLine={false}
            axisLine={false}
            width={isMobile ? 34 : 45}
          />
          <Tooltip content={renderTooltip} />
          <Legend
            wrapperStyle={{ fontSize: 10, fontFamily: 'Inter' }}
            content={(props: any) => (
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginTop: 4, fontSize: 10, fontFamily: 'Inter' }}>
                {props.payload?.map((entry: any) => {
                  const isLocal = entry.value === 'Local';
                  return (
                    <div key={entry.value} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{
                        display: 'inline-block', width: 12, height: 12,
                        background: entry.color,
                        border: isLocal ? '1px solid #073763' : 'none',
                        borderRadius: 2,
                      }} />
                      <span style={{ color: '#333' }}>{entry.value}</span>
                    </div>
                  );
                })}
              </div>
            )}
          />
          <Bar dataKey="Global" stackId="a" fill={GLOBAL_COLOR} />
          <Bar dataKey="Local" stackId="a" fill={LOCAL_COLOR} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
