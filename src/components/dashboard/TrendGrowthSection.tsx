import { Deal } from "@/hooks/useSheetData";
import { useMemo } from "react";

interface TrendGrowthProps {
  deals: Deal[];
  showBkash: boolean;
}

const GLOBAL_COLOR = '#002d62';
const LOCAL_COLOR = '#4A9BE8';

export function TrendGrowthSection({ deals, showBkash }: TrendGrowthProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  // Investment Source by Round — waffle charts (small multiples)
  const waffleData = useMemo(() => {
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
        const globalPct = total > 0 ? Math.round((data.global / total) * 100) : 0;
        // Each square = 5%, so 20 squares total
        const globalSquares = Math.round(globalPct / 5);
        const localSquares = 20 - globalSquares;
        return { round, globalPct, localPct: 100 - globalPct, globalSquares, localSquares };
      });
  }, [filtered]);

  return (
    <div className="dash-card">
      <h3 className="text-sm font-semibold mb-2 font-body" style={{ color: '#0c2a4b' }}>Investment Source by Round</h3>
      <p className="text-xs mb-4" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>
        Each square = 5% of that round's funding. 20 squares per round.
      </p>
      <div className="flex flex-wrap gap-5 justify-center">
        {waffleData.map((item) => (
          <div key={item.round} className="flex flex-col items-center">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 2 }}>
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 2,
                    background: i < item.globalSquares ? GLOBAL_COLOR : LOCAL_COLOR,
                  }}
                />
              ))}
            </div>
            <span style={{ fontSize: 10, fontFamily: 'Lato', color: '#333', marginTop: 4, fontWeight: 600 }}>{item.round}</span>
            <span style={{ fontSize: 9, fontFamily: 'Lato', color: '#6c6c6c' }}>
              {item.globalPct}% Global
            </span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-5 mt-4">
        <div className="flex items-center gap-1.5">
          <div style={{ width: 12, height: 12, borderRadius: 2, background: GLOBAL_COLOR }} />
          <span style={{ fontSize: 11, fontFamily: 'Lato', color: '#333' }}>Global</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div style={{ width: 12, height: 12, borderRadius: 2, background: LOCAL_COLOR }} />
          <span style={{ fontSize: 11, fontFamily: 'Lato', color: '#333' }}>Local</span>
        </div>
      </div>
    </div>
  );
}
