import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo, useState, useCallback } from "react";
import { Sankey, Tooltip, ResponsiveContainer } from "recharts";

interface FundingFlowChartProps {
  deals: Deal[];
  showBkash: boolean;
}

// Node colors
const NODE_COLORS_SOURCE = ['#1565C0', '#2196F3'];
const NODE_COLORS_ROUND = ['#1976D2', '#2196F3', '#42A5F5', '#1E88E5', '#1565C0', '#0D47A1', '#2962FF', '#448AFF', '#64B5F6'];
const NODE_COLORS_SECTOR = ['#1976D2', '#2196F3', '#42A5F5', '#1E88E5', '#1565C0', '#0D47A1'];

// Dark navy blues for Global source flows
const GLOBAL_LINK_COLORS = [
  '#0D1B2A', '#1B2838', '#0A1929', '#162A3E', '#1A3A5C', '#0F2744', '#13304D',
];
// Medium-bright blues for Local source flows
const LOCAL_LINK_COLORS = [
  '#2979FF', '#448AFF', '#5C9CE6', '#6DB3F2', '#82B1FF', '#90CAF9', '#64B5F6',
];

export function FundingFlowChart({ deals, showBkash }: FundingFlowChartProps) {
  const filtered = useMemo(() => showBkash ? deals : deals.filter((d) => !d.bkash), [deals, showBkash]);
  const [hoveredLink, setHoveredLink] = useState<number | null>(null);
  const [tooltipInfo, setTooltipInfo] = useState<{ x: number; y: number; source: string; target: string; value: number } | null>(null);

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

    const links: { source: number; target: number; value: number; color: string; sourceName: string; targetName: string }[] = [];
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
        links.push({ source: si, target: ri, value: Math.round(value / 1_000_000) || 1, color, sourceName: src, targetName: rnd });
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
        const secLabel = sec.length > 22 ? sec.slice(0, 20) + '…' : sec;
        links.push({ source: ri, target: si, value: Math.round(value / 1_000_000) || 1, color, sourceName: rnd, targetName: secLabel });
      }
    });

    return { nodes, links };
  }, [filtered]);

  if (!sankeyData.links.length) return null;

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
      {/* Hover tooltip */}
      {tooltipInfo && (
        <div style={{
          position: 'absolute',
          left: tooltipInfo.x + 16,
          top: tooltipInfo.y - 10,
          background: '#fff',
          border: '1px solid #c8e6ff',
          borderRadius: 8,
          padding: '8px 12px',
          fontFamily: 'Lato',
          fontSize: 13,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          pointerEvents: 'none',
          zIndex: 10,
        }}>
          <p style={{ color: '#002D62', fontWeight: 600, margin: 0 }}>
            {tooltipInfo.source} → {tooltipInfo.target}
          </p>
          <p style={{ color: '#1B4A8C', margin: '2px 0 0' }}>${tooltipInfo.value} Mn</p>
        </div>
      )}
      <ResponsiveContainer width="100%" height={550}>
        <Sankey
          data={sankeyData}
          nodePadding={36}
          nodeWidth={12}
          margin={{ top: 10, right: 180, bottom: 10, left: 80 }}
          link={(props: any) => {
            const { sourceX, sourceY, sourceControlX, targetX, targetY, targetControlX, linkWidth, index } = props;
            const linkData = sankeyData.links[index];
            const color = linkData?.color || '#4A9BE8';
            const halfWidth = linkWidth / 2;
            const isHovered = hoveredLink === index;
            const isDimmed = hoveredLink !== null && hoveredLink !== index;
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
                fillOpacity={isHovered ? 0.95 : isDimmed ? 0.25 : 0.75}
                stroke={isHovered ? '#fff' : 'none'}
                strokeWidth={isHovered ? 0.5 : 0}
                style={{ cursor: 'pointer', transition: 'fill-opacity 0.2s' }}
                onMouseEnter={(e) => {
                  setHoveredLink(index);
                  if (linkData) {
                    const rect = (e.target as SVGElement).closest('div')?.getBoundingClientRect();
                    const svgRect = (e.target as SVGElement).closest('svg')?.getBoundingClientRect();
                    if (svgRect && rect) {
                      setTooltipInfo({
                        x: e.clientX - rect.left,
                        y: e.clientY - rect.top,
                        source: linkData.sourceName,
                        target: linkData.targetName,
                        value: linkData.value,
                      });
                    }
                  }
                }}
                onMouseMove={(e) => {
                  if (linkData) {
                    const rect = (e.target as SVGElement).closest('div')?.getBoundingClientRect();
                    if (rect) {
                      setTooltipInfo({
                        x: e.clientX - rect.left,
                        y: e.clientY - rect.top,
                        source: linkData.sourceName,
                        target: linkData.targetName,
                        value: linkData.value,
                      });
                    }
                  }
                }}
                onMouseLeave={() => {
                  setHoveredLink(null);
                  setTooltipInfo(null);
                }}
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
          <Tooltip content={() => null} />
        </Sankey>
      </ResponsiveContainer>
    </div>
  );
}
