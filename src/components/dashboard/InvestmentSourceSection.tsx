import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Cell,
} from "recharts";

interface InvestmentSourceProps {
  deals: Deal[];
  showBkash: boolean;
}

const GLOBAL_COLOR = '#002d62';
const LOCAL_COLOR = '#4A9BE8';

const BLUE_SHADES = [
  '#002D62', '#0c2a4b', '#1B4A8C', '#2E6EB5', '#4A9BE8',
  '#7EC8F5', '#aee8fb', '#b0d9f7', '#c8e6ff',
];

export function InvestmentSourceSection({ deals, showBkash }: InvestmentSourceProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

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
          Global: total > 0 ? Math.round((data.global / total) * 100) : 0,
          Local: total > 0 ? Math.round((data.local / total) * 100) : 0,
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
      .map(([type, data]) => ({ type, volume: Math.round(data.volume / 1_000_000), count: data.count }));
  }, [filtered]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Investment Source Analysis</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Investment Origin by Round */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Investment Origin by Round</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={splitByRound} layout="vertical" barCategoryGap="18%">
              <XAxis type="number" tickFormatter={(v) => `${v}%`} domain={[0, 100]} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="round" type="category" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#333' }} tickLine={false} axisLine={false} width={90} />
              <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
              <Bar dataKey="Global" stackId="a" fill={GLOBAL_COLOR} />
              <Bar dataKey="Local" stackId="a" fill={LOCAL_COLOR} radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Investor Type Breakdown — horizontal bar chart */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Investor Type Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={investorTypeBreakdown} layout="vertical" barCategoryGap="18%" margin={{ left: 0, right: 10, top: 5, bottom: 5 }}>
              <XAxis type="number" tickFormatter={(v) => `$${v}M`} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="type" type="category" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#333' }} tickLine={false} axisLine={false} width={120} />
              <Tooltip
                formatter={(v: number, name: string) => name === 'volume' ? `$${v} Mn` : `${v} deals`}
                contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }}
              />
              <Bar dataKey="volume" name="Funding Volume" radius={[0, 3, 3, 0]}>
                {investorTypeBreakdown.map((_, i) => (
                  <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
