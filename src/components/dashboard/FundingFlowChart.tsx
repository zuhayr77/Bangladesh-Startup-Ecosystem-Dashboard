import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo, useState } from "react";
import { Sankey, Tooltip, ResponsiveContainer } from "recharts";

interface FundingFlowChartProps {
  deals: Deal[];
  showBkash: boolean;
}

const DARK_BLUE = '#0C2D5A';
const LIGHT_BLUE = '#B5E5F5';

// Node colors
const NODE_COLORS_SOURCE = [DARK_BLUE, LIGHT_BLUE];
const NODE_COLORS_ROUND = [DARK_BLUE, '#1565C0', '#1976D2', '#2196F3', '#42A5F5', '#1E88E5', '#0D47A1', '#2962FF', '#64B5F6'];
const NODE_COLORS_SECTOR = [DARK_BLUE, '#1565C0', '#1976D2', '#2196F3', '#42A5F5', '#1E88E5'];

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

    const nodes: { name: string; category: 'source' | 'round' | 'sector'; totalValue?: number }[] = [];
    const nodeIndex: Record<string, number> = {};

    sources.forEach(s => { nodeIndex[`src_${s}`] = nodes.length; nodes.push({ name: s, category: 'source' }); });
    rounds.forEach(r => { nodeIndex[`rnd_${r}`] = nodes.length; nodes.push({ name: r, category: 'round' }); });
    topSectors.forEach(s => {
      const label = s.length > 22 ? s.slice(0, 20) + '…' : s;
      nodeIndex[`sec_${s}`] = nodes.length;
      nodes.push({ name: label, category: 'sector' });
    });

    const links: { source: number; target: number; value: number; color: string; hoverColor: string; sourceName: string; targetName: string }[] = [];
    const srcRndMap: Record<string, number> = {};
    filtered.forEach(d => {
      if (!d.investmentSource || !d.round) return;
      const key = `${d.investmentSource}__${d.round}`;
      srcRndMap[key] = (srcRndMap[key] || 0) + d.amountUSD;
    });
    Object.entries(srcRndMap).forEach(([key, value]) => {
      const [src, rnd] = key.split('__');
      const si = nodeIndex[`src_${src}`];
      const ri = nodeIndex[`rnd_${rnd}`];
      if (si !== undefined && ri !== undefined && value > 0) {
        const isGlobal = src === 'Global';
        links.push({
          source: si, target: ri,
          value: Math.round(value / 1_000_000) || 1,
          color: isGlobal ? DARK_BLUE : LIGHT_BLUE,
          hoverColor: isGlobal ? LIGHT_BLUE : DARK_BLUE,
          sourceName: src, targetName: rnd,
        });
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
    Object.entries(rndSecMap).forEach(([key, value]) => {
      const [rnd, sec] = key.split('__');
      const ri = nodeIndex[`rnd_${rnd}`];
      const si = nodeIndex[`sec_${sec}`];
      if (ri !== undefined && si !== undefined && value > 0) {
        const w = roundSourceWeight[rnd];
        const isGlobal = w ? w.global >= w.local : true;
        const secLabel = sec.length > 22 ? sec.slice(0, 20) + '…' : sec;
        links.push({
          source: ri, target: si,
          value: Math.round(value / 1_000_000) || 1,
          color: isGlobal ? DARK_BLUE : LIGHT_BLUE,
          hoverColor: isGlobal ? LIGHT_BLUE : DARK_BLUE,
          sourceName: rnd, targetName: secLabel,
        });
      }
    });

    // Compute node totals from links
    const nodeValues: Record<number, number> = {};
    links.forEach(l => {
      nodeValues[l.source] = (nodeValues[l.source] || 0) + l.value;
      nodeValues[l.target] = (nodeValues[l.target] || 0) + l.value;
    });
    nodes.forEach((n, i) => { n.totalValue = nodeValues[i] || 0; });

    return { nodes, links };
  }, [filtered]);

  if (!sankeyData.links.length) return null;

  const sourceCount = 2;
  const roundCount = sankeyData.nodes.filter(n => n.category === 'round').length;

  return (
    <div style={{ background: 'hsl(207, 50%, 97%)', borderRadius: 12, padding: '24px 16px 16px', position: 'relative', border: '1px solid #e0e8f0' }}>
      <h3 style={{ color: '#073763', fontSize: 14, fontFamily: 'Lato', fontWeight: 700, margin: '0 0 12px 16px' }}>Funding Flow</h3>
      {/* Column headers - aligned with node positions using same margins as Sankey */}
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 0 0 0', marginBottom: 4, marginLeft: 16, marginRight: 16 }}>
        <span style={{ color: '#073763', fontSize: 12, fontFamily: 'Lato', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' as const, width: 160, textAlign: 'left' }}>
          investment source
        </span>
        <span style={{ color: '#073763', fontSize: 12, fontFamily: 'Lato', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' as const, textAlign: 'center', flex: 1 }}>
          round
        </span>
        <span style={{ color: '#073763', fontSize: 12, fontFamily: 'Lato', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' as const, width: 180, textAlign: 'left', paddingLeft: 20 }}>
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
          fontSize: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          pointerEvents: 'none',
          zIndex: 10,
        }}>
          <p style={{ color: '#073763', fontWeight: 600, margin: 0 }}>
            {tooltipInfo.source} → {tooltipInfo.target}
          </p>
          <p style={{ color: '#1B4A8C', margin: '2px 0 0' }}>${tooltipInfo.value} Mn</p>
        </div>
      )}
      <ResponsiveContainer width="100%" height={550}>
        <Sankey
          data={sankeyData}
          nodePadding={44}
          nodeWidth={12}
          margin={{ top: 10, right: 180, bottom: 30, left: 80 }}
          link={(props: any) => {
            const { sourceX, sourceY, sourceControlX, targetX, targetY, targetControlX, linkWidth, index } = props;
            const linkData = sankeyData.links[index];
            const isHovered = hoveredLink === index;
            const isDimmed = hoveredLink !== null && hoveredLink !== index;
            const color = isHovered ? linkData?.hoverColor : linkData?.color || DARK_BLUE;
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
                fillOpacity={isHovered ? 1 : isDimmed ? 0.15 : 1}
                stroke="none"
                style={{ cursor: 'pointer', transition: 'fill-opacity 0.2s, fill 0.2s' }}
                onMouseEnter={(e) => {
                  setHoveredLink(index);
                  if (linkData) {
                    const rect = (e.target as SVGElement).closest('div')?.getBoundingClientRect();
                    if (rect) {
                      setTooltipInfo({ x: e.clientX - rect.left, y: e.clientY - rect.top, source: linkData.sourceName, target: linkData.targetName, value: linkData.value });
                    }
                  }
                }}
                onMouseMove={(e) => {
                  if (linkData) {
                    const rect = (e.target as SVGElement).closest('div')?.getBoundingClientRect();
                    if (rect) {
                      setTooltipInfo({ x: e.clientX - rect.left, y: e.clientY - rect.top, source: linkData.sourceName, target: linkData.targetName, value: linkData.value });
                    }
                  }
                }}
                onMouseLeave={() => { setHoveredLink(null); setTooltipInfo(null); }}
              />
            );
          }}
          node={({ x, y, width, height, index, payload }: any) => {
            const node = sankeyData.nodes[index];
            const name = payload?.name || node?.name || '';
            const category = node?.category;
            const isLeft = category === 'source';
            const isRight = category === 'sector';
            const nodeTotal = node?.totalValue || 0;

            let fillColor: string;
            if (category === 'source') fillColor = NODE_COLORS_SOURCE[index % NODE_COLORS_SOURCE.length];
            else if (category === 'round') fillColor = NODE_COLORS_ROUND[(index - sourceCount) % NODE_COLORS_ROUND.length];
            else fillColor = NODE_COLORS_SECTOR[(index - sourceCount - roundCount) % NODE_COLORS_SECTOR.length];

            const isRound = category === 'round';

            return (
              <g>
                <rect x={x} y={y} width={width} height={height} fill={fillColor} rx={3} stroke="none" />
                {isRound && nodeTotal > 0 ? (
                  <>
                    {/* White background box for round labels */}
                    <rect
                      x={x + width + 6}
                      y={y + height / 2 - 16}
                      width={Math.max(name.length * 7.5 + 16, (`$${nodeTotal} Mn`).length * 6.5 + 16)}
                      height={32}
                      rx={4}
                      fill="white"
                      stroke="#c8e6ff"
                      strokeWidth={0.5}
                      fillOpacity={0.95}
                    />
                    <text
                      x={x + width + 12}
                      y={y + height / 2 - 5}
                      textAnchor="start"
                      dominantBaseline="central"
                      style={{ fontSize: 11, fontFamily: 'Lato', fontWeight: 700 }}
                      fill="#073763"
                    >
                      {name}
                    </text>
                    <text
                      x={x + width + 12}
                      y={y + height / 2 + 9}
                      textAnchor="start"
                      dominantBaseline="central"
                      style={{ fontSize: 10, fontFamily: 'Lato', fontWeight: 400 }}
                      fill="#1B4A8C"
                    >
                      ${nodeTotal} Mn
                    </text>
                  </>
                ) : (
                  <>
                    <text
                      x={isLeft ? x - 8 : x + width + 8}
                      y={y + height / 2 - (nodeTotal > 0 ? 7 : 0)}
                      textAnchor={isLeft ? 'end' : 'start'}
                      dominantBaseline="central"
                      style={{ fontSize: 12, fontFamily: 'Lato', fontWeight: 700 }}
                      fill="#073763"
                    >
                      {name}
                    </text>
                    {nodeTotal > 0 && (
                      <text
                        x={isLeft ? x - 8 : x + width + 8}
                        y={y + height / 2 + 9}
                        textAnchor={isLeft ? 'end' : 'start'}
                        dominantBaseline="central"
                        style={{ fontSize: 10, fontFamily: 'Lato', fontWeight: 400 }}
                        fill="#1B4A8C"
                      >
                        ${nodeTotal} Mn
                      </text>
                    )}
                  </>
                )}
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
