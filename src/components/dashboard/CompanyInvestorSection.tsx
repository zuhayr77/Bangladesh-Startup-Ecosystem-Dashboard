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
        {/* Top 15 — horizontal bar with hyperlinked names */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Top 15 Funded Companies</h3>
          <ResponsiveContainer width="100%" height={450}>
            <BarChart data={topCompanies} layout="vertical" barCategoryGap="18%">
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
                    {payload.value.length > 18 ? payload.value.slice(0, 16) + '…' : payload.value}
                  </text>
                )}
                tickLine={false}
                axisLine={false}
                width={130}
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

        {/* Most Active Investors — vertical bar, no hyperlinks */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Most Active Lead Investors</h3>
          <ResponsiveContainer width="100%" height={450}>
            <BarChart data={topInvestors} barCategoryGap="20%">
              <XAxis
                dataKey="investor"
                tick={{ fontSize: 9, fontFamily: 'Lato', fill: '#6c6c6c' }}
                tickLine={false}
                interval={0}
                angle={-35}
                textAnchor="end"
                height={80}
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
