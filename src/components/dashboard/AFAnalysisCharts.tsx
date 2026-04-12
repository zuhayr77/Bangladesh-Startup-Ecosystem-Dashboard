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
  'Series B+': '#002d62',
  'Series A': '#0c4a87',
  'Pre-Series A': '#1a6bb5',
  'Seed': '#3a8fd4',
  'Pre-Seed': '#6db8e8',
  'Grant': '#bfefff',
};

const ROUND_ORDER = ['Series B+', 'Series A', 'Pre-Series A', 'Seed', 'Pre-Seed', 'Grant'];

export function AFAnalysisCharts({ data }: AFAnalysisChartsProps) {
  // VC vs Other Investors by Sector — grouped horizontal bar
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
        sector: sector.length > 22 ? sector.slice(0, 20) + '…' : sector,
        'VC %': Math.round(vals.vc * 100) / 100,
        'Other %': Math.round(vals.other * 100) / 100,
      }));
  }, [data.sectors]);

  // VC Capital Concentration by Round — donut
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
      <h2 className="dash-section-title mb-4">Funding Analysis</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* VC vs Other Investors by Sector */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>VC vs Other Investors by Sector</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={vcVsSectorBar} layout="vertical" barCategoryGap="18%">
              <XAxis type="number" tickFormatter={(v) => `${v}%`} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="sector" type="category" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#333' }} tickLine={false} axisLine={false} width={140} />
              <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
              <Bar dataKey="VC %" fill="#002D62" radius={[0, 3, 3, 0]} barSize={12} />
              <Bar dataKey="Other %" fill="#7EC8F5" radius={[0, 3, 3, 0]} barSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* VC Capital Concentration by Round — donut */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>VC Capital Concentration by Round</h3>
          <p className="text-xs mb-3" style={{ color: '#6c6c6c', fontFamily: 'Lato', lineHeight: 1.4 }}>
            Over half of all VC capital went to Series B+ rounds — showing a bias toward scaling over seeding.
          </p>
          <div className="flex items-start gap-4">
            <ResponsiveContainer width="55%" height={300}>
              <PieChart>
                <Pie
                  data={vcByRound}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={110}
                  paddingAngle={1}
                  dataKey="value"
                  label={false}
                  labelLine={false}
                >
                  {vcByRound.map((item) => (
                    <Cell key={item.name} fill={ROUND_COLORS[item.name] || '#1B4A8C'} />
                  ))}
                </Pie>
                {/* Center label */}
                <text x="50%" y="48%" textAnchor="middle" dominantBaseline="central"
                  style={{ fontSize: 16, fontFamily: 'Lato', fontWeight: 700, fill: '#002D62' }}>
                  VC Focus
                </text>
                <text x="50%" y="56%" textAnchor="middle" dominantBaseline="central"
                  style={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }}>
                  {formatUSD(totalVC)}
                </text>
                <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-1.5 pt-6" style={{ minWidth: 130 }}>
              {vcByRound.map((item) => {
                const pct = totalVC > 0 ? Math.round((item.value / totalVC) * 100) : 0;
                return (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: ROUND_COLORS[item.name] || '#1B4A8C' }} />
                    <span style={{ fontSize: 11, fontFamily: 'Lato', color: '#333', lineHeight: 1.3 }}>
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
