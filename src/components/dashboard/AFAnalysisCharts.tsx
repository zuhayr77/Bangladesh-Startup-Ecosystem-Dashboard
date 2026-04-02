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
  const vcVsOther = useMemo(() => {
    return data.sectors
      .filter(s => s.fundingRaised > 0)
      .sort((a, b) => b.fundingRaised - a.fundingRaised)
      .slice(0, 10)
      .map(s => ({
        sector: s.sector.length > 18 ? s.sector.slice(0, 16) + '…' : s.sector,
        fullSector: s.sector,
        VC: s.vcInvestments / 1_000_000,
        Other: (s.fundingRaised - s.vcInvestments) / 1_000_000,
      }));
  }, [data.sectors]);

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

  const roundData = useMemo(() => {
    return data.rounds
      .filter(r => r.fundingRaised > 0)
      .sort((a, b) => b.fundingRaised - a.fundingRaised)
      .map(r => ({
        round: r.round,
        'VC': r.vcInvestments / 1_000_000,
        'Other': (r.fundingRaised - r.vcInvestments) / 1_000_000,
        deals: r.totalDeals,
      }));
  }, [data.rounds]);

  const yearlyTrend = useMemo(() => {
    return data.yearly.map(y => ({
      year: y.year,
      funding: y.fundingRaised / 1_000_000,
      deals: y.totalDeals,
    }));
  }, [data.yearly]);

  const totalPie = useMemo(() => investorPie.reduce((s, d) => s + d.value, 0), [investorPie]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Funding Analysis</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>VC vs Other Investors by Sector</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={vcVsOther} layout="vertical" barCategoryGap="20%">
              <XAxis type="number" tickFormatter={(v: number) => `$${Math.round(v)}M`} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="sector" type="category" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} width={110} />
              <Tooltip formatter={(v: number) => `$${Math.round(v)}M`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Lato' }} />
              <Bar dataKey="VC" stackId="a" fill="#002D62" />
              <Bar dataKey="Other" stackId="a" fill="#7EC8F5" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Share of Investments by Type</h3>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={investorPie}
                cx="50%"
                cy="45%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={1}
                dataKey="value"
                label={({ name, percent, cx: labelCx, x, y }) => {
                  const pct = (percent * 100).toFixed(0);
                  if (percent < 0.03) return null;
                  const shortName = name.length > 14 ? name.slice(0, 12) + '…' : name;
                  return (
                    <text x={x} y={y} textAnchor={x > (labelCx || 0) ? 'start' : 'end'} dominantBaseline="central" fill="#333" fontSize={11} fontFamily="Lato">
                      {shortName} {pct}%
                    </text>
                  );
                }}
              >
                {investorPie.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>VC Share by Round</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={roundData} barCategoryGap="25%">
              <XAxis dataKey="round" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={(v: number) => `$${Math.round(v)}M`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => `$${Math.round(v)}M`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Lato' }} />
              <Bar dataKey="VC" stackId="a" fill="#002D62" />
              <Bar dataKey="Other" stackId="a" fill="#f4a261" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Annual Funding & Deal Volume</h3>
          <ResponsiveContainer width="100%" height={300}>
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
