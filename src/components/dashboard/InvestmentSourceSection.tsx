import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

interface InvestmentSourceProps {
  deals: Deal[];
  showBkash: boolean;
}

const GLOBAL_COLOR = '#002d62';
const LOCAL_COLOR = '#4A9BE8';

export function InvestmentSourceSection({ deals, showBkash }: InvestmentSourceProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  // Global vs Local investments over time (stacked bar)
  const investmentsByYear = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      return {
        year,
        Global: Math.round(yd.filter((d) => d.investmentSource === "Global").reduce((s, d) => s + d.amountUSD, 0) / 1_000_000),
        Local: Math.round(yd.filter((d) => d.investmentSource === "Local").reduce((s, d) => s + d.amountUSD, 0) / 1_000_000),
      };
    });
  }, [filtered]);

  // Global vs Local Split by Round — 100% stacked horizontal bar
  const splitByRound = useMemo(() => {
    const rounds: Record<string, { global: number; local: number }> = {};
    filtered.forEach((d) => {
      if (!d.round) return;
      if (!rounds[d.round]) rounds[d.round] = { global: 0, local: 0 };
      if (d.investmentSource === 'Global') rounds[d.round].global += d.amountUSD;
      else if (d.investmentSource === 'Local') rounds[d.round].local += d.amountUSD;
    });
    return Object.entries(rounds)
      .sort((a, b) => (b[1].global + b[1].local) - (a[1].global + a[1].local))
      .map(([round, data]) => {
        const total = data.global + data.local;
        return {
          round,
          'Global %': total > 0 ? Math.round((data.global / total) * 100) : 0,
          'Local %': total > 0 ? Math.round((data.local / total) * 100) : 0,
        };
      });
  }, [filtered]);

  const investorTypeBreakdown = useMemo(() => {
    const types: Record<string, { volume: number; count: number }> = {};
    filtered.forEach((d) => {
      if (!d.investorType) return;
      if (!types[d.investorType]) types[d.investorType] = { volume: 0, count: 0 };
      types[d.investorType].volume += d.amountUSD;
      types[d.investorType].count++;
    });
    return Object.entries(types)
      .sort((a, b) => b[1].volume - a[1].volume)
      .map(([type, data]) => ({ type, ...data }));
  }, [filtered]);

  const maxCount = useMemo(() => Math.max(...investorTypeBreakdown.map((d) => d.count)), [investorTypeBreakdown]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Investment Source Analysis</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Global vs Local Investments over time */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Global vs Local Investments Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={investmentsByYear} barCategoryGap="20%">
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={{ stroke: '#e0e8f0' }} />
              <YAxis tickFormatter={(v) => `$${v}M`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => `$${v} Mn`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
              <Bar dataKey="Global" stackId="a" fill={GLOBAL_COLOR} />
              <Bar dataKey="Local" stackId="a" fill={LOCAL_COLOR} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Global vs Local Split by Round — 100% stacked horizontal bar */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Global vs Local Split by Round</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={splitByRound} layout="vertical" barCategoryGap="18%">
              <XAxis type="number" tickFormatter={(v) => `${v}%`} domain={[0, 100]} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="round" type="category" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#333' }} tickLine={false} axisLine={false} width={90} />
              <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
              <Bar dataKey="Global %" stackId="a" fill={GLOBAL_COLOR} />
              <Bar dataKey="Local %" stackId="a" fill={LOCAL_COLOR} radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Investor type table */}
      <div className="dash-card mt-4">
        <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Investor Type Breakdown</h3>
        <table className="w-full text-sm font-body">
          <thead>
            <tr style={{ borderBottom: '1px solid #e0e8f0' }}>
              <th className="text-left py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Type</th>
              <th className="text-right py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Volume</th>
              <th className="text-right py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Count</th>
            </tr>
          </thead>
          <tbody>
            {investorTypeBreakdown.map((row, i) => (
              <tr key={row.type} className="dash-hoverable transition-colors cursor-default" style={{ borderBottom: '1px solid #e0e8f0', background: i % 2 === 0 ? '#f0f6fb' : '#fff' }}>
                <td className="py-1.5" style={{ color: '#333', fontSize: 12 }}>{row.type}</td>
                <td className="py-1.5 text-right font-medium" style={{ color: '#0c2a4b', fontSize: 12 }}>{formatUSD(row.volume)}</td>
                <td className="py-1.5 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <span style={{ color: '#333', fontSize: 12 }}>{row.count}</span>
                    <div className="w-16 h-2 rounded-full overflow-hidden" style={{ background: '#e6f8ff' }}>
                      <div className="h-full rounded-full" style={{ width: `${(row.count / maxCount) * 100}%`, background: 'linear-gradient(90deg, #1B4A8C, #4A9BE8)' }} />
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
