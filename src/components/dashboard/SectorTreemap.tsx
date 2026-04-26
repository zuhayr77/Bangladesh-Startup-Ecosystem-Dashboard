import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { Treemap, ResponsiveContainer, Tooltip } from "recharts";
import { useIsMobile } from "@/hooks/use-mobile";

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
  const showText = width > 34 && height > 26;
  const showCount = width > 58 && height > 48;

  const area = width * height;
  let fontSize = 7;
  if (area > 40000) fontSize = 16;
  else if (area > 25000) fontSize = 14;
  else if (area > 15000) fontSize = 12;
  else if (area > 8000) fontSize = 11;
  else if (area > 4000) fontSize = 10;
  else if (area > 2000) fontSize = 8;

  const maxChars = Math.floor(width / (fontSize * 0.55));

  const lightColors = ['#7EC8F5', '#aee8fb', '#b0d9f7', '#c8e6ff', '#d1e9ff', '#bfefff', '#ffb980', '#9CA3AF'];
  const isLight = lightColors.includes(color);

  return (
    <g className="chart-hover-target" style={{ cursor: 'pointer' }}>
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
            fontFamily="Inter"
            fontWeight={700}
            stroke={isLight ? '#002D62' : 'none'}
            strokeWidth={isLight ? 0.4 : 0}
            paintOrder="stroke"
          >
            {name && name.length > maxChars ? name.slice(0, maxChars - 1) + '…' : name}
          </text>
          {showCount && (
            <>
              <text
                x={x + width / 2}
                y={y + height / 2 + Math.max(8, fontSize * 0.7)}
                textAnchor="middle"
                dominantBaseline="central"
                fill="rgba(255,255,255,0.95)"
                fontSize={Math.max(fontSize - 2, 8)}
                fontFamily="Inter"
                fontWeight={700}
                stroke={isLight ? '#002D62' : 'none'}
                strokeWidth={isLight ? 0.3 : 0}
                paintOrder="stroke"
              >
                {formatUSD(funding || 0)}
              </text>
              <text
                x={x + width / 2}
                y={y + height / 2 + Math.max(8, fontSize * 0.7) + 14}
                textAnchor="middle"
                dominantBaseline="central"
                fill="rgba(255,255,255,0.85)"
                fontSize={Math.max(fontSize - 3, 7)}
                fontFamily="Inter"
                fontWeight={700}
                stroke={isLight ? '#002D62' : 'none'}
                strokeWidth={isLight ? 0.3 : 0}
                paintOrder="stroke"
              >
                {count || 0} deals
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
  const isMobile = useIsMobile();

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

  const totalFunding = useMemo(() => filtered.reduce((s, d) => s + d.amountUSD, 0), [filtered]);

  return (
    <div className="dash-card overflow-hidden">
      <h3 className="text-base font-semibold mb-3 font-body" style={{ color: '#073763' }}>
        Sector Landscape
      </h3>
      <ResponsiveContainer width={isMobile ? "100%" : "99%"} height={isMobile ? 330 : 420}>
        <Treemap
          data={treemapData}
          dataKey="size"
          aspectRatio={isMobile ? 1.42 : 4 / 3}
          stroke="#fff"
          content={<CustomTreemapContent />}
        >
          <Tooltip
            content={({ payload }) => {
              if (!payload?.length) return null;
              const d = payload[0].payload;
              return (
                <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Inter', fontSize: 13 }}>
                  <p style={{ fontWeight: 700, color: '#0c2a4b', marginBottom: 4 }}>{d.name}</p>
                  <p style={{ color: '#6c6c6c' }}>Funding: {formatUSD(d.funding || 0)}</p>
                  <p style={{ color: '#6c6c6c' }}>Deals: {d.count}</p>
                  <p style={{ color: '#6c6c6c' }}>Share: {totalFunding > 0 ? ((d.funding / totalFunding) * 100).toFixed(1) : '0'}%</p>
                </div>
              );
            }}
          />
        </Treemap>
      </ResponsiveContainer>
    </div>
  );
}
