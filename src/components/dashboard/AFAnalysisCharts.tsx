import { AFAnalysisData, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Legend,
} from "recharts";

interface AFAnalysisChartsProps {
  data: AFAnalysisData;
}

const ROUND_COLORS: Record<string, string> = {
  'Series B+': '#073763',
  'Series A': '#0c4a87',
  'Pre-Series A': '#1a6bb5',
  'Seed': '#3a8fd4',
  'Pre-Seed': '#bbf2ff',
  'Grant': '#d1e9ff',
};

const ROUND_ORDER = ['Series B+', 'Series A', 'Pre-Series A', 'Seed', 'Pre-Seed', 'Grant'];

export function AFAnalysisCharts({ data }: AFAnalysisChartsProps) {
  const vcVsSectorBar = useMemo(() => {
    const sectorMap: Record<string, { vc: number; other: number }> = {};
    data.sectors.forEach(s => {
      const vcPct = parseFloat(s.vcPct) || 0;
      const otherPct = parseFloat(s.otherPct) || 0;
      sectorMap[s.sector] = { vc: vcPct, other: otherPct };
    });
    return Object.entries(sectorMap)
      .sort((a, b) => b[1].vc - a[1].vc)
      .slice(0, 10)
      .map(([sector, vals]) => ({
        sector,
        'Venture Capital': Math.round(vals.vc * 100) / 100,
        Other: Math.round(vals.other * 100) / 100,
      }));
  }, [data.sectors]);

  const vcByRound = useMemo(() => {
    return data.rounds
      .filter(r => r.vcInvestments > 0)
      .sort((a, b) => {
        const aIdx = ROUND_ORDER.indexOf(a.round);
        const bIdx = ROUND_ORDER.indexOf(b.round);
        return (aIdx === -1 ? 99 : aIdx) - (bIdx === -1 ? 99 : bIdx);
      })
      .map(r => ({
        name: r.round,
        value: r.vcInvestments,
      }));
  }, [data.rounds]);

  const totalVC = useMemo(() => vcByRound.reduce((s, d) => s + d.value, 0), [vcByRound]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Venture Capital Overview</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Sector-Level Venture Capital Participation */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#073763' }}>Sector-Level Venture Capital Participation</h3>
          <ResponsiveContainer width="100%" height={380}>
            <BarChart data={vcVsSectorBar} layout="vertical" barCategoryGap="18%" margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <XAxis type="number" tickFormatter={(v) => `${v}%`} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="sector" type="category" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#333' }} tickLine={false} axisLine={false} width={210} />
              <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend
                wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }}
                content={(props: any) => (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 4, fontSize: 10, fontFamily: 'Lato' }}>
                    {props.payload?.map((entry: any) => {
                      const isLight = entry.value === 'Other';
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
              <Bar dataKey="Venture Capital" fill="#073763" radius={[0, 3, 3, 0]} barSize={12} />
              <Bar dataKey="Other" fill="#bbf2ff" radius={[0, 3, 3, 0]} barSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Where Venture Capital Deploys */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#073763' }}>Venture Capital investments across various stages</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="60%" height={360}>
              <PieChart>
                <Pie
                  data={vcByRound}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={140}
                  paddingAngle={1}
                  dataKey="value"
                  label={false}
                  labelLine={false}
                >
                  {vcByRound.map((item) => (
                    <Cell key={item.name} fill={ROUND_COLORS[item.name] || '#1B4A8C'} />
                  ))}
                </Pie>
                <text x="50%" y="48%" textAnchor="middle" dominantBaseline="central"
                  style={{ fontSize: 18, fontFamily: 'Lato', fontWeight: 700, fill: '#073763' }}>
                  VC Focus
                </text>
                <text x="50%" y="56%" textAnchor="middle" dominantBaseline="central"
                  style={{ fontSize: 13, fontFamily: 'Lato', fill: '#6c6c6c' }}>
                  {formatUSD(totalVC)}
                </text>
                <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-2" style={{ minWidth: 140 }}>
              {vcByRound.map((item) => {
                const pct = totalVC > 0 ? Math.round((item.value / totalVC) * 100) : 0;
                const lightColors = ['#bbf2ff', '#d1e9ff'];
                const isLight = lightColors.includes(ROUND_COLORS[item.name] || '');
                return (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded-sm flex-shrink-0" style={{ background: ROUND_COLORS[item.name] || '#1B4A8C', border: isLight ? '1px solid #073763' : 'none' }} />
                    <span style={{ fontSize: 12, fontFamily: 'Lato', color: '#333', lineHeight: 1.3 }}>
                      {item.name} <span style={{ color: '#6c6c6c' }}>({pct}%)</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
