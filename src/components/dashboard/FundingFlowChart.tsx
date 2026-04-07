import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { Sankey, Tooltip, ResponsiveContainer } from "recharts";

interface FundingFlowChartProps {
  deals: Deal[];
  showBkash: boolean;
}

// Node colors - light blue shades for dark bg
const NODE_COLORS_SOURCE = ['#3B82C4', '#5BADF0'];
const NODE_COLORS_ROUND = ['#4A9BE8', '#3B82C4', '#5BADF0', '#7EC8F5', '#2E6EB5', '#89C4F4', '#9DD5F7', '#aee8fb', '#6AAFE6'];
const NODE_COLORS_SECTOR = ['#4A9BE8', '#3B82C4', '#5BADF0', '#7EC8F5', '#2E6EB5', '#89C4F4'];

// Dark blues for Global source flows
const GLOBAL_LINK_COLORS = [
  '#001F3F', '#002D62', '#0A3D7C', '#103B6E', '#1B4A8C', '#1E5599', '#2563A8',
];
// Light blues for Local source flows
const LOCAL_LINK_COLORS = [
  '#5BADF0', '#6AAFE6', '#7EC8F5', '#89C4F4', '#9DD5F7', '#aee8fb', '#b0d9f7',
];

export function FundingFlowChart({ deals, showBkash }: FundingFlowChartProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);

  const sankeyData = useMemo(() => {
    const sources = ['Global', 'Local'];
    const rounds = [...new Set(filtered.map(d => d.round).filter(Boolean))].sort();
    const topSectors = (() => {
      const sectorFunding: Record<string, number> = {};
      filtered.forEach(d => { if (d.sector) sectorFunding[d.sector] = (sectorFunding[d.sector] || 0) + d.amountUSD; });
      return Object.entries(sectorFunding).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([s]) => s);
    })();

    const nodes: { name: string; category: 'source' | 'round' | 'sector' }[] = [];
    const nodeIndex: Record<string, number> = {};

    sources.forEach(s => { nodeIndex[`src_${s}`] = nodes.length; nodes.push({ name: s, category: 'source' }); });
    rounds.forEach(r => { nodeIndex[`rnd_${r}`] = nodes.length; nodes.push({ name: r, category: 'round' }); });
    topSectors.forEach(s => {
      const label = s.length > 22 ? s.slice(0, 20) + '…' : s;
      nodeIndex[`sec_${s}`] = nodes.length;
      nodes.push({ name: label, category: 'sector' });
    });

    const links: { source: number; target: number; value: number; color: string }[] = [];
    const srcRndMap: Record<string, number> = {};
    filtered.forEach(d => {
      if (!d.investmentSource || !d.round) return;
      const key = `${d.investmentSource}__${d.round}`;
      srcRndMap[key] = (srcRndMap[key] || 0) + d.amountUSD;
    });
    let globalIdx = 0;
    let localIdx = 0;
    Object.entries(srcRndMap).forEach(([key, value]) => {
      const [src, rnd] = key.split('__');
      const si = nodeIndex[`src_${src}`];
      const ri = nodeIndex[`rnd_${rnd}`];
      if (si !== undefined && ri !== undefined && value > 0) {
        const isGlobal = src === 'Global';
        const color = isGlobal
          ? GLOBAL_LINK_COLORS[globalIdx++ % GLOBAL_LINK_COLORS.length]
          : LOCAL_LINK_COLORS[localIdx++ % LOCAL_LINK_COLORS.length];
        links.push({ source: si, target: ri, value: Math.round(value / 1_000_000) || 1, color });
      }
    });

    const roundSourceWeight: Record<string, { global: number; local: number }> = {};
    filtered.forEach(d => {
      if (!d.investmentSource || !d.round) return;
      if (!roundSourceWeight[d.round]) roundSourceWeight[d.round] = { global: 0, local: 0 };
      if (d.investmentSource === 'Global') roundSourceWeight[d.round].global += d.amountUSD;
      else roundSourceWeight[d.round].local += d.amountUSD;
    });

    const rndSecMap: Record<string, number> = {};
    filtered.forEach(d => {
      if (!d.round || !d.sector || !topSectors.includes(d.sector)) return;
      const key = `${d.round}__${d.sector}`;
      rndSecMap[key] = (rndSecMap[key] || 0) + d.amountUSD;
    });
    let globalIdx2 = 0;
    let localIdx2 = 0;
    Object.entries(rndSecMap).forEach(([key, value]) => {
      const [rnd, sec] = key.split('__');
      const ri = nodeIndex[`rnd_${rnd}`];
      const si = nodeIndex[`sec_${sec}`];
      if (ri !== undefined && si !== undefined && value > 0) {
        const w = roundSourceWeight[rnd];
        const isGlobal = w ? w.global >= w.local : true;
        const color = isGlobal
          ? GLOBAL_LINK_COLORS[globalIdx2++ % GLOBAL_LINK_COLORS.length]
          : LOCAL_LINK_COLORS[localIdx2++ % LOCAL_LINK_COLORS.length];
        links.push({ source: ri, target: si, value: Math.round(value / 1_000_000) || 1, color });
      }
    });

    return { nodes, links };
  }, [filtered]);

  if (!sankeyData.links.length) return null;

  // Determine column positions for headers
  const sourceCount = 2;
  const roundCount = sankeyData.nodes.filter(n => n.category === 'round').length;

  return (
    <div style={{ background: '#ffffff', borderRadius: 12, padding: '24px 16px 16px', position: 'relative', border: '1px solid #e0e8f0' }}>
      {/* Column headers */}
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 80px 0 80px', marginBottom: 4 }}>
        <span style={{ color: '#002D62', fontSize: 13, fontFamily: 'Lato', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' as const }}>
          investment source
        </span>
        <span style={{ color: '#002D62', fontSize: 13, fontFamily: 'Lato', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' as const }}>
          round
        </span>
        <span style={{ color: '#002D62', fontSize: 13, fontFamily: 'Lato', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' as const }}>
          sector
        </span>
      </div>
      <ResponsiveContainer width="100%" height={550}>
        <Sankey
          data={sankeyData}
          nodePadding={36}
          nodeWidth={12}
          margin={{ top: 10, right: 180, bottom: 10, left: 80 }}
          link={(props: any) => {
            const { sourceX, sourceY, sourceControlX, targetX, targetY, targetControlX, linkWidth, index } = props;
            const color = sankeyData.links[index]?.color || '#4A9BE8';
            const halfWidth = linkWidth / 2;
            return (
              <path
                d={`
                  M${sourceX},${sourceY - halfWidth}
                  C${sourceControlX},${sourceY - halfWidth} ${targetControlX},${targetY - halfWidth} ${targetX},${targetY - halfWidth}
                  L${targetX},${targetY + halfWidth}
                  C${targetControlX},${targetY + halfWidth} ${sourceControlX},${sourceY + halfWidth} ${sourceX},${sourceY + halfWidth}
                  Z
                `}
                fill={color}
                fillOpacity={0.6}
                stroke="none"
              />
            );
          }}
          node={({ x, y, width, height, index, payload }: any) => {
            const node = sankeyData.nodes[index];
            const name = payload?.name || node?.name || '';
            const category = node?.category;
            const isLeft = category === 'source';
            const isRight = category === 'sector';

            let fillColor: string;
            if (category === 'source') fillColor = NODE_COLORS_SOURCE[index % NODE_COLORS_SOURCE.length];
            else if (category === 'round') fillColor = NODE_COLORS_ROUND[(index - sourceCount) % NODE_COLORS_ROUND.length];
            else fillColor = NODE_COLORS_SECTOR[(index - sourceCount - roundCount) % NODE_COLORS_SECTOR.length];

            return (
              <g>
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={height}
                  fill={fillColor}
                  rx={3}
                  stroke="none"
                />
                <text
                  x={isLeft ? x - 8 : x + width + 8}
                  y={y + height / 2}
                  textAnchor={isLeft ? 'end' : 'start'}
                  dominantBaseline="central"
                  style={{
                    fontSize: isRight ? 13 : 14,
                    fontFamily: 'Lato',
                    fill: '#002D62',
                    fontWeight: 700,
                  }}
                >
                  {name}
                </text>
              </g>
            );
          }}
        >
          <Tooltip
            content={({ payload }) => {
              if (!payload?.length) return null;
              const d = payload[0].payload;
              if (d.source && d.target) {
                return (
                  <div style={{ background: '#fff', border: '1px solid #c8e6ff', borderRadius: 8, padding: 10, fontFamily: 'Lato', fontSize: 13, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    <p style={{ color: '#002D62', fontWeight: 600 }}>
                      {d.source.name} → {d.target.name}
                    </p>
                    <p style={{ color: '#1B4A8C' }}>${d.value} Mn</p>
                  </div>
                );
              }
              return (
                <div style={{ background: '#fff', border: '1px solid #c8e6ff', borderRadius: 8, padding: 10, fontFamily: 'Lato', fontSize: 13, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                  <p style={{ color: '#002D62', fontWeight: 600 }}>{d.name}</p>
                </div>
              );
            }}
          />
        </Sankey>
      </ResponsiveContainer>
    </div>
  );
}
