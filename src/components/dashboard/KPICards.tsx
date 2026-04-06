import { Deal, formatUSD } from "@/hooks/useSheetData";
import { useMemo } from "react";

interface KPICardsProps {
  deals: Deal[];
  showBkash: boolean;
}

export function KPICards({ deals, showBkash }: KPICardsProps) {
  const stats = useMemo(() => {
    const filtered = showBkash ? deals : deals.filter((d) => !d.bkash);

    const totalFunding = filtered.reduce((s, d) => s + d.amountUSD, 0);
    const totalDeals = filtered.length;
    const uniqueStartups = new Set(filtered.map((d) => d.company)).size;
    // Publicly disclosed = announcement field is "Disclosed" (case-insensitive)
    const publiclyDisclosed = filtered.filter((d) => d.announcement?.toLowerCase() === "disclosed").length;
    const globalFunding = filtered.filter((d) => d.investmentSource === "Global").reduce((s, d) => s + d.amountUSD, 0);
    const localFunding = filtered.filter((d) => d.investmentSource === "Local").reduce((s, d) => s + d.amountUSD, 0);
    const earlyStageRounds = ["Grant", "Pre-Seed", "Seed"];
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

  // Format KPI values — round to whole Mn, no decimals
  const fmtMn = (val: number) => {
    const mn = Math.round(val / 1_000_000);
    if (mn >= 1) return `$${mn.toLocaleString()} Mn`;
    if (val >= 1_000) return `$${Math.round(val / 1_000)}K`;
    return `$${Math.round(val)}`;
  };

  const kpis = [
    { label: "Total Funding\n(USD)", value: fmtMn(stats.totalFunding) },
    { label: "Total Deal\nCount", value: stats.totalDeals.toLocaleString() },
    { label: "Unique\nStartups\nFunded", value: stats.uniqueStartups.toLocaleString() },
    { label: "Publicly\nDisclosed\nDeals", value: stats.publiclyDisclosed.toLocaleString() },
    { label: "Global Funding\n(USD)", value: fmtMn(stats.globalFunding) },
    { label: "Local Funding\n(USD)", value: fmtMn(stats.localFunding) },
    { label: "Early-Stage*\nFunding (USD)", value: fmtMn(stats.earlyStageFunding) },
    { label: "Early-Stage*\nDeals", value: stats.earlyStageDeals.toLocaleString() },
  ];

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {kpis.map((kpi, i) => (
          <div key={i} className="dash-kpi">
            <span className="dash-kpi-label whitespace-pre-line">{kpi.label}</span>
            <span className="dash-kpi-value">{kpi.value}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-2">*Grant, Pre-Seed, and Seed Rounds</p>
    </div>
  );
}
