import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";
import { Sankey, Tooltip, ResponsiveContainer } from "recharts";

interface FundingFlowChartProps {
  deals: Deal[];
  showBkash: boolean;
}

// Blue shades from dark to light (matching reference palette)
const NODE_COLORS = [
  '#001F3F', '#002D62', '#0A3D7C', '#1B4A8C', '#2563A8',
  '#2E6EB5', '#3B82C4', '#4A9BE8', '#5BADF0', '#7EC8F5',
  '#9DD5F7', '#aee8fb', '#c8e6ff', '#d1e9ff',
];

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
    // Build flow: Investment Source → Round → Top Sectors
    const sources = ['Global', 'Local'];
    const rounds = [...new Set(filtered.map(d => d.round).filter(Boolean))].sort();
    const topSectors = (() => {
      const sectorFunding: Record<string, number> = {};
      filtered.forEach(d => { if (d.sector) sectorFunding[d.sector] = (sectorFunding[d.sector] || 0) + d.amountUSD; });
      return Object.entries(sectorFunding).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([s]) => s);
    })();

    // Nodes: sources, then rounds, then sectors
    const nodes: { name: string }[] = [];
    const nodeIndex: Record<string, number> = {};

    sources.forEach(s => { nodeIndex[`src_${s}`] = nodes.length; nodes.push({ name: s }); });
    rounds.forEach(r => { nodeIndex[`rnd_${r}`] = nodes.length; nodes.push({ name: r }); });
    topSectors.forEach(s => {
      const label = s.length > 20 ? s.slice(0, 18) + '…' : s;
      nodeIndex[`sec_${s}`] = nodes.length;
      nodes.push({ name: label });
    });

    // Links: source → round (track origin for coloring)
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

    // Track which rounds are fed by which source (for round→sector coloring)
    const roundSourceWeight: Record<string, { global: number; local: number }> = {};
    filtered.forEach(d => {
      if (!d.investmentSource || !d.round) return;
      if (!roundSourceWeight[d.round]) roundSourceWeight[d.round] = { global: 0, local: 0 };
      if (d.investmentSource === 'Global') roundSourceWeight[d.round].global += d.amountUSD;
      else roundSourceWeight[d.round].local += d.amountUSD;
    });

    // Links: round → sector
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

  return (
    <div className="dash-card">
      <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>
        Funding Flow: Source → Round → Sector
      </h3>
      <ResponsiveContainer width="100%" height={500}>
        <Sankey
          data={sankeyData}
          nodePadding={40}
          nodeWidth={14}
          margin={{ top: 20, right: 160, bottom: 20, left: 80 }}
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
                fillOpacity={0.5}
                stroke="none"
              />
            );
          }}
          node={({ x, y, width, height, index, payload }: any) => {
            const name = payload?.name || sankeyData.nodes[index]?.name || '';
            const isLeft = x < 100;
            return (
              <g>
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={height}
                  fill={NODE_COLORS[index % NODE_COLORS.length]}
                  stroke="none"
                />
                <text
                  x={isLeft ? x - 4 : x + width + 6}
                  y={y + height / 2}
                  textAnchor={isLeft ? 'end' : 'start'}
                  dominantBaseline="central"
                  style={{ fontSize: 11, fontFamily: 'Lato', fill: '#0c2a4b', fontWeight: 500 }}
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
                  <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Lato', fontSize: 13 }}>
                    <p style={{ color: '#0c2a4b', fontWeight: 600 }}>
                      {d.source.name} → {d.target.name}
                    </p>
                    <p style={{ color: '#6c6c6c' }}>${d.value} Mn</p>
                  </div>
                );
              }
              return (
                <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Lato', fontSize: 13 }}>
                  <p style={{ color: '#0c2a4b', fontWeight: 600 }}>{d.name}</p>
                </div>
              );
            }}
          />
        </Sankey>
      </ResponsiveContainer>
    </div>
  );
}
