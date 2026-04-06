import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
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

function displayInvestorName(name: string): string {
  const lower = name.toLowerCase().trim();
  if (lower === 'mohammad maaz mamoon' || lower === 'mohammad samrat') return 'Angel Investor';
  return name;
}

export function CompanyInvestorSection({ deals, showBkash }: CompanyInvestorProps) {
  const navigate = useNavigate();
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const topCompanies = useMemo(() => {
    const companies: Record<string, number> = {};
    filtered.forEach((d) => { if (d.company) companies[d.company] = (companies[d.company] || 0) + d.amountUSD; });
    return Object.entries(companies).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([company, amount]) => ({ company, amount }));
  }, [filtered]);

  const topInvestors = useMemo(() => {
    const investors: Record<string, { count: number; companies: Set<string> }> = {};
    filtered.forEach((d) => {
      if (!d.leadInvestor) return;
      const name = displayInvestorName(d.leadInvestor);
      if (!investors[name]) investors[name] = { count: 0, companies: new Set() };
      investors[name].count++;
      investors[name].companies.add(d.company);
    });
    return Object.entries(investors).sort((a, b) => b[1].count - a[1].count).slice(0, 12).map(([investor, data]) => ({ investor, count: data.count }));
  }, [filtered]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Company & Investor Overview</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top 15 — horizontal bar with hyperlinked names, Y axis near left edge */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Top 15 Funded Companies</h3>
          <ResponsiveContainer width="100%" height={450}>
            <BarChart data={topCompanies} layout="vertical" barCategoryGap="18%" margin={{ left: 0, right: 10, top: 5, bottom: 5 }}>
              <XAxis type="number" tickFormatter={(v) => formatUSD(v)} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis
                dataKey="company"
                type="category"
                tick={({ x, y, payload }: any) => (
                  <text
                    x={x}
                    y={y}
                    dy={4}
                    textAnchor="end"
                    fill="#1B4A8C"
                    fontSize={11}
                    fontFamily="Lato"
                    style={{ cursor: 'pointer', textDecoration: 'underline' }}
                    onClick={() => navigate(`/company/${encodeURIComponent(payload.value)}`)}
                  >
                    {payload.value.length > 22 ? payload.value.slice(0, 20) + '…' : payload.value}
                  </text>
                )}
                tickLine={false}
                axisLine={false}
                width={140}
                mirror={false}
              />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Bar dataKey="amount" radius={[0, 3, 3, 0]}>
                {topCompanies.map((_, i) => (
                  <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Most Active Investors — vertical bar with wrapped names */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Most Active Lead Investors</h3>
          <ResponsiveContainer width="100%" height={450}>
            <BarChart data={topInvestors} barCategoryGap="20%" margin={{ left: 5, right: 5, top: 5, bottom: 60 }}>
              <XAxis
                dataKey="investor"
                tick={({ x, y, payload }: any) => {
                  const name = payload.value || '';
                  // Split into up to 3 lines at word boundaries
                  const words = name.split(' ');
                  const lines: string[] = [];
                  let current = '';
                  words.forEach((w: string) => {
                    if (current && (current + ' ' + w).length > 10) {
                      lines.push(current);
                      current = w;
                    } else {
                      current = current ? current + ' ' + w : w;
                    }
                  });
                  if (current) lines.push(current);
                  return (
                    <g transform={`translate(${x},${y})`}>
                      {lines.slice(0, 3).map((line, i) => (
                        <text
                          key={i}
                          x={0}
                          y={10 + i * 13}
                          textAnchor="middle"
                          fill="#6c6c6c"
                          fontSize={10}
                          fontFamily="Lato"
                        >
                          {line.length > 12 ? line.slice(0, 11) + '…' : line}
                        </text>
                      ))}
                    </g>
                  );
                }}
                tickLine={false}
                interval={0}
                height={65}
              />
              <YAxis tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                {topInvestors.map((_, i) => (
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
