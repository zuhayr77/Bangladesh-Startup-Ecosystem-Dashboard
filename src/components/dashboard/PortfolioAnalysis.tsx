import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, Legend } from "recharts";
import { useIsMobile } from "@/hooks/use-mobile";

interface PortfolioAnalysisProps {
  deals: Deal[];
  showBkash: boolean;
}

const SECTOR_COLORS: Record<string, string> = {
  'Financial Services': '#073763',
  'Ecommerce & Retail': '#1B4A8C',
  'Logistics & Mobility': '#2E6EB5',
  'Healthcare': '#4A9BE8',
  'Software, Technology & Enterprise Solutions': '#bbf2ff',
  'Consumer Services': '#374151',
  'Education': '#0c2a4b',
  'Food & Agriculture': '#9CA3AF',
  'Energy & Climate': '#90CAF9',
  'Sports, Media & Entertainment': '#b0d9f7',
  'Garments & Textile': '#c8e6ff',
  'Travel & Tourism': '#d1e9ff',
  'Real Estate & Property': '#1B4A8C',
  'Water & Sanitation': '#2E6EB5',
  'Legal Technology': '#4A9BE8',
};

const BLUE_SHADES = [
  '#073763', '#0c2a4b', '#1B4A8C', '#2E6EB5', '#4A9BE8',
  '#bbf2ff', '#90CAF9', '#b0d9f7', '#c8e6ff', '#d1e9ff',
];

