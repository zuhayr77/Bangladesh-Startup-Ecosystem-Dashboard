import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
  AreaChart, Area,
} from "recharts";

interface InvestmentSourceProps {
  deals: Deal[];
  showBkash: boolean;
}

const SOURCE_COLORS = { Global: '#002D62', Local: '#4A9BE8' };
// Brighter light blue and darker dark for Global vs Local over time
const AREA_GLOBAL = '#001a34';
const AREA_LOCAL = '#7EC8F5';

export function InvestmentSourceSection({ deals, showBkash }: InvestmentSourceProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const sourcePie = useMemo(() => {
    const global = filtered.filter(d => d.investmentSource === 'Global').reduce((s, d) => s + d.amountUSD, 0);
    const local = filtered.filter(d => d.investmentSource === 'Local').reduce((s, d) => s + d.amountUSD, 0);
    return [
      { name: 'Global', value: global },
      { name: 'Local', value: local },
    ];
  }, [filtered]);

  const totalSource = useMemo(() => sourcePie.reduce((s, d) => s + d.value, 0), [sourcePie]);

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

  return (
    <div>
      <h2 className="dash-section-title mb-4">Investment Source Analysis</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Donut for Global vs Local */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Global vs Local Funding</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="60%" height={250}>
              <PieChart>
                <Pie
                  data={sourcePie}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={95}
                  paddingAngle={2}
                  dataKey="value"
                  label={false}
                >
                  <Cell fill={SOURCE_COLORS.Global} />
                  <Cell fill={SOURCE_COLORS.Local} />
                </Pie>
                <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-3">
              {sourcePie.map((item) => (
                <div key={item.name}>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-3 h-3 rounded-sm" style={{ background: item.name === 'Global' ? SOURCE_COLORS.Global : SOURCE_COLORS.Local }} />
                    <span style={{ fontSize: 12, fontFamily: 'Lato', color: '#333', fontWeight: 600 }}>{item.name}</span>
                  </div>
                  <span style={{ fontSize: 14, fontFamily: 'Lato', color: '#0c2a4b', fontWeight: 700 }}>{formatUSD(item.value)}</span>
                  <span style={{ fontSize: 11, fontFamily: 'Lato', color: '#6c6c6c', marginLeft: 6 }}>
                    ({totalSource > 0 ? Math.round((item.value / totalSource) * 100) : 0}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Deal count by source — area chart with better contrast */}
        <div className="dash-card">
          <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Global vs Local Share Over Time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={dealCountBySource}>
              <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={{ stroke: '#e0e8f0' }} height={50} />
              <YAxis tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
              <Area type="monotone" dataKey="Global" stroke={AREA_GLOBAL} fill={AREA_GLOBAL} fillOpacity={0.8} stackId="1" />
              <Area type="monotone" dataKey="Local" stroke={AREA_LOCAL} fill={AREA_LOCAL} fillOpacity={0.6} stackId="1" />
            </AreaChart>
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
