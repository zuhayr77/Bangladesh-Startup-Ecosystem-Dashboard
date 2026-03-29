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
  '#002D62', '#1B4A8C', '#2E6EB5', '#4A9BE8', '#7EC8F5',
  '#aee8fb', '#374151', '#9CA3AF', '#f4a261', '#ffb980',
  '#0c2a4b', '#b0d9f7', '#c8e6ff', '#d1e9ff', '#bfefff',
];

export function SectorRoundSection({ deals, showBkash }: SectorRoundProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const sectorFunding = useMemo(() => {
    const sectors: Record<string, number> = {};
    filtered.forEach((d) => { if (d.sector) sectors[d.sector] = (sectors[d.sector] || 0) + d.amountUSD; });
    return Object.entries(sectors).sort((a, b) => b[1] - a[1])
      .map(([sector, amount]) => ({ sector: sector.length > 20 ? sector.slice(0, 18) + '...' : sector, fullSector: sector, amount }));
  }, [filtered]);

  const sectorDealCount = useMemo(() => {
    const sectors: Record<string, number> = {};
    filtered.forEach((d) => { if (d.sector) sectors[d.sector] = (sectors[d.sector] || 0) + 1; });
    return Object.entries(sectors).sort((a, b) => b[1] - a[1])
      .map(([sector, count]) => ({ name: sector.length > 20 ? sector.slice(0, 18) + '...' : sector, fullName: sector, value: count }));
  }, [filtered]);

  const roundBreakdown = useMemo(() => {
    const rounds: Record<string, { volume: number; count: number }> = {};
    filtered.forEach((d) => {
      if (!d.round) return;
      if (!rounds[d.round]) rounds[d.round] = { volume: 0, count: 0 };
      rounds[d.round].volume += d.amountUSD;
      rounds[d.round].count++;
    });
    return Object.entries(rounds).sort((a, b) => b[1].volume - a[1].volume)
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
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Total Funding by Sector</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={sectorFunding} layout="vertical" barCategoryGap="15%">
              <XAxis type="number" tickFormatter={fmtAxis} tick={{ fontSize: 9, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="sector" type="category" tick={{ fontSize: 9, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} width={100} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Bar dataKey="amount" fill="#021b3b" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Deal Distribution by Sector</h3>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie data={sectorDealCount} cx="50%" cy="45%" innerRadius={60} outerRadius={120} paddingAngle={1} dataKey="value">
                {sectorDealCount.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} formatter={(value) => value.length > 18 ? value.slice(0, 16) + '...' : value} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Investment Round Summary</h3>
          <table className="w-full text-sm font-body">
            <thead>
              <tr style={{ borderBottom: '1px solid #e0e8f0' }}>
                <th className="text-left py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Round</th>
                <th className="text-right py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Volume ▼</th>
                <th className="text-right py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Count</th>
              </tr>
            </thead>
            <tbody>
              {roundBreakdown.map((row, i) => (
                <tr key={row.round} className="dash-hoverable transition-colors cursor-default" style={{ borderBottom: '1px solid #e0e8f0', background: i % 2 === 0 ? '#f0f6fb' : '#fff' }}>
                  <td className="py-1.5" style={{ color: '#333' }}>{row.round}</td>
                  <td className="py-1.5 text-right font-medium" style={{ color: '#0c2a4b' }}>{formatUSD(row.volume)}</td>
                  <td className="py-1.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span style={{ color: '#333' }}>{row.count}</span>
                      <div className="w-16 h-2 rounded-full overflow-hidden" style={{ background: '#e6f8ff' }}>
                        <div className="h-full rounded-full" style={{ width: `${(row.count / maxRoundCount) * 100}%`, background: 'linear-gradient(90deg, #f4a261, #ffb980)' }} />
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
