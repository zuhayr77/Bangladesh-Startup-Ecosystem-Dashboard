import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from "recharts";

interface PortfolioAnalysisProps {
  deals: Deal[];
  showBkash: boolean;
}

const SECTOR_COLORS: Record<string, string> = {
  'Financial Services': '#002D62',
  'Ecommerce & Retail': '#1B4A8C',
  'Logistics & Mobility': '#2E6EB5',
  'Healthcare': '#4A9BE8',
  'Software, Technology & Enterprise Solutions': '#7EC8F5',
  'Consumer Services': '#374151',
  'Education': '#0c2a4b',
  'Food & Agriculture': '#9CA3AF',
  'Energy & Climate': '#aee8fb',
  'Sports, Media & Entertainment': '#b0d9f7',
  'Garments & Textile': '#c8e6ff',
  'Travel & Tourism': '#d1e9ff',
  'Real Estate & Property': '#1B4A8C',
  'Water & Sanitation': '#2E6EB5',
  'Legal Technology': '#4A9BE8',
};

const BLUE_SHADES = [
  '#002D62', '#0c2a4b', '#1B4A8C', '#2E6EB5', '#4A9BE8',
  '#7EC8F5', '#aee8fb', '#b0d9f7', '#c8e6ff', '#d1e9ff',
];

const INVESTOR_TYPE_COLORS: Record<string, string> = {
  'VC': '#002D62',
  'Corporate': '#2E6EB5',
  'Angels': '#9CA3AF',
  'DFI': '#374151',
  'Grant/Non-Equity': '#7EC8F5',
};

