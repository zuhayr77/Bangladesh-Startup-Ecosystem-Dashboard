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

function parseCSV(csv: string): Deal[] {
  const lines = csv.split("\n");
  const deals: Deal[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Parse CSV handling quoted fields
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

    if (fields.length < 22) continue;

    const parseNum = (s: string) => {
      const cleaned = s.replace(/[,"]/g, "");
      const n = parseFloat(cleaned);
      return isNaN(n) ? 0 : n;
    };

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
      fundingStatus: fields[20],
      stage: fields[21],
    });
  }

  return deals;
}

const SHEET_CSV_URL =
  "https://docs.google.com/spreadsheets/d/1-rKNQmOxkqGuF5HzjNY4PHImK81hSIe0oZU7ZwE8VXs/export?format=csv";

async function fetchSheetData(): Promise<Deal[]> {
  const res = await fetch(SHEET_CSV_URL);
  if (!res.ok) throw new Error("Failed to fetch sheet data");
  const text = await res.text();
  return parseCSV(text);
}

export function useSheetData() {
  return useQuery({
    queryKey: ["sheet-data"],
    queryFn: fetchSheetData,
    staleTime: 5 * 60 * 1000, // 5 min
    refetchInterval: 5 * 60 * 1000,
  });
}

// Utility functions for data processing
export function formatUSD(val: number): string {
  if (val >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(val >= 10_000_000_000 ? 0 : 1)}bn`;
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(val >= 100_000_000 ? 0 : 1)}m`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}k`;
  return `$${val.toFixed(0)}`;
}

export function formatUSDFull(val: number): string {
  if (val >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(1)}bn`;
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}m`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}k`;
  return `$${val.toFixed(0)}`;
}

export function getUniqueValues(deals: Deal[], field: keyof Deal): string[] {
  return [...new Set(deals.map((d) => String(d[field])).filter(Boolean))].sort();
}

export function getUniqueYears(deals: Deal[]): string[] {
  return [...new Set(deals.map((d) => d.year).filter(Boolean))].sort();
}
