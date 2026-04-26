import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";

interface CompanyInvestorProps {
  deals: Deal[];
  showBkash: boolean;
}

const BLUE_SHADES = [
  '#073763', '#0c2a4b', '#1B4A8C', '#2E6EB5', '#4A9BE8',
  '#7EC8F5', '#bbf2ff', '#b0d9f7', '#c8e6ff', '#d1e9ff',
  '#bfefff', '#374151', '#9CA3AF', '#f4a261', '#ffb980',
];

const GLOBAL_COLOR = '#073763';
const LOCAL_COLOR = '#bbf2ff';

export function CompanyInvestorSection({ deals, showBkash }: CompanyInvestorProps) {
  const navigate = useNavigate();
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);
  const isMobile = useIsMobile();

  const topFundedStartups = useMemo(() => {
    const companyFunding: Record<string, number> = {};
    filtered.forEach((d) => {
      if (!d.company) return;
      companyFunding[d.company] = (companyFunding[d.company] || 0) + d.amountUSD;
    });
    return Object.entries(companyFunding)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([company, amount]) => ({
        company,
        amount: Math.round(amount / 1_000_000),
      }));
  }, [filtered]);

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
      <div className="dashboard-grid grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="dash-card overflow-hidden">
          <h3 className="text-base font-semibold mb-4 font-body" style={{ color: '#073763' }}>Top 15 Startups: Funding Raised</h3>
          <ResponsiveContainer width={isMobile ? "100%" : "99%"} height={isMobile ? 400 : 520}>
            <BarChart data={topFundedStartups} layout="vertical" barCategoryGap={isMobile ? "9%" : "14%"} margin={{ left: isMobile ? -24 : -30, right: isMobile ? 18 : 10, top: 5, bottom: 5 }}>
              <XAxis type="number" scale="log" domain={[1, 500]} ticks={[1, 10, 100, 500]} allowDataOverflow tickFormatter={(v) => `$${v} Mn`} tick={{ fontSize: isMobile ? 8 : 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis
                dataKey="company"
                type="category"
                tick={({ x, y, payload }: any) => {
                  const name = payload.value || '';
                  if (name.length > 10) {
                    const mid = name.lastIndexOf(' ', isMobile ? 11 : 12);
                    const splitAt = mid > 4 ? mid : (isMobile ? 11 : 10);
                    const line1 = name.slice(0, splitAt);
                    const line2 = name.slice(splitAt).trim();
                    return (
                      <text x={x} y={y} textAnchor="end" fill="#1B4A8C" fontSize={isMobile ? 8 : 11} fontFamily="Inter"
                        style={{ cursor: 'pointer', textDecoration: 'underline' }}
                        onClick={() => navigate(`/company/${encodeURIComponent(payload.value)}`)}>
                        <tspan x={x} dy={-3}>{line1}</tspan>
                        <tspan x={x} dy={10}>{line2.length > (isMobile ? 16 : 20) ? line2.slice(0, isMobile ? 14 : 18) + '…' : line2}</tspan>
                      </text>
                    );
                  }
                  return (
                    <text x={x} y={y} dy={4} textAnchor="end" fill="#1B4A8C" fontSize={isMobile ? 8 : 11} fontFamily="Inter"
                      style={{ cursor: 'pointer', textDecoration: 'underline' }}
                      onClick={() => navigate(`/company/${encodeURIComponent(payload.value)}`)}>
                      {name}
                    </text>
                  );
                }}
                tickLine={false} axisLine={false} width={isMobile ? 88 : 120} mirror={false}
              />
              <Tooltip
                content={({ active, payload, label }: any) => {
                  if (!active || !payload?.length) return null;
                  return (
                    <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Inter', fontSize: 13 }}>
                      <p style={{ fontWeight: 700, color: '#073763', margin: '0 0 4px 0' }}>{label}</p>
                      <p style={{ color: '#073763', margin: 0 }}>Funding : ${payload[0].value} Mn</p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="amount" name="Funding Raised" radius={[0, 3, 3, 0]}>
                {topFundedStartups.map((_, i) => (
                  <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="mt-2 text-xs italic" style={{ color: '#6c6c6c', fontFamily: 'Inter' }}>Note: Funding axis uses a logarithmic scale</p>
        </div>

        <div className="dash-card flex flex-col overflow-hidden">
          <h3 className="text-base font-semibold mb-4 font-body" style={{ color: '#073763' }}>Where Does Capital Come From?</h3>
          <p className="text-xs mb-4" style={{ color: '#6c6c6c', fontFamily: 'Inter' }}>
            Each square = 1% of total deals ({capitalSource.total} total)
          </p>
          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: isMobile ? 2 : 3, width: 'fit-content', maxWidth: '100%' }}>
              {waffleSquares.map((type, i) => {
                const isGlobal = type === 'global';
                return (
                  <div
                    key={i}
                    className="waffle-square"
                    title={`${isGlobal ? 'Global' : 'Local'} — ${isGlobal ? capitalSource.globalPct : capitalSource.localPct}% of deals`}
                    style={{
                      width: isMobile ? 18 : 28,
                      height: isMobile ? 18 : 28,
                      borderRadius: 3,
                      background: isGlobal ? GLOBAL_COLOR : LOCAL_COLOR,
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                  />
                );
              })}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 mt-4">
            <div className="flex items-center gap-2">
              <div style={{ width: 14, height: 14, borderRadius: 3, background: GLOBAL_COLOR }} />
              <span style={{ fontSize: isMobile ? 10 : 12, fontFamily: 'Inter', color: '#333' }}>
                Global: {capitalSource.globalPct}% ({capitalSource.globalCount} deals)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div style={{ width: 14, height: 14, borderRadius: 3, background: LOCAL_COLOR }} />
              <span style={{ fontSize: isMobile ? 10 : 12, fontFamily: 'Inter', color: '#333' }}>
                Local: {capitalSource.localPct}% ({capitalSource.localCount} deals)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
