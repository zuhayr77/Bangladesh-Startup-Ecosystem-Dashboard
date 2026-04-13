import { useState, useMemo, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useSheetData, useAFAnalysis, getUniqueValues } from "@/hooks/useSheetData";
import { useChartHover } from "@/hooks/useChartHover";
import { FilterDropdown } from "@/components/dashboard/FilterDropdown";
import { KPICards } from "@/components/dashboard/KPICards";
import { FundingBarChart } from "@/components/dashboard/FundingBarChart";
import { InvestmentSourceSection } from "@/components/dashboard/InvestmentSourceSection";
import { TrendGrowthSection } from "@/components/dashboard/TrendGrowthSection";
import { PortfolioAnalysis } from "@/components/dashboard/PortfolioAnalysis";
import { SegmentedStackedChart } from "@/components/dashboard/SegmentedStackedChart";
import { SectorTreemap } from "@/components/dashboard/SectorTreemap";
import { AFAnalysisCharts } from "@/components/dashboard/AFAnalysisCharts";
import { CompanyInvestorSection } from "@/components/dashboard/CompanyInvestorSection";
import { RoundSectorDeepDive } from "@/components/dashboard/RoundSectorDeepDive";
import { FundingFlowChart } from "@/components/dashboard/FundingFlowChart";

const Index = () => {
  const { data: allDeals, isLoading, error } = useSheetData();
  const { data: afData } = useAFAnalysis();
  const location = useLocation();
  useChartHover();

  const [yearFilter, setYearFilter] = useState<string[]>([]);
  const [quarterFilter, setQuarterFilter] = useState<string[]>([]);
  const [sectorFilter, setSectorFilter] = useState<string[]>([]);
  const [roundFilter, setRoundFilter] = useState<string[]>([]);
  const [sourceFilter, setSourceFilter] = useState<string[]>([]);
  const [investorTypeFilter, setInvestorTypeFilter] = useState<string[]>([]);
  const [showBkash, setShowBkash] = useState(true);

  useEffect(() => {
    const state = location.state as { scrollToSection?: string } | null;
    if (state?.scrollToSection) {
      setTimeout(() => {
        document.getElementById(state.scrollToSection!)?.scrollIntoView({ behavior: 'smooth' });
      }, 300);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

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
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4 mb-4">
          <FundingBarChart deals={filteredDeals} showBkash={showBkash} />
          <div>
            <KPICards deals={filteredDeals} showBkash={showBkash} />
            <label
              className="dash-bkash-btn mt-3 group"
              style={{ background: '#bbf2ff', color: '#073763', border: 'none', transition: 'all 0.2s' }}
              onMouseEnter={(e) => {
                const label = e.currentTarget;
                label.style.color = '#ffffff';
                const checkbox = label.querySelector('input');
                if (checkbox) { checkbox.style.outline = '2px solid white'; checkbox.style.outlineOffset = '1px'; }
              }}
              onMouseLeave={(e) => {
                const label = e.currentTarget;
                label.style.color = '#073763';
                const checkbox = label.querySelector('input');
                if (checkbox) { checkbox.style.outline = 'none'; }
              }}
            >
              <input
                type="checkbox"
                checked={showBkash}
                onChange={(e) => setShowBkash(e.target.checked)}
                style={{ accentColor: '#073763' }}
              />
              <span>bKash-SoftBank Deal</span>
            </label>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-8">
          <InvestmentSourceSection deals={filteredDeals} showBkash={showBkash} />
          <SectorTreemap deals={filteredDeals} showBkash={showBkash} />

          {/* Venture Capital Overview */}
          {afData && <AFAnalysisCharts data={afData} />}

          {/* Trends & Growth */}
          <div>
            <h2 className="dash-section-title mb-4">Trends & Growth</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              <TrendGrowthSection deals={filteredDeals} showBkash={showBkash} />
              <RoundSectorDeepDive deals={filteredDeals} showBkash={showBkash} />
            </div>
          </div>

          {/* Funding Composition — Funding by Stage */}
          <div>
            <h2 className="dash-section-title mb-4">Funding Composition</h2>
            <SegmentedStackedChart deals={filteredDeals} showBkash={showBkash} />
          </div>

          <CompanyInvestorSection deals={filteredDeals} showBkash={showBkash} />
          <FundingFlowChart deals={filteredDeals} showBkash={showBkash} />
          <PortfolioAnalysis deals={filteredDeals} showBkash={showBkash} />
        </div>

        {/* Data Source Note */}
        <div className="mt-8 pt-4" style={{ borderTop: '1px solid #e0e8f0' }}>
          <p className="text-xs text-center" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>
            Data sourced from{' '}
            <a
              href="https://docs.google.com/spreadsheets/d/1GlU3H3Mj5cwzwsIAlN7pTfgcAEFw-_2gxb_s1gty9JM/edit"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#2E6EB5', textDecoration: 'underline' }}
            >
              LightCastle Partners Data
            </a>
            {' '}· Auto-refreshes every 5 minutes
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;
