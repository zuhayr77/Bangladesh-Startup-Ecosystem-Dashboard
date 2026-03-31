import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Cell,
  PieChart, Pie, ComposedChart, Line, Area, AreaChart,
} from "recharts";

interface Sheet17ChartsProps {
  deals: Deal[];
}

const COLORS = [
  '#002D62', '#1B4A8C', '#2E6EB5', '#4A9BE8', '#7EC8F5',
  '#374151', '#f4a261', '#9CA3AF', '#0c2a4b', '#ffb980',
];

export function Sheet17Charts({ deals }: Sheet17ChartsProps) {
  // Chart 1: Disclosed vs Undisclosed deals over time
  const disclosureData = useMemo(() => {
    const years = [...new Set(deals.map(d => d.year).filter(Boolean))].sort();
    return years.map(year => {
      const yd = deals.filter(d => d.year === year);
      return {
        year,
        Disclosed: yd.filter(d => d.announcement === 'Disclosed').length,
        Undisclosed: yd.filter(d => d.announcement !== 'Disclosed').length,
      };
    });
  }, [deals]);

  // Chart 2: Global vs Local funding share over time (%)
  const sourceShare = useMemo(() => {
    const years = [...new Set(deals.map(d => d.year).filter(Boolean))].sort();
    return years.map(year => {
      const yd = deals.filter(d => d.year === year);
      const global = yd.filter(d => d.investmentSource === 'Global').reduce((s, d) => s + d.amountUSD, 0);
      const local = yd.filter(d => d.investmentSource === 'Local').reduce((s, d) => s + d.amountUSD, 0);
      const total = global + local || 1;
      return {
        year,
        'Global %': Math.round((global / total) * 100),
        'Local %': Math.round((local / total) * 100),
      };
    });
  }, [deals]);

  // Chart 3: Top 10 companies by deal frequency
  const repeatFunders = useMemo(() => {
    const companies: Record<string, { count: number; funding: number }> = {};
    deals.forEach(d => {
      if (!d.company) return;
      if (!companies[d.company]) companies[d.company] = { count: 0, funding: 0 };
      companies[d.company].count++;
      companies[d.company].funding += d.amountUSD;
    });
    return Object.entries(companies)
      .filter(([, v]) => v.count >= 2)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 10)
      .map(([company, data]) => ({
        company: company.length > 16 ? company.slice(0, 14) + '…' : company,
        fullName: company,
        rounds: data.count,
        funding: data.funding / 1_000_000,
      }));
  }, [deals]);

  // Chart 4: Sector concentration — Herfindahl-like view
  const sectorConcentration = useMemo(() => {
    const years = [...new Set(deals.map(d => d.year).filter(Boolean))].sort();
    return years.map(year => {
      const yd = deals.filter(d => d.year === year);
      const total = yd.reduce((s, d) => s + d.amountUSD, 0) || 1;
      const sectors: Record<string, number> = {};
      yd.forEach(d => {
        if (d.sector) sectors[d.sector] = (sectors[d.sector] || 0) + d.amountUSD;
      });
      const shares = Object.values(sectors).map(v => (v / total) * 100);
      const topShare = Math.max(...shares, 0);
      const hhi = shares.reduce((s, v) => s + (v / 100) ** 2, 0);
      return {
        year,
        'Top Sector Share %': Math.round(topShare),
        'HHI Index': Math.round(hhi * 10000),
        sectors: Object.keys(sectors).length,
      };
    });
  }, [deals]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Detailed Deal Intelligence</h2>
      <p className="text-xs mb-4" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Source: Sheet 17 — deal-level data with deeper transparency and concentration metrics</p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Disclosed vs Undisclosed */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>Deal Transparency Over Time</h3>
          <p className="text-xs mb-3" style={{ color: '#6c6c6c' }}>Disclosed vs undisclosed deal announcements by year</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={disclosureData} barCategoryGap="25%">
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
              <Bar dataKey="Disclosed" stackId="a" fill="#002D62" />
              <Bar dataKey="Undisclosed" stackId="a" fill="#7EC8F5" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Global vs Local Share */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>Global vs Local Investment Share (%)</h3>
          <p className="text-xs mb-3" style={{ color: '#6c6c6c' }}>Proportion of funding from global vs local sources each year</p>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={sourceShare}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={(v: number) => `${v}%`} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} domain={[0, 100]} />
              <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ fontFamily: 'Lato', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
              <Area type="monotone" dataKey="Global %" stackId="1" stroke="#002D62" fill="#002D62" fillOpacity={0.85} />
              <Area type="monotone" dataKey="Local %" stackId="1" stroke="#f4a261" fill="#f4a261" fillOpacity={0.7} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Repeat Funders */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>Most Active Fundraisers</h3>
          <p className="text-xs mb-3" style={{ color: '#6c6c6c' }}>Companies with the most funding rounds — bars show total raised ($M)</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={repeatFunders} layout="vertical" barCategoryGap="20%">
              <XAxis type="number" tickFormatter={(v: number) => `$${Math.round(v)}M`} tick={{ fontSize: 9, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="company" type="category" tick={{ fontSize: 9, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} width={100} />
              <Tooltip content={({ payload }) => {
                if (!payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Lato', fontSize: 12 }}>
                    <p style={{ fontWeight: 700, color: '#0c2a4b' }}>{d.fullName}</p>
                    <p style={{ color: '#6c6c6c' }}>Rounds: {d.rounds}</p>
                    <p style={{ color: '#6c6c6c' }}>Total: ${d.funding.toFixed(1)}M</p>
                  </div>
                );
              }} />
              <Bar dataKey="funding" fill="#021b3b" radius={[0, 3, 3, 0]}>
                {repeatFunders.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Sector Concentration */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>Sector Concentration Over Time</h3>
          <p className="text-xs mb-3" style={{ color: '#6c6c6c' }}>Top sector's share of total funding — lower = more diversified ecosystem</p>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={sectorConcentration}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={(v: number) => `${v}%`} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} domain={[0, 100]} />
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
              <Bar dataKey="Top Sector Share %" fill="#002D62" name="Top Sector Share %" radius={[3, 3, 0, 0]} barSize={20} />
              <Line type="monotone" dataKey="sectors" stroke="#f4a261" strokeWidth={0} dot={false} name=" " />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
