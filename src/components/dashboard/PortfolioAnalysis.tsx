import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, Legend } from "recharts";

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

export function PortfolioAnalysis({ deals, showBkash }: PortfolioAnalysisProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  // Sector funding share — horizontal bar chart
  const sectorFunding = useMemo(() => {
    const sectors: Record<string, number> = {};
    filtered.forEach((d) => { if (d.sector) sectors[d.sector] = (sectors[d.sector] || 0) + d.amountUSD; });
    return Object.entries(sectors)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, amount]) => ({
        name: name.length > 25 ? name.slice(0, 23) + '…' : name,
        amount: Math.round(amount / 1_000_000),
      }));
  }, [filtered]);

  // Deal count by investor type — horizontal bar
  const investorTypeDeals = useMemo(() => {
    const types: Record<string, { count: number; funding: number }> = {};
    filtered.forEach((d) => {
      if (!d.investorType) return;
      if (!types[d.investorType]) types[d.investorType] = { count: 0, funding: 0 };
      types[d.investorType].count++;
      types[d.investorType].funding += d.amountUSD;
    });
    return Object.entries(types)
      .sort((a, b) => b[1].count - a[1].count)
      .map(([name, data]) => ({
        name,
        count: data.count,
        funding: Math.round(data.funding / 1_000_000),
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
        y: Math.max(data.funding / 1_000_000, 0.1), // ensure positive for log scale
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
      
      {/* Sector Funding + Deals by Investor Type */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Top Sectors by Total Funding</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sectorFunding} layout="vertical" barCategoryGap="18%">
              <XAxis type="number" tickFormatter={(v) => `$${v} Mn`} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#333' }} tickLine={false} axisLine={false} width={140} />
              <Tooltip formatter={(v: number) => `$${v} Mn`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Bar dataKey="amount" radius={[0, 3, 3, 0]}>
                {sectorFunding.map((_, i) => (
                  <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Deals by Investor Type — horizontal grouped bar */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Investor Type: Deal Count and Funding</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={investorTypeDeals} layout="vertical" barCategoryGap="20%">
              <XAxis type="number" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#333' }} tickLine={false} axisLine={false} width={110} />
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
              <Bar dataKey="count" name="Deal Count" fill="#002D62" radius={[0, 3, 3, 0]} barSize={14} />
              <Bar dataKey="funding" name="Funding ($Mn)" fill="#7EC8F5" radius={[0, 3, 3, 0]} barSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bubble Chart with log scale Y */}
      <div className="dash-card mb-4">
        <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>
          Sector Performance Overview
        </h3>
        <ResponsiveContainer width="100%" height={450}>
          <ScatterChart margin={{ top: 50, right: 40, bottom: 20, left: 30 }}>
            <XAxis type="number" dataKey="x" name="Deal Count" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} label={{ value: "Deal Count", position: "bottom", offset: 0, style: { fontSize: 12, fontFamily: 'Lato', fill: '#0c2a4b' } }} />
            <YAxis
              type="number"
              dataKey="y"
              name="Funding (Mn)"
              scale="log"
              domain={[0.5, 800]}
              ticks={[1, 5, 10, 50, 100, 200, 700]}
              tickFormatter={(v: number) => `$${Math.round(v)} Mn`}
              tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }}
              tickLine={false}
              axisLine={false}
              label={{ value: "Total Funding (Mn, log scale)", angle: -90, position: "insideLeft", offset: -10, style: { fontSize: 12, fontFamily: 'Lato', fill: '#0c2a4b' } }}
            />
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
                <g className="chart-hover-target" style={{ cursor: 'pointer' }}>
                  <circle cx={cx} cy={cy} r={r} fill={color} fillOpacity={0.75} stroke="#fff" strokeWidth={1.5} />
                </g>
              );
            }} />
          </ScatterChart>
        </ResponsiveContainer>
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
