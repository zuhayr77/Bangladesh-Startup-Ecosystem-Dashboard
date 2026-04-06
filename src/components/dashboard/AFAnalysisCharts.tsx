import { AFAnalysisData, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";

interface AFAnalysisChartsProps {
  data: AFAnalysisData;
}

const COLORS = [
  '#002D62', '#1B4A8C', '#2E6EB5', '#4A9BE8', '#7EC8F5',
  '#374151', '#f4a261', '#9CA3AF', '#0c2a4b', '#ffb980',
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

  // Radar chart for sector diversification
  const sectorRadar = useMemo(() => {
    return data.sectors.slice(0, 8).map(s => ({
      sector: s.sector.length > 15 ? s.sector.slice(0, 13) + '…' : s.sector,
      funding: Math.round(s.fundingRaised / 1_000_000),
      deals: s.totalDeals,
    }));
  }, [data.sectors]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Funding Analysis</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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
                  label={false}
                >
                  {investorPie.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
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
                    <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                    <span style={{ fontSize: 11, fontFamily: 'Lato', color: '#333', lineHeight: 1.3 }}>
                      {item.name} <span style={{ color: '#6c6c6c' }}>({pct}%)</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Sector Diversification</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={sectorRadar} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke="#e0e8f0" />
              <PolarAngleAxis dataKey="sector" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#333' }} />
              <PolarRadiusAxis tick={{ fontSize: 9, fontFamily: 'Lato', fill: '#6c6c6c' }} />
              <Radar name="Funding (Mn)" dataKey="funding" stroke="#002D62" fill="#002D62" fillOpacity={0.3} strokeWidth={2} />
              <Radar name="Deals" dataKey="deals" stroke="#f4a261" fill="#f4a261" fillOpacity={0.2} strokeWidth={2} />
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
