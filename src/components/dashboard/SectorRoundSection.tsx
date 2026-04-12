import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface SectorRoundProps {
  deals: Deal[];
  showBkash: boolean;
}

const ROUND_COLORS: Record<string, string> = {
  'Grant': '#bfefff',
  'Pre-Seed': '#7EC8F5',
  'Seed': '#4A9BE8',
  'Pre-Series A': '#2E6EB5',
  'Series A': '#1B4A8C',
  'Series B+': '#002D62',
  'M&A': '#f4a261',
  'Debt': '#374151',
  'Unknown': '#9CA3AF',
};

const ROUND_ORDER = ['Grant', 'Pre-Seed', 'Seed', 'Pre-Series A', 'Series A', 'Series B+', 'M&A', 'Debt', 'Unknown'];

export function SectorRoundSection({ deals, showBkash }: SectorRoundProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const roundData = useMemo(() => {
    const rounds: Record<string, number> = {};
    filtered.forEach((d) => {
      if (!d.round) return;
      rounds[d.round] = (rounds[d.round] || 0) + d.amountUSD;
    });
    // Sort by ROUND_ORDER
    return ROUND_ORDER
      .filter(r => rounds[r])
      .map(r => {
        const row: Record<string, any> = { round: r };
        // For horizontal stacked, we just show total as a single segment with round color
        row['amount'] = Math.round(rounds[r] / 1_000_000);
        return row;
      });
  }, [filtered]);

  return (
    <div className="dash-card h-full">
      <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Funding by Investment Round</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={roundData} layout="vertical" barCategoryGap="18%" margin={{ left: 0, right: 10, top: 5, bottom: 5 }}>
          <XAxis type="number" tickFormatter={(v) => `$${v}M`} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
          <YAxis dataKey="round" type="category" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#333' }} tickLine={false} axisLine={false} width={90} />
          <Tooltip formatter={(v: number) => `$${v} Mn`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
          <Bar dataKey="amount" radius={[0, 3, 3, 0]}>
            {roundData.map((row) => (
              <rect key={row.round} fill={ROUND_COLORS[row.round as string] || '#1B4A8C'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="mt-2 text-xs italic" style={{ color: '#6c6c6c', fontFamily: 'Lato', lineHeight: 1.5 }}>
        <strong>Note:</strong> Rounds are ordered from earliest (Grant) to latest (Series B+). 
        M&A and Debt are non-equity transactions. "Unknown" covers deals with undisclosed round types.
      </p>
    </div>
  );
}
