import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { Treemap, ResponsiveContainer, Tooltip } from "recharts";

interface SectorTreemapProps {
  deals: Deal[];
  showBkash: boolean;
}

const COLORS = [
  '#002D62', '#1B4A8C', '#2E6EB5', '#4A9BE8', '#7EC8F5',
  '#374151', '#f4a261', '#9CA3AF', '#0c2a4b', '#aee8fb',
  '#ffb980', '#b0d9f7', '#c8e6ff',
];

const CustomTreemapContent = (props: any) => {
  const { x, y, width, height, name, funding, count, index } = props;
  if (!width || !height || width < 2 || height < 2) return null;
  const color = COLORS[index % COLORS.length];
  const showText = width > 50 && height > 35;
  const showCount = width > 60 && height > 50;
  const fontSize = width > 120 ? 12 : width > 80 ? 10 : 8;

  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={color} stroke="#fff" strokeWidth={2} rx={3} />
      {showText && (
        <>
          <text
            x={x + width / 2}
            y={y + height / 2 - (showCount ? 10 : 0)}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#fff"
            fontSize={fontSize}
            fontFamily="Lato"
            fontWeight={700}
          >
            {name && name.length > Math.floor(width / (fontSize * 0.6)) ? name.slice(0, Math.floor(width / (fontSize * 0.6)) - 2) + '…' : name}
          </text>
          {showCount && (
            <>
              <text
                x={x + width / 2}
                y={y + height / 2 + 8}
                textAnchor="middle"
                dominantBaseline="central"
                fill="rgba(255,255,255,0.85)"
                fontSize={fontSize - 1}
                fontFamily="Lato"
              >
                {formatUSD(funding)}
              </text>
              <text
                x={x + width / 2}
                y={y + height / 2 + 22}
                textAnchor="middle"
                dominantBaseline="central"
                fill="rgba(255,255,255,0.7)"
                fontSize={fontSize - 2}
                fontFamily="Lato"
              >
                {count} deals
              </text>
            </>
          )}
        </>
      )}
    </g>
  );
};

export function SectorTreemap({ deals, showBkash }: SectorTreemapProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const treemapData = useMemo(() => {
    const sectors: Record<string, { funding: number; count: number }> = {};
    filtered.forEach((d) => {
      if (!d.sector) return;
      if (!sectors[d.sector]) sectors[d.sector] = { funding: 0, count: 0 };
      sectors[d.sector].funding += d.amountUSD;
      sectors[d.sector].count++;
    });
    return Object.entries(sectors)
      .sort((a, b) => b[1].funding - a[1].funding)
      .map(([name, data]) => ({
        name,
        size: data.funding,
        funding: data.funding,
        count: data.count,
      }));
  }, [filtered]);

  const totalDeals = useMemo(() => treemapData.reduce((s, d) => s + d.count, 0), [treemapData]);

  return (
    <div className="dash-card">
      <h3 className="text-sm font-semibold mb-1 font-body" style={{ color: '#0c2a4b' }}>
        Sector Landscape — Funding Volume & Deal Count
      </h3>
      <p className="text-xs mb-4" style={{ color: '#6c6c6c' }}>
        Area = funding volume · Labels show USD value and deal count · {treemapData.length} sectors, {totalDeals} total deals
      </p>
      <ResponsiveContainer width="100%" height={420}>
        <Treemap
          data={treemapData}
          dataKey="size"
          aspectRatio={4 / 3}
          stroke="#fff"
          content={<CustomTreemapContent />}
        >
          <Tooltip
            content={({ payload }) => {
              if (!payload?.length) return null;
              const d = payload[0].payload;
              return (
                <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Lato', fontSize: 12 }}>
                  <p style={{ fontWeight: 700, color: '#0c2a4b', marginBottom: 4 }}>{d.name}</p>
                  <p style={{ color: '#6c6c6c' }}>Funding: {formatUSD(d.funding)}</p>
                  <p style={{ color: '#6c6c6c' }}>Deals: {d.count}</p>
                  <p style={{ color: '#6c6c6c' }}>Share: {d.funding && filtered.length ? ((d.funding / filtered.reduce((s: number, dd: Deal) => s + dd.amountUSD, 0)) * 100).toFixed(1) : '0'}%</p>
                </div>
              );
            }}
          />
        </Treemap>
      </ResponsiveContainer>
    </div>
  );
}
