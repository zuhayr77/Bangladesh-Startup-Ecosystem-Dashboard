import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";

interface SectorRoundProps {
  deals: Deal[];
  showBkash: boolean;
}

const BLUE_GRADIENT = [
  '#002D62', '#0c2a4b', '#1B4A8C', '#2E6EB5', '#4A9BE8',
  '#7EC8F5', '#aee8fb', '#b0d9f7', '#c8e6ff', '#d1e9ff',
];

export function SectorRoundSection({ deals, showBkash }: SectorRoundProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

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

  return (
    <div className="dash-card h-full">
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
              <tr key={row.round} className="dash-table-row transition-colors cursor-default" style={{ borderBottom: '1px solid #e0e8f0', background: i % 2 === 0 ? '#f0f6fb' : '#fff' }}>
                <td className="py-1.5" style={{ color: '#333' }}>{row.round}</td>
                <td className="py-1.5 text-right font-medium" style={{ color: '#0c2a4b' }}>{formatUSD(row.volume)}</td>
                <td className="py-1.5 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <span style={{ color: '#333' }}>{row.count}</span>
                    <div className="w-16 h-2 rounded-full overflow-hidden" style={{ background: '#e6f8ff' }}>
                      <div className="h-full rounded-full" style={{ width: `${(row.count / maxRoundCount) * 100}%`, background: `linear-gradient(90deg, ${BLUE_GRADIENT[i % BLUE_GRADIENT.length]}, ${BLUE_GRADIENT[(i + 2) % BLUE_GRADIENT.length]})` }} />
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
    </div>
  );
}
