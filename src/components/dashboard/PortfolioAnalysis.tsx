import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

interface PortfolioAnalysisProps {
  deals: Deal[];
  showBkash: boolean;
}

const COLORS = [
  'hsl(213, 62%, 15%)', 'hsl(204, 85%, 55%)', 'hsl(43, 96%, 56%)',
  'hsl(152, 55%, 45%)', 'hsl(25, 95%, 55%)', 'hsl(0, 72%, 55%)',
  'hsl(270, 55%, 55%)', 'hsl(180, 55%, 45%)', 'hsl(330, 65%, 55%)',
  'hsl(85, 55%, 50%)', 'hsl(213, 45%, 25%)', 'hsl(204, 85%, 72%)',
  'hsl(43, 96%, 76%)', 'hsl(152, 55%, 65%)', 'hsl(25, 95%, 75%)',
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
        <h3 className="text-sm font-semibold text-foreground mb-1 font-body">
          Sector Bubble Chart — Deal Count (x) vs. Total Funding (y) · Bubble size = Unique Companies funded
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <ScatterChart>
            <XAxis type="number" dataKey="x" name="Deal Count" tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} />
            <YAxis type="number" dataKey="y" name="Total Funding" tickFormatter={formatFunding} tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} axisLine={false} />
            <ZAxis type="number" dataKey="z" name="Unique Companies" range={[50, 800]} />
            <Tooltip
              content={({ payload }) => {
                if (!payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div className="bg-card border border-border rounded-lg p-2 shadow-lg text-xs font-body">
                    <p className="font-semibold text-foreground">{d.fullName}</p>
                    <p className="text-muted-foreground">Deals: {d.x}</p>
                    <p className="text-muted-foreground">Funding: {formatFunding(d.y)}</p>
                    <p className="text-muted-foreground">Companies: {d.z}</p>
                  </div>
                );
              }}
            />
            <Scatter data={bubbleData}>
              {bubbleData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.7} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
