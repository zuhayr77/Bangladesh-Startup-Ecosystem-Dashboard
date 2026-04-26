import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo, useState } from "react";

interface KPICardsProps {
  deals: Deal[];
  showBkash: boolean;
}

export function KPICards({ deals, showBkash }: KPICardsProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const stats = useMemo(() => {
    const filtered = showBkash ? deals : deals.filter((d) => !d.bkash);

    const totalFunding = filtered.reduce((s, d) => s + d.amountUSD, 0);
    const totalDeals = filtered.length;
    const uniqueStartups = new Set(filtered.map((d) => d.company)).size;
    const publiclyDisclosed = filtered.filter((d) => d.announcement?.toLowerCase() === "disclosed").length;
    const globalFunding = filtered.filter((d) => d.investmentSource === "Global").reduce((s, d) => s + d.amountUSD, 0);
    const localFunding = filtered.filter((d) => d.investmentSource === "Local").reduce((s, d) => s + d.amountUSD, 0);
    const earlyStageRounds = ["Grant", "Pre-Seed", "Seed", "Pre-Series A"];
    const earlyDeals = filtered.filter((d) => earlyStageRounds.includes(d.round));
    const earlyStageFunding = earlyDeals.reduce((s, d) => s + d.amountUSD, 0);
    const earlyStageDeals = earlyDeals.length;

    return {
      totalFunding,
      totalDeals,
      uniqueStartups,
      publiclyDisclosed,
      globalFunding,
      localFunding,
      earlyStageFunding,
      earlyStageDeals,
    };
  }, [deals, showBkash]);

  const fmtMn = (val: number) => {
    const mn = Math.round(val / 1_000_000);
    if (mn >= 1) return `$${mn.toLocaleString()} Mn`;
    if (val >= 1_000) return `$${Math.round(val / 1_000)}K`;
    return `$${Math.round(val)}`;
  };

  const kpis = [
    { label: "Total Funding (USD)", value: fmtMn(stats.totalFunding) },
    { label: "Total Deal Count", value: stats.totalDeals.toLocaleString() },
    { label: "Unique Startups Funded", value: stats.uniqueStartups.toLocaleString() },
    { label: "Publicly Disclosed Deals", value: stats.publiclyDisclosed.toLocaleString() },
    { label: "Global Funding (USD)", value: fmtMn(stats.globalFunding) },
    { label: "Local Funding (USD)", value: fmtMn(stats.localFunding) },
    { label: "Early-Stage* Funding (USD)", value: fmtMn(stats.earlyStageFunding) },
    { label: "Early-Stage* Deals", value: stats.earlyStageDeals.toLocaleString() },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="dashboard-kpi-grid grid grid-cols-2 gap-1.5 sm:gap-2 flex-1">
        {kpis.map((kpi, i) => {
          const isHovered = hoveredIndex === i;
          const hoverColor = '#bbf2ff';
          return (
            <div
              key={i}
              className="dash-kpi flex flex-col items-center justify-center gap-2 p-2 sm:gap-4 sm:p-3 text-center"
              style={{
                transition: 'transform 0.2s ease-out, color 0.2s ease-out, box-shadow 0.2s ease-out',
                cursor: 'pointer',
                transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                boxShadow: isHovered
                  ? `inset 0 0 0 2px ${hoverColor}`
                  : 'inset 0 0 0 1px #073763',
                borderRadius: 8,
                minHeight: 68,
              }}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <span className="dash-kpi-label leading-tight" style={{ fontSize: 'clamp(0.58rem, 2.15vw, 0.8rem)', color: isHovered ? hoverColor : undefined, transition: 'color 0.2s' }}>{kpi.label}</span>
              <span className="dash-kpi-value whitespace-nowrap" style={{ fontSize: 'clamp(1rem, 4.7vw, 1.625rem)', fontWeight: 700, color: isHovered ? hoverColor : undefined, transition: 'color 0.2s' }}>{kpi.value}</span>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground mt-2">*Grant, Pre-Seed, Seed, and Pre-Series A Rounds</p>
    </div>
  );
}