export function PortfolioAnalysis({ deals, showBkash }: PortfolioAnalysisProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);
  const isMobile = useIsMobile();

  const sectorFunding = useMemo(() => {
    const sectors: Record<string, number> = {};
    filtered.forEach((d) => { if (d.sector) sectors[d.sector] = (sectors[d.sector] || 0) + d.amountUSD; });
    return Object.entries(sectors)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, amount]) => ({
        name,
        amount: Math.round(amount / 1_000_000),
      }));
  }, [filtered]);

  const investorTypeDeals = useMemo(() => {
    const types: Record<string, { count: number; funding: number }> = {};
    filtered.forEach((d) => {
      if (!d.investorType) return;
      if (!types[d.investorType]) types[d.investorType] = { count: 0, funding: 0 };
      types[d.investorType].count++;
      types[d.investorType].funding += d.amountUSD;
    });
    return Object.entries(types)
      .sort((a, b) => b[1].count - a[1].count)
      .map(([name, data]) => ({
        name,
        count: data.count,
        funding: Math.round(data.funding / 1_000_000),
      }));
  }, [filtered]);

  const bubbleData = useMemo(() => {
    const sectors: Record<string, { count: number; funding: number; companies: Set<string> }> = {};
    filtered.forEach((d) => {
      if (!d.sector) return;
      if (!sectors[d.sector]) sectors[d.sector] = { count: 0, funding: 0, companies: new Set() };
      sectors[d.sector].count++;
      sectors[d.sector].funding += d.amountUSD;
      sectors[d.sector].companies.add(d.company);
    });
    const anchors: Array<[number, number]> = [[1, 0], [10, 1], [100, 2], [500, 3], [1000, 4]];
    const transform = (vMn: number): number => {
      const v = Math.max(vMn, 1);
      for (let i = 0; i < anchors.length - 1; i++) {
        const [v0, t0] = anchors[i];
        const [v1, t1] = anchors[i + 1];
        if (v <= v1) {
          const frac = (Math.log10(v) - Math.log10(v0)) / (Math.log10(v1) - Math.log10(v0));
          return t0 + frac * (t1 - t0);
        }
      }
      const [vL, tL] = anchors[anchors.length - 1];
      return tL + (Math.log10(v) - Math.log10(vL)) * 0.5;
    };
    return Object.entries(sectors)
      .map(([sector, data]) => {
        const fundingMn = Math.max(data.funding / 1_000_000, 0.1);
        return {
          name: sector,
          x: data.count,
          y: fundingMn,
          yT: transform(fundingMn),
          z: data.companies.size,
        };
      })
      .sort((a, b) => b.y - a.y);
  }, [filtered]);

  const legendItems = useMemo(() => {
    return bubbleData.map(b => ({
      name: b.name,
      color: SECTOR_COLORS[b.name] || '#1B4A8C',
    }));
  }, [bubbleData]);

  return (
    <div>
      <h2 className="dash-section-title mb-4">Portfolio Analysis</h2>
      
      <div className="dashboard-grid grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="dash-card overflow-hidden">
          <h3 className="text-base font-semibold mb-3 font-body" style={{ color: '#073763' }}>Top Sectors by Total Funding</h3>
          <ResponsiveContainer width={isMobile ? "100%" : "99%"} height={300}>
            <BarChart data={sectorFunding} layout="vertical" barCategoryGap={isMobile ? "12%" : "18%"} margin={{ left: isMobile ? -42 : 0, right: isMobile ? 18 : 8, top: 0, bottom: 0 }}>
              <XAxis
                type="number"
                scale="log"
                domain={[1, 1500]}
                ticks={[1, 10, 100, 1000]}
                allowDataOverflow
                tickFormatter={(v) => `$${v} Mn`}
                tick={{ fontSize: isMobile ? 8 : 11, fontFamily: 'Inter', fill: '#6c6c6c' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                dataKey="name"
                type="category"
                interval={0}
                tick={({ x, y, payload }: any) => {
                  const name = payload.value || '';
                  if (name.length > 22) {
                    let splitAt = -1;
                    const ampIdx = name.indexOf('&');
                    if (ampIdx > 4 && ampIdx < name.length - 4) splitAt = ampIdx + 1;
                    else {
                      const commaIdx = name.indexOf(',');
                      if (commaIdx > 4 && commaIdx < name.length - 4) splitAt = commaIdx + 1;
                    }
                    if (splitAt < 0) {
                      const mid = Math.floor(name.length / 2);
                      const sp = name.lastIndexOf(' ', mid + 4);
                      splitAt = sp > 4 ? sp : mid;
                    }
                    const line1 = name.slice(0, splitAt).trim();
                    const line2 = name.slice(splitAt).trim();
                    return (
                      <g>
                        <text x={x} y={y} textAnchor="end" fill="#333" fontSize={isMobile ? 7 : 10} fontFamily="Inter">
                          <tspan x={x} dy={-3}>{line1}</tspan>
                          <tspan x={x} dy={9}>{isMobile && line2.length > 20 ? line2.slice(0, 18) + '…' : line2}</tspan>
                        </text>
                      </g>
                    );
                  }
                  return (
                    <g>
                      <text x={x} y={y} dy={4} textAnchor="end" fill="#333" fontSize={isMobile ? 8 : 11} fontFamily="Inter">{isMobile && name.length > 18 ? name.slice(0, 16) + '…' : name}</text>
                    </g>
                  );
                }}
                tickLine={false} axisLine={false} width={isMobile ? 110 : 195}
              />
              <Tooltip
                content={({ active, payload, label }: any) => {
                  if (!active || !payload?.length) return null;
                  return (
                    <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Inter', fontSize: 13 }}>
                      <p style={{ fontWeight: 700, color: '#073763', margin: '0 0 4px 0' }}>{label}</p>
                      <p style={{ color: '#073763', margin: 0 }}>Amount : <span style={{ color: '#1B4A8C', fontWeight: 600 }}>${payload[0].value} Mn</span></p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="amount" radius={[0, 3, 3, 0]}>
                {sectorFunding.map((_, i) => (
                  <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="mt-2 text-xs italic" style={{ color: '#6c6c6c', fontFamily: 'Inter' }}>Note: Funding axis uses a logarithmic scale</p>
        </div>

        <div className="dash-card overflow-hidden">
          <h3 className="text-base font-semibold mb-3 font-body" style={{ color: '#073763' }}>Investor Type: Deal Count and Funding</h3>
          <ResponsiveContainer width={isMobile ? "100%" : "99%"} height={300}>
            <BarChart data={investorTypeDeals} layout="vertical" barCategoryGap={isMobile ? "12%" : "20%"} margin={{ left: isMobile ? -36 : 0, right: isMobile ? 18 : 4, top: 0, bottom: 0 }}>
              <XAxis
                type="number"
                scale="log"
                domain={[1, 1500]}
                ticks={[1, 10, 100, 1000]}
                allowDataOverflow
                tickFormatter={(v) => `$${v} Mn`}
                tick={{ fontSize: isMobile ? 8 : 11, fontFamily: 'Inter', fill: '#6c6c6c' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                dataKey="name"
                type="category"
                tick={({ x, y, payload }: any) => {
                  const name = payload.value || '';
                  if (name.length > 14) {
                    const sp = name.indexOf('/') >= 0 ? name.indexOf('/') + 1 : name.lastIndexOf(' ', 14);
                    const splitAt = sp > 4 ? sp : 14;
                    const line1 = name.slice(0, splitAt);
                    const line2 = name.slice(splitAt).trim();
                    return (
                      <text x={x} y={y} textAnchor="end" fill="#333" fontSize={isMobile ? 8 : 11} fontFamily="Inter">
                        <tspan x={x} dy={-3}>{line1}</tspan>
                        <tspan x={x} dy={10}>{line2}</tspan>
                      </text>
                    );
                  }
                  return <text x={x} y={y} dy={4} textAnchor="end" fill="#333" fontSize={isMobile ? 8 : 11} fontFamily="Inter">{name}</text>;
                }}
                tickLine={false}
                axisLine={false}
                width={isMobile ? 92 : 120}
              />
              <Tooltip
                content={({ active, payload, label }: any) => {
                  if (!active || !payload?.length) return null;
                  return (
                    <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Inter', fontSize: 13 }}>
                      <p style={{ fontWeight: 700, color: '#073763', margin: '0 0 4px 0' }}>{label}</p>
                      {payload.map((p: any) => {
                        const isLight = p.color === '#bbf2ff';
                        return (
                          <p key={p.dataKey} style={{ color: p.color, margin: 0, ...(isLight ? { WebkitTextStroke: '0.4px #073763' } : {}) }}>{p.name} : {p.value}</p>
                        );
                      })}
                    </div>
                  );
                }}
              />
              <Legend
                content={(props: any) => (
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 4, fontSize: 10, fontFamily: 'Inter' }}>
                    {props.payload?.map((entry: any) => {
                      const isLight = entry.value === 'Funding ($Mn)';
                      return (
                        <div key={entry.value} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ display: 'inline-block', width: 12, height: 12, background: entry.color, border: isLight ? '1px solid #073763' : 'none', borderRadius: 2 }} />
                          <span style={{ color: '#333' }}>{entry.value}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              />
              <Bar dataKey="count" name="Deal Count" fill="#073763" radius={[0, 3, 3, 0]} barSize={14} />
              <Bar dataKey="funding" name="Funding ($Mn)" fill="#bbf2ff" radius={[0, 3, 3, 0]} barSize={14} />
            </BarChart>
          </ResponsiveContainer>
          <p className="mt-2 text-xs italic" style={{ color: '#6c6c6c', fontFamily: 'Inter' }}>Note: Funding axis uses a logarithmic scale</p>
        </div>
      </div>

      <div className="dash-card mb-4 overflow-hidden">
        <h3 className="text-base font-semibold mb-3 font-body" style={{ color: '#073763' }}>
          Sector Performance Overview
        </h3>
        <ResponsiveContainer width={isMobile ? "100%" : "99%"} height={isMobile ? 430 : 500}>
          <ScatterChart margin={{ top: isMobile ? 12 : 5, right: isMobile ? 20 : 60, bottom: 24, left: isMobile ? -4 : 50 }}>
            <XAxis type="number" dataKey="x" name="Deal Count" tick={{ fontSize: isMobile ? 8 : 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} label={{ value: 'Deal Count', position: 'bottom', offset: 0, style: { fontSize: isMobile ? 9 : 12, fontFamily: 'Inter', fill: '#073763' } }} />
            <YAxis
              type="number"
              dataKey="yT"
              name="Funding (Mn)"
              domain={[0, 4.3]}
              ticks={[0, 1, 2, 3, 4]}
              tickFormatter={(v: number) => ({ '0': '$1 Mn', '1': '$10 Mn', '2': '$100 Mn', '3': '$500 Mn', '4': '$1000 Mn' }[String(v)] || '')}
              tick={{ fontSize: isMobile ? 8 : 11, fontFamily: 'Inter', fill: '#6c6c6c' }}
              tickLine={false}
              axisLine={false}
              width={isMobile ? 52 : 85}
              allowDataOverflow
            />
            <ZAxis type="number" dataKey="z" name="Unique Companies" range={isMobile ? [180, 1500] : [400, 4000]} />
            <Tooltip
              content={({ payload }) => {
                if (!payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Inter', fontSize: 13 }}>
                    <p style={{ fontWeight: 700, color: '#073763', marginBottom: 4 }}>{d.name}</p>
                    <p style={{ color: '#6c6c6c' }}>Deals: {d.x}</p>
                    <p style={{ color: '#6c6c6c' }}>Funding: ${Math.round(d.y)} Mn</p>
                    <p style={{ color: '#6c6c6c' }}>Companies: {d.z}</p>
                  </div>
                );
              }}
            />
            <Scatter data={bubbleData} shape={(props: any) => {
              const { cx, cy, payload } = props;
              if (!cx || !cy) return null;
              const color = SECTOR_COLORS[payload.name] || '#1B4A8C';
              const minZ = Math.min(...bubbleData.map(b => b.z));
              const maxZ = Math.max(...bubbleData.map(b => b.z));
              const range = maxZ - minZ || 1;
              const r = (isMobile ? 8 : 16) + ((payload.z - minZ) / range) * (isMobile ? 18 : 38);
              return (
                <g className="chart-hover-target" style={{ cursor: 'pointer' }}>
                  <circle cx={cx} cy={cy} r={r} fill={color} fillOpacity={0.75} stroke="#fff" strokeWidth={1.5} />
                </g>
              );
            }} />
          </ScatterChart>
        </ResponsiveContainer>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4 px-1 sm:px-4">
          {legendItems.map(item => (
            <div key={item.name} className="flex items-center gap-1.5 max-w-full">
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: item.color }} />
              <span style={{ fontSize: isMobile ? 8 : 11, fontFamily: 'Inter', color: '#333', overflowWrap: 'anywhere' }}>{item.name}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs italic" style={{ color: '#6c6c6c', fontFamily: 'Inter' }}>Note: Funding axis uses a logarithmic scale</p>
      </div>
    </div>
  );
}
