import { AFAnalysisData, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis,
} from "recharts";

interface AFAnalysisChartsProps {
  data: AFAnalysisData;
}

const BLUE_SHADES = [
  '#002D62', '#1B4A8C', '#2E6EB5', '#4A9BE8', '#7EC8F5',
  '#374151', '#0c2a4b', '#9CA3AF', '#aee8fb', '#b0d9f7',
];

export function AFAnalysisCharts({ data }: AFAnalysisChartsProps) {
  const investorPie = useMemo(() => {
    return data.investorTypes
      .filter(t => t.fundingRaised > 0)
      .sort((a, b) => b.fundingRaised - a.fundingRaised)
      .map(t => ({
        name: t.investorType,
        value: t.fundingRaised,
        deals: t.totalDeals,
      }));
  }, [data.investorTypes]);

  const totalPie = useMemo(() => investorPie.reduce((s, d) => s + d.value, 0), [investorPie]);

  // Sector diversification as horizontal bar — blue shades only
  const sectorBar = useMemo(() => {
    return data.sectors.slice(0, 8).map(s => ({
      sector: s.sector.length > 20 ? s.sector.slice(0, 18) + '…' : s.sector,
      funding: Math.round(s.fundingRaised / 1_000_000),
      deals: s.totalDeals,
    }));
  }, [data.sectors]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Funding Analysis</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Share of Investments — donut with outer labels */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Share of Investments by Type</h3>
          <div className="flex items-start gap-4">
            <ResponsiveContainer width="55%" height={300}>
              <PieChart>
                <Pie
                  data={investorPie}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={110}
                  paddingAngle={1}
                  dataKey="value"
                  label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: '#6c6c6c', strokeWidth: 1 }}
                >
                  {investorPie.map((_, i) => (
                    <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-1.5 pt-6" style={{ minWidth: 140 }}>
              {investorPie.map((item, i) => {
                const pct = totalPie > 0 ? Math.round((item.value / totalPie) * 100) : 0;
                return (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: BLUE_SHADES[i % BLUE_SHADES.length] }} />
                    <span style={{ fontSize: 11, fontFamily: 'Lato', color: '#333', lineHeight: 1.3 }}>
                      {item.name} <span style={{ color: '#6c6c6c' }}>({pct}%)</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sector Diversification — horizontal bar, blue shades */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Sector Diversification</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sectorBar} layout="vertical" barCategoryGap="20%">
              <XAxis type="number" tickFormatter={(v) => `$${v} Mn`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="sector" type="category" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#333' }} tickLine={false} axisLine={false} width={130} />
              <Tooltip
                formatter={(v: number, name: string) => name === 'funding' ? `$${v} Mn` : v}
                contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }}
              />
              <Bar dataKey="funding" name="Funding (Mn)" radius={[0, 3, 3, 0]} barSize={16}>
                {sectorBar.map((_, i) => (
                  <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
                ))}
              </Bar>
              <Bar dataKey="deals" name="Deal Count" radius={[0, 3, 3, 0]} barSize={16}>
                {sectorBar.map((_, i) => (
                  <Cell key={i} fill={BLUE_SHADES[(i + 3) % BLUE_SHADES.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
