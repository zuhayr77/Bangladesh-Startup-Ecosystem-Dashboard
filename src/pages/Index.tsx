import { useState, useMemo, useCallback } from "react";
import { useSheetData, getUniqueValues, Deal } from "@/hooks/useSheetData";
import { FilterDropdown } from "@/components/dashboard/FilterDropdown";
import { KPICards } from "@/components/dashboard/KPICards";
import { FundingBarChart } from "@/components/dashboard/FundingBarChart";
import { InvestmentSourceSection } from "@/components/dashboard/InvestmentSourceSection";
import { SectorRoundSection } from "@/components/dashboard/SectorRoundSection";
import { TrendGrowthSection } from "@/components/dashboard/TrendGrowthSection";
import { MarketStructureSection } from "@/components/dashboard/MarketStructureSection";
import { CompanyInvestorSection } from "@/components/dashboard/CompanyInvestorSection";
import { RoundSectorDeepDive } from "@/components/dashboard/RoundSectorDeepDive";
import { PortfolioAnalysis } from "@/components/dashboard/PortfolioAnalysis";
import { CumulativeFundingChart } from "@/components/dashboard/CumulativeFundingChart";
import { SegmentedStackedChart } from "@/components/dashboard/SegmentedStackedChart";
import { AverageDealSizeChart } from "@/components/dashboard/AverageDealSizeChart";
import { Download } from "lucide-react";

const Index = () => {
  const { data: allDeals, isLoading, error } = useSheetData();

  const [yearFilter, setYearFilter] = useState<string[]>([]);
  const [quarterFilter, setQuarterFilter] = useState<string[]>([]);
  const [sectorFilter, setSectorFilter] = useState<string[]>([]);
  const [roundFilter, setRoundFilter] = useState<string[]>([]);
  const [sourceFilter, setSourceFilter] = useState<string[]>([]);
  const [investorTypeFilter, setInvestorTypeFilter] = useState<string[]>([]);
  const [showBkash, setShowBkash] = useState(false);

  const filterOptions = useMemo(() => {
    if (!allDeals) return { years: [], quarters: [], sectors: [], rounds: [], sources: [], investorTypes: [] };
    return {
      years: getUniqueValues(allDeals, "year"),
      quarters: getUniqueValues(allDeals, "quarter"),
      sectors: getUniqueValues(allDeals, "sector"),
      rounds: getUniqueValues(allDeals, "round"),
      sources: getUniqueValues(allDeals, "investmentSource"),
      investorTypes: getUniqueValues(allDeals, "investorType"),
    };
  }, [allDeals]);

  const filteredDeals = useMemo(() => {
    if (!allDeals) return [];
    return allDeals.filter((d) => {
      if (yearFilter.length && !yearFilter.includes(d.year)) return false;
      if (quarterFilter.length && !quarterFilter.includes(d.quarter)) return false;
      if (sectorFilter.length && !sectorFilter.includes(d.sector)) return false;
      if (roundFilter.length && !roundFilter.includes(d.round)) return false;
      if (sourceFilter.length && !sourceFilter.includes(d.investmentSource)) return false;
      if (investorTypeFilter.length && !investorTypeFilter.includes(d.investorType)) return false;
      return true;
    });
  }, [allDeals, yearFilter, quarterFilter, sectorFilter, roundFilter, sourceFilter, investorTypeFilter]);

  const handleExportCSV = useCallback(() => {
    if (!filteredDeals.length) return;
    const headers = Object.keys(filteredDeals[0]).join(",");
    const rows = filteredDeals.map((d) => Object.values(d).join(",")).join("\n");
    const blob = new Blob([headers + "\n" + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "startup_funding_data.csv";
    a.click();
    URL.revokeObjectURL(url);
  }, [filteredDeals]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-body">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-destructive font-body">Failed to load data. Please refresh.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[1400px] mx-auto px-4 py-6">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold font-display text-foreground">
            Bangladesh Startup Ecosystem: <em>Funding Landscape</em>
          </h1>
          <p className="text-xs text-muted-foreground mt-1.5 tracking-widest uppercase font-body">
            Interactive Analysis · 2010 – 2025 · All figures in USD
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          <FilterDropdown label="Year" options={filterOptions.years} selected={yearFilter} onChange={setYearFilter} />
          <FilterDropdown label="Quarter" options={filterOptions.quarters} selected={quarterFilter} onChange={setQuarterFilter} />
          <FilterDropdown label="Sector" options={filterOptions.sectors} selected={sectorFilter} onChange={setSectorFilter} />
          <FilterDropdown label="Round" options={filterOptions.rounds} selected={roundFilter} onChange={setRoundFilter} />
          <FilterDropdown label="Source" options={filterOptions.sources} selected={sourceFilter} onChange={setSourceFilter} />
          <FilterDropdown label="Investor Type" options={filterOptions.investorTypes} selected={investorTypeFilter} onChange={setInvestorTypeFilter} />
        </div>

        {/* Main Chart + KPIs */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4 mb-4">
          <FundingBarChart deals={filteredDeals} showBkash={showBkash} />
          <div>
            <KPICards deals={filteredDeals} showBkash={showBkash} />
            {/* bKash toggle */}
            <label className="dash-bkash-btn mt-3">
              <input
                type="checkbox"
                checked={showBkash}
                onChange={(e) => setShowBkash(e.target.checked)}
              />
              <span>bKash-SoftBank Deal</span>
            </label>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-8">
          <InvestmentSourceSection deals={filteredDeals} showBkash={showBkash} />
          <SectorRoundSection deals={filteredDeals} showBkash={showBkash} />
          <TrendGrowthSection deals={filteredDeals} showBkash={showBkash} />
          
          {/* New analytical charts */}
          <div>
            <h2 className="dash-section-title mb-4">Funding Composition & Deal Metrics</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <SegmentedStackedChart deals={filteredDeals} showBkash={showBkash} />
              <CumulativeFundingChart deals={filteredDeals} showBkash={showBkash} />
            </div>
            <div className="mt-4">
              <AverageDealSizeChart deals={filteredDeals} showBkash={showBkash} />
            </div>
          </div>

          <MarketStructureSection deals={filteredDeals} showBkash={showBkash} />
          <CompanyInvestorSection deals={filteredDeals} showBkash={showBkash} />
          <RoundSectorDeepDive deals={filteredDeals} showBkash={showBkash} />
          <PortfolioAnalysis deals={filteredDeals} showBkash={showBkash} />
        </div>
      </div>
    </div>
  );
};

export default Index;
