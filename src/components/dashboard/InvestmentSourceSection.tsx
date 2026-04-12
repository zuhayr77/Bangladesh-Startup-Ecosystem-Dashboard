import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

interface InvestmentSourceProps {
  deals: Deal[];
  showBkash: boolean;
}

const SOURCE_COLORS = { Global: '#002D62', Local: '#4A9BE8' };

export function InvestmentSourceSection({ deals, showBkash }: InvestmentSourceProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  // Global vs Local investments over time (stacked bar)
  const investmentsByYear = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      return {
        year,
        Global: Math.round(yd.filter((d) => d.investmentSource === "Global").reduce((s, d) => s + d.amountUSD, 0) / 1_000_000),
        Local: Math.round(yd.filter((d) => d.investmentSource === "Local").reduce((s, d) => s + d.amountUSD, 0) / 1_000_000),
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

  return (
    <div>
      <h2 className="dash-section-title mb-4">Investment Source Analysis</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Global vs Local Investments — stacked bar over time */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Global vs Local Investments</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={investmentsByYear} barCategoryGap="20%">
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={{ stroke: '#e0e8f0' }} />
              <YAxis tickFormatter={(v) => `$${v} Mn`} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => `$${v} Mn`} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Lato' }} />
              <Bar dataKey="Global" stackId="a" fill={SOURCE_COLORS.Global} />
              <Bar dataKey="Local" stackId="a" fill={SOURCE_COLORS.Local} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Investor type table */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Investor Type Breakdown</h3>
          <table className="w-full text-sm font-body">
            <thead>
              <tr style={{ borderBottom: '1px solid #e0e8f0' }}>
                <th className="text-left py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Type</th>
                <th className="text-right py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Volume</th>
                <th className="text-right py-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: '#6c6c6c' }}>Count</th>
              </tr>
            </thead>
            <tbody>
              {investorTypeBreakdown.map((row, i) => (
                <tr key={row.type} className="dash-hoverable transition-colors cursor-default" style={{ borderBottom: '1px solid #e0e8f0', background: i % 2 === 0 ? '#f0f6fb' : '#fff' }}>
                  <td className="py-1.5" style={{ color: '#333', fontSize: 12 }}>{row.type}</td>
                  <td className="py-1.5 text-right font-medium" style={{ color: '#0c2a4b', fontSize: 12 }}>{formatUSD(row.volume)}</td>
                  <td className="py-1.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span style={{ color: '#333', fontSize: 12 }}>{row.count}</span>
                      <div className="w-16 h-2 rounded-full overflow-hidden" style={{ background: '#e6f8ff' }}>
                        <div className="h-full rounded-full" style={{ width: `${(row.count / maxCount) * 100}%`, background: 'linear-gradient(90deg, #1B4A8C, #4A9BE8)' }} />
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
