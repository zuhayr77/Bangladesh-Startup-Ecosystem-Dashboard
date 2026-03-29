import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface PortfolioAnalysisProps {
  deals: Deal[];
  showBkash: boolean;
}

const COLORS = [
  '#002D62', '#1B4A8C', '#2E6EB5', '#4A9BE8', '#7EC8F5',
  '#aee8fb', '#374151', '#9CA3AF', '#f4a261', '#ffb980',
  '#0c2a4b', '#b0d9f7', '#c8e6ff', '#d1e9ff', '#bfefff',
];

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
        name: sector.length > 18 ? sector.slice(0, 16) + '...' : sector,
        fullName: sector,
        x: data.count,
        y: data.funding,
        z: data.companies.size,
      }))
      .sort((a, b) => b.y - a.y);
  }, [filtered]);

  const formatFunding = (v: number) => {
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}m`;
    if (v >= 1_000) return `$${(v / 1_000).toFixed(0)}k`;
    return `$${v}`;
  };

  return (
    <div>
      <h2 className="dash-section-title mb-4">Portfolio Analysis</h2>
      <div className="dash-card">
        <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>
          Sector Bubble Chart — Deal Count (x) vs. Total Funding (y) · Bubble size = Unique Companies funded
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <ScatterChart>
            <XAxis type="number" dataKey="x" name="Deal Count" tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} />
            <YAxis type="number" dataKey="y" name="Total Funding" tickFormatter={formatFunding} tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
            <ZAxis type="number" dataKey="z" name="Unique Companies" range={[50, 800]} />
            <Tooltip
              content={({ payload }) => {
                if (!payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 8, fontFamily: 'Inter', fontSize: 12 }}>
                    <p style={{ fontWeight: 600, color: '#0c2a4b' }}>{d.fullName}</p>
                    <p style={{ color: '#6c6c6c' }}>Deals: {d.x}</p>
                    <p style={{ color: '#6c6c6c' }}>Funding: {formatFunding(d.y)}</p>
                    <p style={{ color: '#6c6c6c' }}>Companies: {d.z}</p>
                  </div>
                );
              }}
            />
            <Scatter data={bubbleData}>
              {bubbleData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.75} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
