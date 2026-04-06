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
      if (!investors[d.leadInvestor]) investors[d.leadInvestor] = { count: 0, companies: new Set() };
      investors[d.leadInvestor].count++;
      investors[d.leadInvestor].companies.add(d.company);
    });
    return Object.entries(investors).sort((a, b) => b[1].count - a[1].count).slice(0, 12).map(([investor, data]) => ({ investor, count: data.count }));
  }, [filtered]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Company & Investor Overview</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top 15 as a ranked list with clickable links */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Top 15 Funded Companies</h3>
          <div className="space-y-1">
            {topCompanies.map((c, i) => (
              <div
                key={c.company}
                className="flex items-center justify-between py-2 px-3 rounded cursor-pointer transition-colors"
                style={{ background: i % 2 === 0 ? '#f0f6fb' : '#fff', borderBottom: '1px solid #e0e8f0' }}
                onClick={() => navigate(`/company/${encodeURIComponent(c.company)}`)}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#e6f8ff'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = i % 2 === 0 ? '#f0f6fb' : '#fff'; }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold" style={{ color: '#6c6c6c', minWidth: 20 }}>{i + 1}</span>
                  <span className="text-sm font-medium" style={{ color: '#1B4A8C', textDecoration: 'underline', fontFamily: 'Lato' }}>{c.company}</span>
                </div>
                <span className="text-sm font-semibold" style={{ color: '#0c2a4b', fontFamily: 'Lato' }}>{formatUSD(c.amount)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Most Active Investors — horizontal bar with clickable labels */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Most Active Lead Investors</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={topInvestors} layout="vertical" barCategoryGap="20%">
              <XAxis type="number" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="investor" type="category" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#1B4A8C', textDecoration: 'underline', cursor: 'pointer' }} tickLine={false} axisLine={false} width={120} />
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Bar dataKey="count" radius={[0, 3, 3, 0]}>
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