export function PortfolioAnalysis({ deals, showBkash }: PortfolioAnalysisProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  // Sector funding share — donut chart (no labels/lines)
  const sectorDonut = useMemo(() => {
    const total = filtered.reduce((s, d) => s + d.amountUSD, 0);
    const sectors: Record<string, number> = {};
    filtered.forEach((d) => { if (d.sector) sectors[d.sector] = (sectors[d.sector] || 0) + d.amountUSD; });
    return Object.entries(sectors)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, amount]) => ({
        name: name.length > 25 ? name.slice(0, 23) + '…' : name,
        value: amount,
        pct: total > 0 ? Math.round((amount / total) * 100) : 0,
      }));
  }, [filtered]);

  // Investor type deal count — radar chart (normalized to % for visibility)
  const investorTypeRadar = useMemo(() => {
    const types: Record<string, { count: number; funding: number }> = {};
    filtered.forEach((d) => {
      if (!d.investorType) return;
      if (!types[d.investorType]) types[d.investorType] = { count: 0, funding: 0 };
      types[d.investorType].count++;
      types[d.investorType].funding += d.amountUSD;
    });
    const entries = Object.entries(types).sort((a, b) => b[1].count - a[1].count);
    const maxCount = Math.max(...entries.map(([, d]) => d.count), 1);
    const maxFunding = Math.max(...entries.map(([, d]) => d.funding), 1);
    return entries.map(([name, data]) => ({
      name,
      count: Math.round((data.count / maxCount) * 100),
      funding: Math.round((data.funding / maxFunding) * 100),
      rawCount: data.count,
      rawFunding: Math.round(data.funding / 1_000_000),
    }));
  }, [filtered]);

  // Bubble chart data
  const bubbleData = useMemo(() => {
    const sectors: Record<string, { count: number; funding: number; companies: Set<string> }> = {};
    filtered.forEach((d) => {
      if (!d.sector) return;
      if (!sectors[d.sector]) sectors[d.sector] = { count: 0, funding: 0, companies: new Set() };
      sectors[d.sector].count++;
      sectors[d.sector].funding += d.amountUSD;
      sectors[d.sector].companies.add(d.company);
    });
    return Object.entries(sectors)
      .map(([sector, data]) => ({
        name: sector,
        x: data.count,
        y: data.funding / 1_000_000,
        z: data.companies.size,
      }))
      .sort((a, b) => b.y - a.y);
  }, [filtered]);

  const legendItems = useMemo(() => {
    return bubbleData.map(b => ({
      name: b.name,
      color: SECTOR_COLORS[b.name] || '#1B4A8C',
    }));
  }, [bubbleData]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Portfolio Analysis</h2>
      
      {/* Sector Funding Donut + Deals by Investor Type Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Sector Funding Share</h3>
          <div className="flex items-start gap-4">
            <ResponsiveContainer width="55%" height={300}>
              <PieChart>
                <Pie
                  data={sectorDonut}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={110}
                  paddingAngle={1}
                  dataKey="value"
                  label={false}
                  labelLine={false}
                >
                  {sectorDonut.map((_, i) => (
                    <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-1.5 pt-4" style={{ minWidth: 130 }}>
              {sectorDonut.map((item, i) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: BLUE_SHADES[i % BLUE_SHADES.length] }} />
                  <span style={{ fontSize: 11, fontFamily: 'Lato', color: '#333', lineHeight: 1.3 }}>
                    {item.name} <span style={{ color: '#6c6c6c' }}>({item.pct}%)</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Radar chart for deals by investor type */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Deals by Investor Type</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={investorTypeRadar} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke="#e0e8f0" />
              <PolarAngleAxis dataKey="name" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#333' }} />
              <PolarRadiusAxis tick={false} domain={[0, 100]} />
              <Radar name="Deal Count (%)" dataKey="count" stroke="#002D62" fill="#002D62" fillOpacity={0.3} strokeWidth={2} dot={{ r: 4, fill: '#002D62' }} />
              <Radar name="Funding (%)" dataKey="funding" stroke="#4A9BE8" fill="#4A9BE8" fillOpacity={0.15} strokeWidth={2} dot={{ r: 4, fill: '#4A9BE8' }} />
              <Tooltip content={({ payload }) => {
                if (!payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Lato', fontSize: 13 }}>
                    <p style={{ fontWeight: 600, color: '#0c2a4b' }}>{d.name}</p>
                    <p style={{ color: '#333' }}>Deals: {d.rawCount}</p>
                    <p style={{ color: '#333' }}>Funding: ${d.rawFunding} Mn</p>
                  </div>
                );
              }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bubble Chart */}
      <div className="dash-card mb-4">
        <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>
          Sector Performance Overview
        </h3>
        <ResponsiveContainer width="100%" height={450}>
          <ScatterChart margin={{ top: 20, right: 40, bottom: 20, left: 30 }}>
            <XAxis type="number" dataKey="x" name="Deal Count" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} label={{ value: "Deal Count", position: "bottom", offset: 0, style: { fontSize: 12, fontFamily: 'Lato', fill: '#0c2a4b' } }} />
            <YAxis type="number" dataKey="y" name="Funding (Mn)" tickFormatter={(v: number) => `$${Math.round(v)} Mn`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} label={{ value: "Total Funding (Mn)", angle: -90, position: "insideLeft", offset: -10, style: { fontSize: 12, fontFamily: 'Lato', fill: '#0c2a4b' } }} />
            <ZAxis type="number" dataKey="z" name="Unique Companies" range={[400, 5000]} />
            <Tooltip
              content={({ payload }) => {
                if (!payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Lato', fontSize: 13 }}>
                    <p style={{ fontWeight: 700, color: '#0c2a4b', marginBottom: 4 }}>{d.name}</p>
                    <p style={{ color: '#6c6c6c' }}>Deals: {d.x}</p>
                    <p style={{ color: '#6c6c6c' }}>Funding: ${Math.round(d.y)} Mn</p>
                    <p style={{ color: '#6c6c6c' }}>Companies: {d.z}</p>
                  </div>
                );
              }}
            />
            <Scatter data={bubbleData} shape={(props: any) => {
              const { cx, cy, payload } = props;
              if (!cx || !cy) return null;
              const color = SECTOR_COLORS[payload.name] || '#1B4A8C';
              const minZ = Math.min(...bubbleData.map(b => b.z));
              const maxZ = Math.max(...bubbleData.map(b => b.z));
              const range = maxZ - minZ || 1;
              const r = 18 + ((payload.z - minZ) / range) * 45;
              return (
                <g>
                  <circle cx={cx} cy={cy} r={r} fill={color} fillOpacity={0.75} stroke="#fff" strokeWidth={1.5} />
                </g>
              );
            }} />
          </ScatterChart>
        </ResponsiveContainer>
        {/* Legend below, full width, spaced out */}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-4 px-4">
          {legendItems.map(item => (
            <div key={item.name} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: item.color }} />
              <span style={{ fontSize: 11, fontFamily: 'Lato', color: '#333' }}>{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
