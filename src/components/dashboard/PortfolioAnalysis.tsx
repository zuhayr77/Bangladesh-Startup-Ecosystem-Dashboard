import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, Label } from "recharts";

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
        name: sector.length > 16 ? sector.slice(0, 14) + '…' : sector,
        fullName: sector,
        x: data.count,
        y: data.funding / 1_000_000,
        z: data.companies.size,
      }))
      .sort((a, b) => b.y - a.y);
  }, [filtered]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Portfolio Analysis</h2>
      <div className="dash-card">
        <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>
          Sector Landscape — Deal Count vs Funding ($M)
        </h3>
        <p className="text-xs mb-3" style={{ color: '#6c6c6c' }}>Bubble size = unique companies funded</p>
        <ResponsiveContainer width="100%" height={450}>
          <ScatterChart margin={{ top: 20, right: 40, bottom: 40, left: 30 }}>
            <XAxis type="number" dataKey="x" name="Deal Count" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false}>
              <Label value="Deal Count" position="bottom" offset={15} style={{ fontSize: 12, fontFamily: 'Lato', fill: '#0c2a4b', fontWeight: 600 }} />
            </XAxis>
            <YAxis type="number" dataKey="y" name="Funding ($M)" tickFormatter={(v: number) => `$${Math.round(v)}M`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false}>
              <Label value="Total Funding ($M)" angle={-90} position="insideLeft" offset={-10} style={{ fontSize: 12, fontFamily: 'Lato', fill: '#0c2a4b', fontWeight: 600 }} />
            </YAxis>
            <ZAxis type="number" dataKey="z" name="Unique Companies" range={[300, 4000]} />
            <Tooltip
              content={({ payload }) => {
                if (!payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Lato', fontSize: 12 }}>
                    <p style={{ fontWeight: 700, color: '#0c2a4b', marginBottom: 4 }}>{d.fullName}</p>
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
              const idx = bubbleData.findIndex(b => b.name === payload.name);
              const color = COLORS[idx % COLORS.length];
              const minZ = Math.min(...bubbleData.map(b => b.z));
              const maxZ = Math.max(...bubbleData.map(b => b.z));
              const range = maxZ - minZ || 1;
              const r = 20 + ((payload.z - minZ) / range) * 50;
              return (
                <g>
                  <circle cx={cx} cy={cy} r={r} fill={color} fillOpacity={0.8} stroke="#fff" strokeWidth={1.5} />
                  {r > 24 && (
                    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize={r > 45 ? 11 : 9} fontFamily="Lato" fontWeight={700} pointerEvents="none">
                      {payload.name}
                    </text>
                  )}
                </g>
              );
            }} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
