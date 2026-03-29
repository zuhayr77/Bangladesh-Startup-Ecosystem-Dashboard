import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, Cell, Label, LabelList } from "recharts";

interface PortfolioAnalysisProps {
  deals: Deal[];
  showBkash: boolean;
}

const COLORS = [
  '#002D62', '#1B4A8C', '#2E6EB5', '#4A9BE8', '#7EC8F5',
  '#aee8fb', '#374151', '#9CA3AF', '#f4a261', '#ffb980',
  '#0c2a4b', '#b0d9f7', '#c8e6ff', '#d1e9ff', '#bfefff',
];

const CustomLabel = (props: any) => {
  const { cx, cy, payload } = props;
  if (!payload || !cx || !cy) return null;
  const label = payload.name;
  return (
    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize={11} fontFamily="Lato" fontWeight={700} pointerEvents="none">
      {label}
    </text>
  );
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
        name: sector.length > 16 ? sector.slice(0, 14) + '...' : sector,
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
          Sector Landscape — Deal Count vs Total Funding
        </h3>
        <p className="text-xs mb-3" style={{ color: '#6c6c6c' }}>Bubble size represents the number of unique companies funded in each sector</p>
        <div className="flex items-center gap-6 mb-2 ml-12">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-full" style={{ background: '#002D62' }} />
            <span className="text-xs" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>High</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-full" style={{ background: '#4A9BE8' }} />
            <span className="text-xs" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Mid</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#7EC8F5' }} />
            <span className="text-xs" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Low</span>
          </div>
          <span className="text-xs italic" style={{ color: '#6c6c6c' }}>Bubble size = unique companies</span>
        </div>
        <ResponsiveContainer width="100%" height={500}>
          <ScatterChart margin={{ top: 20, right: 30, bottom: 30, left: 20 }}>
            <XAxis type="number" dataKey="x" name="Deal Count" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false}>
              <Label value="Deal Count" position="bottom" offset={10} style={{ fontSize: 12, fontFamily: 'Lato', fill: '#0c2a4b', fontWeight: 600 }} />
            </XAxis>
            <YAxis type="number" dataKey="y" name="Total Funding (USD)" tickFormatter={formatFunding} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false}>
              <Label value="Total Funding (USD)" angle={-90} position="insideLeft" offset={-5} style={{ fontSize: 12, fontFamily: 'Lato', fill: '#0c2a4b', fontWeight: 600 }} />
            </YAxis>
            <ZAxis type="number" dataKey="z" name="Unique Companies" range={[200, 3000]} />
            <Tooltip
              content={({ payload }) => {
                if (!payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Lato', fontSize: 12 }}>
                    <p style={{ fontWeight: 700, color: '#0c2a4b', marginBottom: 4 }}>{d.fullName}</p>
                    <p style={{ color: '#6c6c6c' }}>Deals: {d.x}</p>
                    <p style={{ color: '#6c6c6c' }}>Funding: {formatFunding(d.y)}</p>
                    <p style={{ color: '#6c6c6c' }}>Companies: {d.z}</p>
                  </div>
                );
              }}
            />
            <Scatter data={bubbleData} shape={(props: any) => {
              const { cx, cy, payload } = props;
              const idx = bubbleData.findIndex(b => b.name === payload.name);
              const color = COLORS[idx % COLORS.length];
              // Compute radius from z value
              const minZ = Math.min(...bubbleData.map(b => b.z));
              const maxZ = Math.max(...bubbleData.map(b => b.z));
              const range = maxZ - minZ || 1;
              const minR = 18;
              const maxR = 65;
              const r = minR + ((payload.z - minZ) / range) * (maxR - minR);
              return (
                <g>
                  <circle cx={cx} cy={cy} r={r} fill={color} fillOpacity={0.8} stroke="#fff" strokeWidth={1.5} />
                  {r > 22 && (
                    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize={r > 40 ? 11 : 9} fontFamily="Lato" fontWeight={700} pointerEvents="none">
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
