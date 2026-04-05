import { AFAnalysisData, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Cell,
  PieChart, Pie,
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

  const yearlyTrend = useMemo(() => {
    return data.yearly.map(y => ({
      year: y.year,
      funding: y.fundingRaised / 1_000_000,
      deals: y.totalDeals,
    }));
  }, [data.yearly]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Funding Analysis</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Share of Investments by Type</h3>
          <div className="flex items-start gap-4">
            <ResponsiveContainer width="60%" height={350}>
              <PieChart>
                <Pie
                  data={investorPie}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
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
                const pct = totalPie > 0 ? ((item.value / totalPie) * 100).toFixed(0) : '0';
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
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Annual Funding & Deal Volume</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={yearlyTrend}>
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis yAxisId="left" tickFormatter={(v: number) => `$${Math.round(v)}M`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#f4a261' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Lato' }} />
              <Bar yAxisId="left" dataKey="funding" fill="#021b3b" name="Funding ($M)" radius={[3, 3, 0, 0]} />
              <Bar yAxisId="right" dataKey="deals" fill="#aee8fb" name="Deals" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
