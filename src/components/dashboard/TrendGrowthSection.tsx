import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface TrendGrowthProps {
  deals: Deal[];
  showBkash: boolean;
}

const GLOBAL_COLOR = '#002d62';
const LOCAL_COLOR = '#4A9BE8';

export function TrendGrowthSection({ deals, showBkash }: TrendGrowthProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  // Investment Source by Round — 100% stacked bar
  const sourceByRound = useMemo(() => {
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

  return (
    <div className="dash-card">
      <h3 className="text-sm font-semibold mb-2 font-body" style={{ color: '#0c2a4b' }}>Investment Source by Round</h3>
      <p className="text-xs mb-4" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>
        Share of global vs local funding for each investment round
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={sourceByRound} layout="vertical" barCategoryGap="18%">
          <XAxis type="number" tickFormatter={(v) => `${v}%`} domain={[0, 100]} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
          <YAxis dataKey="round" type="category" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#333' }} tickLine={false} axisLine={false} width={90} />
          <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
          <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
          <Bar dataKey="Global" stackId="a" fill={GLOBAL_COLOR} />
          <Bar dataKey="Local" stackId="a" fill={LOCAL_COLOR} radius={[0, 3, 3, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
