import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";

interface SectorRoundProps {
  deals: Deal[];
  showBkash: boolean;
}

const COLORS = [
  'hsl(213, 62%, 15%)', 'hsl(204, 85%, 55%)', 'hsl(43, 96%, 56%)',
  'hsl(152, 55%, 45%)', 'hsl(25, 95%, 55%)', 'hsl(0, 72%, 55%)',
  'hsl(270, 55%, 55%)', 'hsl(180, 55%, 45%)', 'hsl(330, 65%, 55%)',
  'hsl(85, 55%, 50%)', 'hsl(213, 45%, 25%)', 'hsl(204, 85%, 72%)',
  'hsl(213, 62%, 35%)', 'hsl(152, 55%, 65%)', 'hsl(43, 96%, 76%)',
];

export function SectorRoundSection({ deals, showBkash }: SectorRoundProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const sectorFunding = useMemo(() => {
    const sectors: Record<string, number> = {};
    filtered.forEach((d) => {
      if (!d.sector) return;
      sectors[d.sector] = (sectors[d.sector] || 0) + d.amountUSD;
    });
    return Object.entries(sectors)
      .sort((a, b) => b[1] - a[1])
      .map(([sector, amount]) => ({ sector: sector.length > 20 ? sector.slice(0, 18) + '...' : sector, fullSector: sector, amount }));
  }, [filtered]);

  const sectorDealCount = useMemo(() => {
    const sectors: Record<string, number> = {};
    filtered.forEach((d) => {
      if (!d.sector) return;
      sectors[d.sector] = (sectors[d.sector] || 0) + 1;
    });
    return Object.entries(sectors)
      .sort((a, b) => b[1] - a[1])
      .map(([sector, count]) => ({ name: sector.length > 20 ? sector.slice(0, 18) + '...' : sector, value: count }));
  }, [filtered]);

  const roundBreakdown = useMemo(() => {
    const rounds: Record<string, { volume: number; count: number }> = {};
    filtered.forEach((d) => {
      if (!d.round) return;
      if (!rounds[d.round]) rounds[d.round] = { volume: 0, count: 0 };
      rounds[d.round].volume += d.amountUSD;
      rounds[d.round].count++;
    });
    return Object.entries(rounds)
      .sort((a, b) => b[1].volume - a[1].volume)
      .map(([round, data]) => ({ round, ...data }));
  }, [filtered]);

  const maxRoundCount = useMemo(() => Math.max(...roundBreakdown.map((d) => d.count)), [roundBreakdown]);

  const fmtAxis = (v: number) => {
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(0)}m`;
    if (v >= 1_000) return `${(v / 1_000).toFixed(0)}k`;
    return v.toString();
  };

  return (
    <div>
      <h2 className="dash-section-title mb-4">Sector & Round Breakdown</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold text-foreground mb-4 font-body">Funding Volume By Sector</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={sectorFunding} layout="vertical" barCategoryGap="15%">
              <XAxis type="number" tickFormatter={fmtAxis} tick={{ fontSize: 9, fontFamily: 'Inter' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="sector" type="category" tick={{ fontSize: 9, fontFamily: 'Inter' }} tickLine={false} axisLine={false} width={100} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="amount" fill="hsl(var(--dash-navy))" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold text-foreground mb-4 font-body">Deal Count By Sector</h3>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={sectorDealCount}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={1}
                dataKey="value"
              >
                {sectorDealCount.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold text-foreground mb-3 font-body">Investment Round Breakdown</h3>
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-1.5 dash-table-header">Round</th>
                <th className="text-right py-1.5 dash-table-header">Deal Volume ▼</th>
                <th className="text-right py-1.5 dash-table-header">Count</th>
              </tr>
            </thead>
            <tbody>
              {roundBreakdown.map((row) => (
                <tr key={row.round} className="dash-table-row">
                  <td className="py-1.5 text-foreground">{row.round}</td>
                  <td className="py-1.5 text-right font-medium text-foreground">{formatUSD(row.volume)}</td>
                  <td className="py-1.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="text-foreground">{row.count}</span>
                      <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(row.count / maxRoundCount) * 100}%`,
                            backgroundColor: 'hsl(var(--dash-orange))',
                          }}
                        />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
