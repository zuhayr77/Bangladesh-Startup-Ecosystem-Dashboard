import { useQuery } from "@tanstack/react-query";

export interface Deal {
  dealId: string;
  company: string;
  year: string;
  quarter: string;
  date: string;
  sector: string;
  secondarySector: string;
  focus: string;
  announcement: string;
  amountUSD: number;
  round: string;
  investmentSource: string;
  investorType: string;
  leadInvestor: string;
  investors: string;
  source: string;
  percentageOfTotal: number;
  amountModified: number;
  bkash: boolean;
  bkash2: string;
  fundingStatus: string;
  stage: string;
}

function parseCSVFields(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let j = 0; j < line.length; j++) {
    const ch = line[j];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

const parseNum = (s: string) => {
  const cleaned = s.replace(/[,"]/g, "");
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
};

function parseCSV(csv: string): Deal[] {
  const lines = csv.split("\n");
  const deals: Deal[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const fields = parseCSVFields(line);
    if (fields.length < 20) continue;

    deals.push({
      dealId: fields[0],
      company: fields[1],
      year: fields[2],
      quarter: fields[3],
      date: fields[4],
      sector: fields[5],
      secondarySector: fields[6],
      focus: fields[7],
      announcement: fields[8],
      amountUSD: parseNum(fields[9]),
      round: fields[10],
      investmentSource: fields[11],
      investorType: fields[12],
      leadInvestor: fields[13],
      investors: fields[14],
      source: fields[15],
      percentageOfTotal: parseNum(fields[16]),
      amountModified: parseNum(fields[17]),
      bkash: fields[18] === "TRUE",
      bkash2: fields[19],
      fundingStatus: fields[20] || "",
      stage: fields[21] || "",
    });
  }

  return deals;
}

// AF-Analysis parsed data types
export interface AFYearlySummary {
  year: string;
  fundingRaised: number;
  totalDeals: number;
  pctChangeInvestments: string;
  pctChangeDeals: string;
}

export interface AFSectorSummary {
  sector: string;
  fundingRaised: number;
  totalDeals: number;
  vcInvestments: number;
  vcPct: string;
  otherPct: string;
}

export interface AFRoundSummary {
  round: string;
  fundingRaised: number;
  totalDeals: number;
  pctOfTotal: string;
  vcInvestments: number;
  vcPctRounds: string;
}

export interface AFInvestorType {
  investorType: string;
  fundingRaised: number;
  totalDeals: number;
}

export interface AFVCSector {
  sector: string;
  vcInvestments: number;
  totalDeals: number;
}

export interface AFOtherSector {
  sector: string;
  otherInvestments: number;
  totalDeals: number;
}

export interface AFAnalysisData {
  yearly: AFYearlySummary[];
  sectors: AFSectorSummary[];
  rounds: AFRoundSummary[];
  investorTypes: AFInvestorType[];
  vcSectors: AFVCSector[];
  otherSectors: AFOtherSector[];
}

function parseAFAnalysis(csv: string): AFAnalysisData {
  const lines = csv.split("\n");
  const yearly: AFYearlySummary[] = [];
  const sectors: AFSectorSummary[] = [];
  const rounds: AFRoundSummary[] = [];
  const investorTypes: AFInvestorType[] = [];
  const vcSectors: AFVCSector[] = [];
  const otherSectors: AFOtherSector[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const f = parseCSVFields(line);

    // Yearly summary (cols 0-4)
    if (f[0] && /^\d{4}$/.test(f[0])) {
      yearly.push({
        year: f[0],
        fundingRaised: parseNum(f[1]),
        totalDeals: parseNum(f[2]),
        pctChangeInvestments: f[3] || "",
        pctChangeDeals: f[4] || "",
      });
    }

    // Sector summary (cols 12-18)
    if (f[12] && f[12] !== "" && f[12] !== "Grand Total") {
      const funding = parseNum(f[13]);
      if (funding > 0) {
        sectors.push({
          sector: f[12],
          fundingRaised: funding,
          totalDeals: parseNum(f[14]),
          vcInvestments: parseNum(f[15]),
          vcPct: f[16] || "",
          otherPct: f[17] || "",
        });
      }
    }

    // Round summary (cols 27-33)
    if (f[27] && f[27] !== "" && f[27] !== "Grand Total" && !f[27].includes("Stage") && !f[27].includes("Early") && !f[27].includes("Late") && !f[27].includes("Pre-Seed/Seed") && !f[27].includes("Series B ")) {
      const funding = parseNum(f[28]);
      if (funding > 0) {
        rounds.push({
          round: f[27],
          fundingRaised: funding,
          totalDeals: parseNum(f[29]),
          pctOfTotal: f[30] || "",
          vcInvestments: parseNum(f[31]),
          vcPctRounds: f[32] || "",
        });
      }
    }

    // Investor type (cols 34-36)
    if (f[34] && f[34] !== "" && f[34] !== "Grand Total") {
      const funding = parseNum(f[35]);
      if (funding > 0) {
        investorTypes.push({
          investorType: f[34],
          fundingRaised: funding,
          totalDeals: parseNum(f[36]),
        });
      }
    }

    // VC Investments x Sectors (cols 38-40)
    if (f[38] && f[38] !== "" && f[38] !== "Grand Total") {
      const vc = parseNum(f[39]);
      if (vc > 0) {
        vcSectors.push({
          sector: f[38],
          vcInvestments: vc,
          totalDeals: parseNum(f[40]),
        });
      }
    }

    // Other Investors x Sectors (cols 42-44)
    if (f[42] && f[42] !== "" && f[42] !== "Grand Total") {
      const other = parseNum(f[43]);
      if (other > 0) {
        otherSectors.push({
          sector: f[42],
          otherInvestments: other,
          totalDeals: parseNum(f[44]),
        });
      }
    }
  }

  return { yearly, sectors, rounds, investorTypes, vcSectors, otherSectors };
}

const SHEET_ID = "1GlU3H3Mj5cwzwsIAlN7pTfgcAEFw-_2gxb_s1gty9JM";
const SHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv`;
const AF_ANALYSIS_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=Copy%20of%20AF-Analysis`;
const SHEET17_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=Copy%20of%20Sheet%2017`;

async function fetchSheetData(): Promise<Deal[]> {
  const res = await fetch(SHEET_CSV_URL);
  if (!res.ok) throw new Error("Failed to fetch sheet data");
  const text = await res.text();
  return parseCSV(text);
}

async function fetchAFAnalysis(): Promise<AFAnalysisData> {
  const res = await fetch(AF_ANALYSIS_URL);
  if (!res.ok) throw new Error("Failed to fetch AF-Analysis data");
  const text = await res.text();
  return parseAFAnalysis(text);
}

async function fetchSheet17(): Promise<Deal[]> {
  const res = await fetch(SHEET17_URL);
  if (!res.ok) throw new Error("Failed to fetch Sheet 17 data");
  const text = await res.text();
  return parseCSV(text);
}

export function useSheetData() {
  return useQuery({
    queryKey: ["sheet-data"],
    queryFn: fetchSheetData,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  });
}

export function useAFAnalysis() {
  return useQuery({
    queryKey: ["af-analysis"],
    queryFn: fetchAFAnalysis,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  });
}

export function useSheet17() {
  return useQuery({
    queryKey: ["sheet-17"],
    queryFn: fetchSheet17,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  });
}

// Utility functions
export function formatUSD(val: number): string {
  if (val == null || isNaN(val)) return "$0";
  if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(val >= 10_000_000_000 ? 0 : 1)}B`;
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(val >= 100_000_000 ? 0 : 1)}M`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}K`;
  return `$${val.toFixed(0)}`;
}

export function formatUSDFull(val: number): string {
  if (val == null || isNaN(val)) return "$0";
  if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(1)}B`;
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}K`;
  return `$${val.toFixed(0)}`;
}

export function getUniqueValues(deals: Deal[], field: keyof Deal): string[] {
  return [...new Set(deals.map((d) => String(d[field])).filter(Boolean))].sort();
}

export function getUniqueYears(deals: Deal[]): string[] {
  return [...new Set(deals.map((d) => d.year).filter(Boolean))].sort();
}
