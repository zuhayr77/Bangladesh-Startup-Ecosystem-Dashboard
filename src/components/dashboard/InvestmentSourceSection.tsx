import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, LineChart, Line,
} from "recharts";

interface InvestmentSourceProps {
  deals: Deal[];
  showBkash: boolean;
}

export function InvestmentSourceSection({ deals, showBkash }: InvestmentSourceProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const fundingBySource = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      return {
        year,
        Global: yd.filter((d) => d.investmentSource === "Global").reduce((s, d) => s + d.amountUSD, 0),
        Local: yd.filter((d) => d.investmentSource === "Local").reduce((s, d) => s + d.amountUSD, 0),
      };
    });
  }, [filtered]);

  const dealCountBySource = useMemo(() => {
    const years = [...new Set(filtered.map((d) => d.year))].filter(Boolean).sort();
    return years.map((year) => {
      const yd = filtered.filter((d) => d.year === year);
      return {
        year,
        Global: yd.filter((d) => d.investmentSource === "Global").length,
        Local: yd.filter((d) => d.investmentSource === "Local").length,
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

  const fmtAxis = (v: number) => {
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(0)}M`;
    if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
    return v.toString();
  };

  return (
    <div>
      <h2 className="dash-section-title mb-4">Investment Source Analysis</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Funding Volume By Investment Source */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold text-foreground mb-4 font-body">Funding Volume By Investment Source (USD M)</h3>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={fundingBySource} layout="vertical" barCategoryGap="30%">
              <XAxis type="number" tickFormatter={fmtAxis} tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} axisLine={false} />
              <YAxis dataKey="year" type="category" tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} axisLine={false} width={35} />
              <Tooltip formatter={(v: number) => `$${(v / 1_000_000).toFixed(1)}M`} contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8 }} />
              <Legend iconType="square" wrapperStyle={{ fontSize: 11, fontFamily: 'Inter' }} />
              <Bar dataKey="Global" fill="hsl(var(--dash-navy))" stackId="a" />
              <Bar dataKey="Local" fill="hsl(var(--dash-green))" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Deal Count By Investment Source */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold text-foreground mb-4 font-body">Deal Count By Investment Source</h3>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={dealCountBySource}>
              <XAxis dataKey="year" tick={{ fontSize: 10, fontFamily: 'Inter', angle: -45 }} tickLine={false} axisLine={{ stroke: 'hsl(var(--border))' }} height={50} textAnchor="end" />
              <YAxis tick={{ fontSize: 10, fontFamily: 'Inter' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8 }} />
              <Legend iconType="square" wrapperStyle={{ fontSize: 11, fontFamily: 'Inter' }} />
              <Line type="monotone" dataKey="Global" stroke="hsl(var(--dash-navy))" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Local" stroke="hsl(var(--dash-blue))" strokeWidth={2} dot={{ r: 3, fill: 'hsl(var(--dash-blue))' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Investor Type Breakdown */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold text-foreground mb-3 font-body">Investor Type Breakdown</h3>
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-1.5 dash-table-header">Investor Type</th>
                <th className="text-right py-1.5 dash-table-header">Deal Volume ▼</th>
                <th className="text-right py-1.5 dash-table-header">Count</th>
              </tr>
            </thead>
            <tbody>
              {investorTypeBreakdown.map((row) => (
                <tr key={row.type} className="dash-table-row">
                  <td className="py-1.5 text-foreground">{row.type}</td>
                  <td className="py-1.5 text-right font-medium text-foreground">{formatUSD(row.volume)}</td>
                  <td className="py-1.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="text-foreground">{row.count}</span>
                      <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(row.count / maxCount) * 100}%`,
                            backgroundColor: 'hsl(var(--dash-orange))',
                          }}
                        />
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
