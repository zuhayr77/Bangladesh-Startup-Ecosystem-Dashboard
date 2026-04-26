import { AFAnalysisData, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useIsMobile } from "@/hooks/use-mobile";

interface VCStagesPieProps {
  data: AFAnalysisData;
}

const ROUND_COLORS: Record<string, string> = {
  'Series B+': '#073763',
  'Series A': '#0c4a87',
  'Pre-Series A': '#1a6bb5',
  'Seed': '#3a8fd4',
  'Pre-Seed': '#bbf2ff',
  'Grant': '#d1e9ff',
};

const ROUND_ORDER = ['Series B+', 'Series A', 'Pre-Series A', 'Seed', 'Pre-Seed', 'Grant'];

export function VCStagesPie({ data }: VCStagesPieProps) {
  const isMobile = useIsMobile();
  const vcByRound = useMemo(() => {
    return data.rounds
      .filter(r => r.vcInvestments > 0)
      .sort((a, b) => {
        const aIdx = ROUND_ORDER.indexOf(a.round);
        const bIdx = ROUND_ORDER.indexOf(b.round);
        return (aIdx === -1 ? 99 : aIdx) - (bIdx === -1 ? 99 : bIdx);
      })
      .map(r => ({ name: r.round, value: r.vcInvestments }));
  }, [data.rounds]);

  const totalVC = useMemo(() => vcByRound.reduce((s, d) => s + d.value, 0), [vcByRound]);

  return (
    <div className="dash-card">
      <h3 className="text-base font-semibold mb-3 font-body" style={{ color: '#073763' }}>Venture Capital Investments Across Various Stages</h3>
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:gap-2">
        <div className="w-full sm:w-[68%]" style={{ height: isMobile ? 250 : 360, padding: isMobile ? '4px 0' : '10px 0' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
              <Pie
                data={vcByRound}
                cx="50%"
                cy="50%"
                  innerRadius={isMobile ? 45 : 62}
                  outerRadius={isMobile ? 92 : 125}
                paddingAngle={1}
                dataKey="value"
                label={false}
                labelLine={false}
              >
                {vcByRound.map((item) => (
                  <Cell key={item.name} fill={ROUND_COLORS[item.name] || '#1B4A8C'} />
                ))}
              </Pie>
              <text x="50%" y="48%" textAnchor="middle" dominantBaseline="central"
                style={{ fontSize: isMobile ? 13 : 18, fontFamily: 'Inter', fontWeight: 700, fill: '#073763' }}>
                VC Focus
              </text>
              <text x="50%" y="56%" textAnchor="middle" dominantBaseline="central"
                style={{ fontSize: isMobile ? 10 : 13, fontFamily: 'Inter', fill: '#6c6c6c' }}>
                {formatUSD(totalVC)}
              </text>
              <Tooltip
                content={({ active, payload }: any) => {
                  if (!active || !payload?.length) return null;
                  const p = payload[0];
                  return (
                    <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Inter', fontSize: 13 }}>
                      <p style={{ fontWeight: 700, color: '#073763', margin: '0 0 4px 0' }}>{p.name}</p>
                      <p style={{ color: '#073763', margin: 0 }}>{formatUSD(p.value as number)}</p>
                    </div>
                  );
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid w-full grid-cols-2 gap-x-3 gap-y-2 sm:flex sm:w-[32%] sm:min-w-[130px] sm:flex-col sm:gap-2">
          {vcByRound.map((item) => {
            const pct = totalVC > 0 ? Math.round((item.value / totalVC) * 100) : 0;
            const lightColors = ['#bbf2ff', '#d1e9ff'];
            const isLight = lightColors.includes(ROUND_COLORS[item.name] || '');
            return (
              <div key={item.name} className="flex items-center gap-2 min-w-0">
                <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-sm flex-shrink-0" style={{ background: ROUND_COLORS[item.name] || '#1B4A8C', border: isLight ? '1px solid #073763' : 'none' }} />
                <span className="min-w-0" style={{ fontSize: isMobile ? 10 : 12, fontFamily: 'Inter', color: '#333', lineHeight: 1.3, overflowWrap: 'anywhere' }}>
                  {item.name} <span style={{ color: '#6c6c6c' }}>({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Backwards-compatible alias
export function AFAnalysisCharts({ data }: VCStagesPieProps) {
  return <VCStagesPie data={data} />;
}
