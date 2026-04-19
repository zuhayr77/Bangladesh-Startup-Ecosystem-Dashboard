import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

interface InvestmentSourceProps {
  deals: Deal[];
  showBkash: boolean;
}

const GLOBAL_COLOR = '#073763';
const LOCAL_COLOR = '#bbf2ff';

function RoundedTerminalBar(props: any) {
  const { fill, x = 0, y = 0, width = 0, height = 0, payload } = props;

  if (!width || !height) return null;

  const shouldRoundRightEdge = payload?.Local === 0;
  if (!shouldRoundRightEdge) {
    return <rect x={x} y={y} width={width} height={height} fill={fill} />;
  }

  const radius = Math.min(5, height / 2, width / 2);
  const right = x + width;
  const bottom = y + height;
  const path = [
    `M${x},${y}`,
    `H${right - radius}`,
    `Q${right},${y} ${right},${y + radius}`,
    `V${bottom - radius}`,
    `Q${right},${bottom} ${right - radius},${bottom}`,
    `H${x}`,
    'Z',
  ].join(' ');

  return <path d={path} fill={fill} />;
}

function LocalBar(props: any) {
  const { fill, x = 0, y = 0, width = 0, height = 0 } = props;
  if (!width || !height) return null;
  const radius = Math.min(3, height / 2, width / 2);
  const right = x + width;
  const bottom = y + height;
  const path = [
    `M${x},${y}`,
    `H${right - radius}`,
    `Q${right},${y} ${right},${y + radius}`,
    `V${bottom - radius}`,
    `Q${right},${bottom} ${right - radius},${bottom}`,
    `H${x}`,
    'Z',
  ].join(' ');
  return <path d={path} fill={fill} />;
}

export function InvestmentSourceSection({ deals, showBkash }: InvestmentSourceProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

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
      .map(([type, data]) => ({ type, ...data }));
  }, [filtered]);

  const maxCount = useMemo(() => Math.max(...investorTypeBreakdown.map((d) => d.count)), [investorTypeBreakdown]);

  // Generate gradient colors for count bars (dark to light blue)
  const getCountBarGradient = (index: number, total: number) => {
    const colors = [
      '#073763', '#0c4a87', '#1a6bb5', '#2E6EB5', '#4A9BE8',
      '#7EC8F5', '#90CAF9', '#aee8fb', '#bbf2ff', '#d1e9ff',
    ];
    const idx = Math.min(index, colors.length - 1);
    return colors[idx];
  };

  return (
    <div>
      <h2 className="dash-section-title mb-4">Investment Source Analysis</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#073763' }}>Investment Origin by Round</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={splitByRound} layout="vertical" barCategoryGap="18%">
              <XAxis type="number" tickFormatter={(v) => `${v}%`} domain={[0, 100]} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="round" type="category" tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#333' }} tickLine={false} axisLine={false} width={90} />
              <Legend
                wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }}
                content={(props: any) => (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 4, fontSize: 10, fontFamily: 'Lato' }}>
                    {props.payload?.map((entry: any) => {
                      const isLocal = entry.value === 'Local';
                      return (
                        <div key={entry.value} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{
                            display: 'inline-block', width: 12, height: 12,
                            background: entry.color,
                            border: isLocal ? '1px solid #073763' : 'none',
                            borderRadius: 2,
                          }} />
                          <span style={{ color: '#333' }}>{entry.value}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              />
              <Bar dataKey="Global" stackId="a" fill={GLOBAL_COLOR} shape={<RoundedTerminalBar />} />
              <Bar dataKey="Local" stackId="a" fill={LOCAL_COLOR} shape={<LocalBar />} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#073763' }}>Investor Type Breakdown</h3>
          <table className="w-full text-sm font-body" style={{ tableLayout: 'fixed' }}>
            <colgroup>
              <col style={{ width: '40%' }} />
              <col style={{ width: '25%' }} />
              <col style={{ width: '35%' }} />
            </colgroup>
            <thead>
              <tr style={{ borderBottom: '1px solid #e0e8f0' }}>
                <th className="text-left py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Type</th>
                <th className="text-right py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Volume</th>
                <th className="text-right py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Count</th>
              </tr>
            </thead>
            <tbody>
              {investorTypeBreakdown.map((row, i) => (
                <tr key={row.type} className="transition-colors cursor-default" style={{ borderBottom: '1px solid #e0e8f0', background: i % 2 === 0 ? '#f0f6fb' : '#fff' }}>
                  <td className="py-1.5 font-medium" style={{ color: '#073763', fontSize: 12 }}>{row.type}</td>
                  <td className="py-1.5 text-right font-medium" style={{ color: '#073763', fontSize: 12 }}>{formatUSD(row.volume)}</td>
                  <td className="py-1.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span style={{ color: '#073763', fontSize: 12, fontWeight: 500 }}>{row.count}</span>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: '#e6f8ff', width: 128 }}>
                        <div className="h-full rounded-full count-bar-mini" style={{ width: `${(row.count / maxCount) * 100}%`, background: getCountBarGradient(i, investorTypeBreakdown.length) }} />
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
