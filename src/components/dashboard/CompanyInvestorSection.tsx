import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useNavigate } from "react-router-dom";

interface CompanyInvestorProps {
  deals: Deal[];
  showBkash: boolean;
}

const BLUE_SHADES = [
  '#002D62', '#0c2a4b', '#1B4A8C', '#2E6EB5', '#4A9BE8',
  '#7EC8F5', '#aee8fb', '#b0d9f7', '#c8e6ff', '#d1e9ff',
  '#bfefff', '#374151', '#9CA3AF', '#f4a261', '#ffb980',
];

const GLOBAL_COLOR = '#002d62';
const LOCAL_COLOR = '#4A9BE8';

export function CompanyInvestorSection({ deals, showBkash }: CompanyInvestorProps) {
  const navigate = useNavigate();
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);
  const [hoveredSquare, setHoveredSquare] = useState<number | null>(null);

  // Startups that raised multiple rounds
  const multiRoundStartups = useMemo(() => {
    const companyRounds: Record<string, Set<string>> = {};
    const companyFunding: Record<string, number> = {};
    filtered.forEach((d) => {
      if (!d.company || !d.round) return;
      if (!companyRounds[d.company]) companyRounds[d.company] = new Set();
      companyRounds[d.company].add(d.round);
      companyFunding[d.company] = (companyFunding[d.company] || 0) + d.amountUSD;
    });
    return Object.entries(companyRounds)
      .filter(([_, rounds]) => rounds.size >= 2)
      .sort((a, b) => b[1].size - a[1].size || (companyFunding[b[0]] || 0) - (companyFunding[a[0]] || 0))
      .slice(0, 15)
      .map(([company, rounds]) => ({
        company,
        amount: companyFunding[company],
        rounds: rounds.size,
      }));
  }, [filtered]);

  // Waffle chart: Where Does Capital Come From?
  const capitalSource = useMemo(() => {
    let globalCount = 0;
    let localCount = 0;
    filtered.forEach((d) => {
      if (d.investmentSource === 'Global') globalCount++;
      else if (d.investmentSource === 'Local') localCount++;
    });
    const total = globalCount + localCount;
    const globalPct = total > 0 ? Math.round((globalCount / total) * 100) : 0;
    const localPct = 100 - globalPct;
    return { globalCount, localCount, total, globalPct, localPct };
  }, [filtered]);

  const waffleSquares = useMemo(() => {
    const squares: ('global' | 'local')[] = [];
    for (let i = 0; i < capitalSource.globalPct; i++) squares.push('global');
    for (let i = 0; i < capitalSource.localPct; i++) squares.push('local');
    return squares;
  }, [capitalSource]);

  return (
    <div id="company-investor-section">
      <h2 className="dash-section-title mb-4">Company & Investor Overview</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Multi-round startups */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Startups with Multiple Funding Rounds</h3>
          <ResponsiveContainer width="100%" height={520}>
            <BarChart data={multiRoundStartups} layout="vertical" barCategoryGap="14%" margin={{ left: -30, right: 10, top: 5, bottom: 5 }}>
              <XAxis type="number" domain={[0, 'auto']} allowDecimals={false} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} label={{ value: 'Number of Rounds', position: 'insideBottom', offset: -2, fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} />
              <YAxis
                dataKey="company"
                type="category"
                tick={({ x, y, payload }: any) => {
                  const name = payload.value || '';
                  if (name.length > 10) {
                    const mid = name.lastIndexOf(' ', 12);
                    const splitAt = mid > 4 ? mid : 10;
                    const line1 = name.slice(0, splitAt);
                    const line2 = name.slice(splitAt).trim();
                    return (
                      <text x={x} y={y} textAnchor="end" fill="#1B4A8C" fontSize={11} fontFamily="Lato"
                        style={{ cursor: 'pointer', textDecoration: 'underline' }}
                        onClick={() => navigate(`/company/${encodeURIComponent(payload.value)}`)}>
                        <tspan x={x} dy={-3}>{line1}</tspan>
                        <tspan x={x} dy={12}>{line2.length > 20 ? line2.slice(0, 18) + '…' : line2}</tspan>
                      </text>
                    );
                  }
                  return (
                    <text x={x} y={y} dy={4} textAnchor="end" fill="#1B4A8C" fontSize={11} fontFamily="Lato"
                      style={{ cursor: 'pointer', textDecoration: 'underline' }}
                      onClick={() => navigate(`/company/${encodeURIComponent(payload.value)}`)}>
                      {name}
                    </text>
                  );
                }}
                tickLine={false} axisLine={false} width={120} mirror={false}
              />
              <Tooltip
                formatter={(v: number, name: string) => name === 'rounds' ? `${v} rounds` : `${v} rounds`}
                contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }}
              />
              <Bar dataKey="rounds" name="Funding Rounds" radius={[0, 3, 3, 0]}>
                {multiRoundStartups.map((_, i) => (
                  <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Waffle chart: Where Does Capital Come From? */}
        <div className="dash-card flex flex-col">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Where Does Capital Come From?</h3>
          <p className="text-xs mb-4" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>
            Each square = 1% of total deals ({capitalSource.total} total)
          </p>
          <div className="flex-1 flex items-center justify-center">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 3, width: 'fit-content' }}>
              {waffleSquares.map((type, i) => {
                const isGlobal = type === 'global';
                const isHovered = hoveredSquare === i;
                const pctLabel = isGlobal
                  ? `Global: square ${i + 1} of ${capitalSource.globalPct}`
                  : `Local: square ${i + 1 - capitalSource.globalPct} of ${capitalSource.localPct}`;
                return (
                  <div
                    key={i}
                    onMouseEnter={() => setHoveredSquare(i)}
                    onMouseLeave={() => setHoveredSquare(null)}
                    title={`${isGlobal ? 'Global' : 'Local'} — ${isGlobal ? capitalSource.globalPct : capitalSource.localPct}% of deals`}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 3,
                      background: isGlobal ? GLOBAL_COLOR : LOCAL_COLOR,
                      transform: isHovered ? 'scale(1.25)' : 'scale(1)',
                      outline: isHovered ? '2px solid #fff' : 'none',
                      boxShadow: isHovered ? '0 0 8px rgba(0,0,0,0.3)' : 'none',
                      transition: 'transform 0.15s ease, outline 0.15s ease, box-shadow 0.15s ease',
                      cursor: 'pointer',
                      zIndex: isHovered ? 10 : 1,
                      position: 'relative',
                    }}
                  />
                );
              })}
            </div>
          </div>
          {hoveredSquare !== null && (
            <div className="text-center mt-2" style={{ fontSize: 12, fontFamily: 'Lato', color: '#0c2a4b', fontWeight: 600 }}>
              {waffleSquares[hoveredSquare] === 'global'
                ? `Global — ${capitalSource.globalPct}% (${capitalSource.globalCount} deals)`
                : `Local — ${capitalSource.localPct}% (${capitalSource.localCount} deals)`}
            </div>
          )}
          <div className="flex items-center justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div style={{ width: 14, height: 14, borderRadius: 3, background: GLOBAL_COLOR }} />
              <span style={{ fontSize: 12, fontFamily: 'Lato', color: '#333' }}>
                Global: {capitalSource.globalPct}% ({capitalSource.globalCount} deals)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div style={{ width: 14, height: 14, borderRadius: 3, background: LOCAL_COLOR }} />
              <span style={{ fontSize: 12, fontFamily: 'Lato', color: '#333' }}>
                Local: {capitalSource.localPct}% ({capitalSource.localCount} deals)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
