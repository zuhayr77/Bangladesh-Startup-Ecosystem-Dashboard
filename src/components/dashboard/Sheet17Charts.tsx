import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Cell,
  AreaChart, Area, ComposedChart, Line,
} from "recharts";

interface Sheet17ChartsProps {
  deals: Deal[];
}

const BLUE_SHADES = [
  '#002D62', '#0c2a4b', '#1B4A8C', '#2E6EB5', '#4A9BE8',
  '#7EC8F5', '#aee8fb', '#b0d9f7', '#c8e6ff', '#d1e9ff',
];

export function Sheet17Charts({ deals }: Sheet17ChartsProps) {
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

  const sourceShare = useMemo(() => {
    const years = [...new Set(deals.map(d => d.year).filter(Boolean))].sort();
    return years.map(year => {
      const yd = deals.filter(d => d.year === year);
      const global = yd.filter(d => d.investmentSource === 'Global').reduce((s, d) => s + d.amountUSD, 0);
      const local = yd.filter(d => d.investmentSource === 'Local').reduce((s, d) => s + d.amountUSD, 0);
      const total = global + local || 1;
      return {
        year,
        'Global': Math.round((global / total) * 100),
        'Local': Math.round((local / total) * 100),
      };
    });
  }, [deals]);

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
      return {
        year,
        'Top Sector Share': Math.round(topShare),
        sectors: Object.keys(sectors).length,
      };
    });
  }, [deals]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Deal Intelligence</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Deal Transparency</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={disclosureData} barCategoryGap="25%">
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Lato' }} />
              <Bar dataKey="Disclosed" stackId="a" fill="#002D62" />
              <Bar dataKey="Undisclosed" stackId="a" fill="#7EC8F5" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Global vs Local Investment Share</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={sourceShare}>
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={(v: number) => `${v}%`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} domain={[0, 100]} />
              <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Lato' }} />
              <Area type="monotone" dataKey="Global" stackId="1" stroke="#002D62" fill="#002D62" fillOpacity={0.85} />
              <Area type="monotone" dataKey="Local" stackId="1" stroke="#f4a261" fill="#f4a261" fillOpacity={0.7} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card lg:col-span-2">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Sector Concentration Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={sectorConcentration}>
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
              <YAxis tickFormatter={(v: number) => `${v}%`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} domain={[0, 100]} />
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Lato' }} />
              <Bar dataKey="Top Sector Share" fill="#002D62" name="Top Sector Share %" radius={[3, 3, 0, 0]} barSize={20}>
                {sectorConcentration.map((_, i) => (
                  <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
                ))}
              </Bar>
              <Line type="monotone" dataKey="sectors" stroke="#f4a261" strokeWidth={2} dot={{ r: 3, fill: '#f4a261' }} name="Active Sectors" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
