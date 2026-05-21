import { useState, useMemo, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { useSheetData, useAFAnalysis, getUniqueValues } from "@/hooks/useSheetData";
import { useChartHover } from "@/hooks/useChartHover";
import { FilterDropdown } from "@/components/dashboard/FilterDropdown";
import { KPICards } from "@/components/dashboard/KPICards";
import { FundingBarChart } from "@/components/dashboard/FundingBarChart";
import { InvestorTypeBreakdown } from "@/components/dashboard/InvestmentSourceSection";
import { TrendGrowthSection } from "@/components/dashboard/TrendGrowthSection";
import { PortfolioAnalysis } from "@/components/dashboard/PortfolioAnalysis";
import { SegmentedStackedChart } from "@/components/dashboard/SegmentedStackedChart";
import { SectorTreemap } from "@/components/dashboard/SectorTreemap";
import { VCStagesPie } from "@/components/dashboard/AFAnalysisCharts";
import { CompanyInvestorSection } from "@/components/dashboard/CompanyInvestorSection";
import { RoundSectorDeepDive } from "@/components/dashboard/RoundSectorDeepDive";
import { FundingFlowChart } from "@/components/dashboard/FundingFlowChart";
import { DashboardFooter } from "@/components/dashboard/DashboardFooter";
import { Eye, EyeOff } from "lucide-react";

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
  const [showCompanies, setShowCompanies] = useState(false);
  const showBkash = true;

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
      <div className="dashboard-shell max-w-[1400px] mx-auto px-3 sm:px-4 py-6">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold font-display text-foreground">
            Bangladesh Startup Ecosystem: Funding Landscape
          </h1>
          <p className="text-xs text-muted-foreground mt-1.5 tracking-widest uppercase font-body">
            Interactive Analysis · 2010 – 2026 · All figures in USD
          </p>
        </div>

        {/* Filters */}
        <div className="dashboard-filter-bar flex flex-wrap items-center justify-center gap-2 mb-6">
          <FilterDropdown label="Year" options={filterOptions.years} selected={yearFilter} onChange={setYearFilter} />
          <FilterDropdown label="Quarter" options={filterOptions.quarters} selected={quarterFilter} onChange={setQuarterFilter} />
          <FilterDropdown label="Sector" options={filterOptions.sectors} selected={sectorFilter} onChange={setSectorFilter} />
          <FilterDropdown label="Round" options={filterOptions.rounds} selected={roundFilter} onChange={setRoundFilter} />
          <FilterDropdown label="Source" options={filterOptions.sources} selected={sourceFilter} onChange={setSourceFilter} />
          <FilterDropdown label="Investor Type" options={filterOptions.investorTypes} selected={investorTypeFilter} onChange={setInvestorTypeFilter} />
        </div>

        {/* Main Chart + KPIs */}
        <div className="dashboard-grid grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4 mb-4">
          <FundingBarChart deals={filteredDeals} />
          <KPICards deals={filteredDeals} showBkash={showBkash} />
        </div>

        {/* Sections */}
        <div className="space-y-8">
          {/* Investor Type Breakdown + VC stages pie */}
          <div>
            <h2 className="dash-section-title mb-4">Investment Source Analysis</h2>
            <div className="dashboard-grid grid grid-cols-1 gap-4 lg:grid-cols-2">
              <InvestorTypeBreakdown deals={filteredDeals} showBkash={showBkash} />
              {afData && <VCStagesPie data={afData} />}
            </div>
          </div>

          <div className="no-hover-outline">
            <SectorTreemap deals={filteredDeals} showBkash={showBkash} />
          </div>

          <FundingFlowChart deals={filteredDeals} showBkash={showBkash} />

          {/* Funding Composition — Funding by Stage */}
          <div>
            <h2 className="dash-section-title mb-4">Funding Composition</h2>
            <SegmentedStackedChart deals={filteredDeals} showBkash={showBkash} />
          </div>

          <CompanyInvestorSection deals={filteredDeals} showBkash={showBkash} />
          <PortfolioAnalysis deals={filteredDeals} showBkash={showBkash} />

          {/* Trends & Growth — moved to bottom */}
          <div className="no-hover-outline">
            <h2 className="dash-section-title mb-4">Trends & Growth</h2>
             <div className="dashboard-grid grid grid-cols-1 gap-4 lg:grid-cols-2 mb-4">
              <TrendGrowthSection deals={filteredDeals} showBkash={showBkash} />
              <RoundSectorDeepDive deals={filteredDeals} showBkash={showBkash} />
            </div>
          </div>

          {/* All Companies A-Z */}
          {allDeals && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="dash-section-title mb-0">All Companies</h2>
                <button
                  onClick={() => setShowCompanies(v => !v)}
                  className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md border hover:bg-gray-50 transition-colors"
                  style={{ color: '#073763', borderColor: '#e0e8f0', fontFamily: 'Lato' }}
                >
                  {showCompanies ? <EyeOff size={14} /> : <Eye size={14} />}
                  {showCompanies ? 'Hide' : 'Show'}
                </button>
              </div>
              {showCompanies && (() => {
                const companyNames = [...new Set(allDeals.map(d => d.company).filter(Boolean))].sort((a, b) => a.localeCompare(b));
                return (
                  <div className="bg-white rounded-lg border p-4" style={{ borderColor: '#e0e8f0' }}>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {companyNames.map(name => (
                        <Link
                          key={name}
                          to={`/company/${encodeURIComponent(name)}`}
                          className="text-sm hover:underline"
                          style={{ color: '#073763', fontFamily: 'Lato' }}
                        >
                          {name}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
      <DashboardFooter />
    </div>
  );
};

export default Index;
