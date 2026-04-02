import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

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
  'Education': '#f4a261',
  'Food & Agriculture': '#9CA3AF',
  'Energy & Climate': '#0c2a4b',
  'Sports, Media & Entertainment': '#aee8fb',
  'Garments & Textile': '#ffb980',
  'Travel & Tourism': '#b0d9f7',
  'Real Estate & Property': '#c8e6ff',
  'Water & Sanitation': '#d1e9ff',
  'Legal Technology': '#bfefff',
};

export function PortfolioAnalysis({ deals, showBkash }: PortfolioAnalysisProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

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

  // Build legend items
  const legendItems = useMemo(() => {
    return bubbleData.map(b => ({
      name: b.name,
      color: SECTOR_COLORS[b.name] || '#1B4A8C',
    }));
  }, [bubbleData]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Portfolio Analysis</h2>
      <div className="dash-card">
        <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>
          Sector Performance Overview
        </h3>
        <div className="flex flex-wrap gap-3 mb-3">
          {legendItems.map(item => (
            <div key={item.name} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
              <span style={{ fontSize: 11, fontFamily: 'Lato', color: '#333' }}>{item.name}</span>
            </div>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={450}>
          <ScatterChart margin={{ top: 20, right: 40, bottom: 20, left: 30 }}>
            <XAxis type="number" dataKey="x" name="Deal Count" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} label={{ value: "Deal Count", position: "bottom", offset: 0, style: { fontSize: 12, fontFamily: 'Lato', fill: '#0c2a4b' } }} />
            <YAxis type="number" dataKey="y" name="Funding ($M)" tickFormatter={(v: number) => `$${Math.round(v)}M`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} label={{ value: "Total Funding ($M)", angle: -90, position: "insideLeft", offset: -10, style: { fontSize: 12, fontFamily: 'Lato', fill: '#0c2a4b' } }} />
            <ZAxis type="number" dataKey="z" name="Unique Companies" range={[400, 5000]} />
            <Tooltip
              content={({ payload }) => {
                if (!payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Lato', fontSize: 13 }}>
                    <p style={{ fontWeight: 700, color: '#0c2a4b', marginBottom: 4 }}>{d.name}</p>
                    <p style={{ color: '#6c6c6c' }}>Deals: {d.x}</p>
                    <p style={{ color: '#6c6c6c' }}>Funding: ${Math.round(d.y)}M</p>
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
      </div>
    </div>
  );
}
