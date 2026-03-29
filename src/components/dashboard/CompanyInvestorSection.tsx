import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

interface CompanyInvestorProps {
  deals: Deal[];
  showBkash: boolean;
}

export function CompanyInvestorSection({ deals, showBkash }: CompanyInvestorProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const topCompanies = useMemo(() => {
    const companies: Record<string, number> = {};
    filtered.forEach((d) => { if (d.company) companies[d.company] = (companies[d.company] || 0) + d.amountUSD; });
    return Object.entries(companies).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([company, amount]) => ({ company, amount }));
  }, [filtered]);

  const topInvestors = useMemo(() => {
    const investors: Record<string, number> = {};
    filtered.forEach((d) => { if (d.leadInvestor) investors[d.leadInvestor] = (investors[d.leadInvestor] || 0) + 1; });
    return Object.entries(investors).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([investor, count]) => ({ investor, count }));
  }, [filtered]);

  const fmtAxis = (v: number) => {
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(0)}M`;
    if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
    return v.toString();
  };

  return (
    <div>
      <h2 className="dash-section-title mb-4">Company & Investor Intelligence</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Top 15 Companies by Total Funding</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={topCompanies} layout="vertical" barCategoryGap="20%">
              <XAxis type="number" tickFormatter={fmtAxis} tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="company" type="category" tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} width={100} />
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Bar dataKey="amount" fill="#021b3b" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Top 12 Lead Investors by Deal Count</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={topInvestors} layout="vertical" barCategoryGap="20%">
              <XAxis type="number" tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="investor" type="category" tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false} width={120} />
              <Tooltip contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Bar dataKey="count" fill="#1B4A8C" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
