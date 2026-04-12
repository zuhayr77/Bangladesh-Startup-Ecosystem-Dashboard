import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend } from "recharts";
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

  // VC vs Other investor comparison
  const vcVsOther = useMemo(() => {
    const vcData: Record<string, number> = {};
    const otherData: Record<string, number> = {};
    filtered.forEach((d) => {
      if (!d.leadInvestor) return;
      const name = displayInvestorName(d.leadInvestor);
      if (d.investorType === 'VC') {
        vcData[name] = (vcData[name] || 0) + 1;
      } else {
        otherData[name] = (otherData[name] || 0) + 1;
      }
    });
    const topVC = Object.entries(vcData).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const topOther = Object.entries(otherData).sort((a, b) => b[1] - a[1]).slice(0, 8);
    
    const allNames = [...new Set([...topVC.map(([n]) => n), ...topOther.map(([n]) => n)])];
    return allNames.map(name => ({
      investor: name.length > 16 ? name.slice(0, 14) + '…' : name,
      VC: vcData[name] || 0,
      Other: otherData[name] || 0,
    })).sort((a, b) => (b.VC + b.Other) - (a.VC + a.Other)).slice(0, 12);
  }, [filtered]);

  return (
    <div id="company-investor-section">
      <h2 className="dash-section-title mb-4">Company & Investor Overview</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top 15 — horizontal bar with hyperlinked names */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Top 15 Funded Companies</h3>
          <ResponsiveContainer width="100%" height={520}>
            <BarChart data={topCompanies} layout="vertical" barCategoryGap="14%" margin={{ left: -30, right: 10, top: 5, bottom: 5 }}>
              <XAxis type="number" tickFormatter={(v) => formatUSD(v)} tick={{ fontSize: 10, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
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
              <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Bar dataKey="amount" radius={[0, 3, 3, 0]}>
                {topCompanies.map((_, i) => (
                  <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* VC vs Other Investors comparison */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Most Active Investors: VC vs Other</h3>
          <ResponsiveContainer width="100%" height={450}>
            <BarChart data={vcVsOther} barCategoryGap="20%" margin={{ left: 5, right: 5, top: 5, bottom: 80 }}>
              <XAxis
                dataKey="investor"
                tick={({ x, y, payload }: any) => {
                  const name = payload.value || '';
                  return (
                    <text x={x} y={y + 8} textAnchor="end" fill="#333" fontSize={9} fontFamily="Lato"
                      transform={`rotate(-45, ${x}, ${y + 8})`}>
                      {name}
                    </text>
                  );
                }}
                tickLine={false} axisLine={false} height={80} interval={0}
              />
              <YAxis tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
              <Bar dataKey="VC" fill="#002D62" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Other" fill="#7EC8F5" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
