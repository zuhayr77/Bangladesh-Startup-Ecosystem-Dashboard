import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

interface InvestorTypeBreakdownProps {
  deals: Deal[];
  showBkash: boolean;
}

export function InvestorTypeBreakdown({ deals, showBkash }: InvestorTypeBreakdownProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);
  const isMobile = useIsMobile();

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

  const maxCount = useMemo(() => Math.max(...investorTypeBreakdown.map((d) => d.count), 1), [investorTypeBreakdown]);

  const getCountBarGradient = (index: number) => {
    const colors = [
      '#073763', '#0c4a87', '#1a6bb5', '#2E6EB5', '#4A9BE8',
      '#7EC8F5', '#90CAF9', '#aee8fb', '#bbf2ff', '#d1e9ff',
    ];
    return colors[Math.min(index, colors.length - 1)];
  };

  return (
    <div className="dash-card">
      <h3 className="text-base font-semibold mb-3 font-body" style={{ color: '#073763' }}>Investor Type Breakdown</h3>
      <table className="w-full text-sm font-body" style={{ tableLayout: 'fixed' }}>
        <colgroup>
          <col style={{ width: isMobile ? '45%' : '33.33%' }} />
          <col style={{ width: isMobile ? '22%' : '33.33%' }} />
          <col style={{ width: isMobile ? '33%' : '33.33%' }} />
        </colgroup>
        <thead>
          <tr style={{ borderBottom: '1px solid #e0e8f0' }}>
            <th className="text-left py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Type</th>
            <th className="text-center py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c', paddingRight: 4 }}>Volume</th>
            <th className="text-left py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Count</th>
          </tr>
        </thead>
        <tbody>
          {investorTypeBreakdown.map((row, i) => {
            const barColor = getCountBarGradient(i);
            const lightFills = ['#bbf2ff', '#aee8fb', '#b0d9f7', '#c8e6ff', '#d1e9ff', '#bfefff', '#7EC8F5', '#90CAF9', '#4A9BE8', '#2E6EB5', '#1B4A8C', '#1a6bb5', '#0c4a87'].map(c => c.toLowerCase());
            const outlineColor = lightFills.includes(barColor.toLowerCase()) ? '#073763' : '#bbf2ff';
            return (
              <tr key={row.type} className="transition-colors cursor-default" style={{ borderBottom: '1px solid #e0e8f0', background: i % 2 === 0 ? '#f0f6fb' : '#fff' }}>
                <td className="py-1.5 font-medium" style={{ color: '#073763', fontSize: isMobile ? 10 : 12, overflowWrap: 'anywhere' }}>{row.type}</td>
                <td className="py-1.5 font-medium text-center" style={{ color: '#073763', fontSize: isMobile ? 10 : 12, paddingRight: 4 }}>{formatUSD(row.volume)}</td>
                <td className="py-1.5">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <span style={{ color: '#073763', fontSize: isMobile ? 10 : 12, fontWeight: 500, minWidth: isMobile ? 18 : 24 }}>{row.count}</span>
                    <div className="h-2 rounded-full flex-1" style={{ background: '#e6f8ff' }}>
                      <div
                        className="h-full rounded-full count-bar-mini"
                        style={{
                          width: `${(row.count / maxCount) * 100}%`,
                          background: barColor,
                          border: `1.5px solid transparent`,
                          boxSizing: 'border-box',
                          transition: 'border-color 0.15s ease',
                        } as React.CSSProperties}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = outlineColor; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'transparent'; }}
                      />
                    </div>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// Backwards-compatible export — section wrapper no longer needed but kept for any imports.
export function InvestmentSourceSection(props: InvestorTypeBreakdownProps) {
  return <InvestorTypeBreakdown {...props} />;
}
