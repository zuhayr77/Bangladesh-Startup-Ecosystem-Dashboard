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
  // Chart 1: VC vs Other Investors by Sector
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

  // Chart 2: Investor Type Breakdown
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

  // Chart 3: Round-level Funding with VC share
  const roundData = useMemo(() => {
    return data.rounds
      .filter(r => r.fundingRaised > 0)
      .sort((a, b) => b.fundingRaised - a.fundingRaised)
      .map(r => ({
        round: r.round,
        'VC Funding': r.vcInvestments / 1_000_000,
        'Other Funding': (r.fundingRaised - r.vcInvestments) / 1_000_000,
        deals: r.totalDeals,
      }));
  }, [data.rounds]);

  // Chart 4: Annual Funding & Deal Growth
  const yearlyTrend = useMemo(() => {
    return data.yearly.map(y => ({
      year: y.year,
      funding: y.fundingRaised / 1_000_000,
      deals: y.totalDeals,
    }));
  }, [data.yearly]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Advanced Funding Analysis</h2>
      <p className="text-xs mb-4" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Source: AF-Analysis sheet — aggregated metrics across sectors, rounds, and investor types</p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* VC vs Other by Sector */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>VC vs Other Investors by Sector ($M)</h3>
          <p className="text-xs mb-3" style={{ color: '#6c6c6c' }}>How venture capital compares to other investor types across sectors</p>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={vcVsOther} layout="vertical" barCategoryGap="20%">
              <XAxis type="number" tickFormatter={(v: number) => `$${Math.round(v)}M`} tick={{ fontSize: 9, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="sector" type="category" tick={{ fontSize: 9, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} width={110} />
              <Tooltip formatter={(v: number) => `$${Math.round(v)}M`} contentStyle={{ fontFamily: 'Lato', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
              <Bar dataKey="VC" stackId="a" fill="#002D62" />
              <Bar dataKey="Other" stackId="a" fill="#7EC8F5" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Investor Type Pie */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>Funding by Investor Type</h3>
          <p className="text-xs mb-3" style={{ color: '#6c6c6c' }}>Share of total funding by investor category</p>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie data={investorPie} cx="50%" cy="45%" innerRadius={60} outerRadius={120} paddingAngle={1} dataKey="value" label={({ name, percent }) => `${name.length > 12 ? name.slice(0, 10) + '…' : name} ${(percent * 100).toFixed(0)}%`}>
                {investorPie.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Round-level VC Share */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>VC Share by Round Type ($M)</h3>
          <p className="text-xs mb-3" style={{ color: '#6c6c6c' }}>VC dominance varies significantly across funding rounds</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={roundData} barCategoryGap="25%">
              <XAxis dataKey="round" tick={{ fontSize: 9, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={(v: number) => `$${Math.round(v)}M`} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => `$${Math.round(v)}M`} contentStyle={{ fontFamily: 'Lato', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
              <Bar dataKey="VC Funding" stackId="a" fill="#002D62" />
              <Bar dataKey="Other Funding" stackId="a" fill="#f4a261" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Annual Summary */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>Annual Funding & Deal Volume</h3>
          <p className="text-xs mb-3" style={{ color: '#6c6c6c' }}>Year-by-year funding raised ($M) and total deal count</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={yearlyTrend}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis yAxisId="left" tickFormatter={(v: number) => `$${Math.round(v)}M`} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#f4a261' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
              <Bar yAxisId="left" dataKey="funding" fill="#021b3b" name="Funding ($M)" radius={[3, 3, 0, 0]} />
              <Bar yAxisId="right" dataKey="deals" fill="#aee8fb" name="Deal Count" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
