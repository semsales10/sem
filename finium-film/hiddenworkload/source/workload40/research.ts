// Research shown in "The Hidden Workload of Personal Finance" (40 s).
// Supplied by the client from Finium's earlier market research. NOT yet checked against the original reports.
// Approval of the research-backed release is BLOCKED while VERIFIED is false: every statistic shows a
// "Verification pending" tag. Set to true only after each item in the verification manifest is confirmed.
export const VERIFIED = false;

export type Stat = { id: string; value: number; claim: string; footer: string; population: string; url: string };
export const STATS: Record<"debt" | "unexpected" | "bills", Stat> = {
  debt: {
    id: "finra-nfcs-2024-two-debt-types", value: 51,
    claim: "of adults had at least two measured types of debt.",
    footer: "FINRA Foundation · 2024 National Financial Capability Study",
    population: "adults", url: "https://www.finrafoundation.org/nfcs",
  },
  unexpected: {
    id: "fed-shed-2025-unexpected-expense", value: 59,
    claim: "experienced a major unexpected expense in the preceding year.",
    footer: "Federal Reserve · 2025 SHED",
    population: "U.S. adults", url: "https://www.federalreserve.gov/consumerscommunities/shed.htm",
  },
  bills: {
    id: "fed-shed-2025-bills-not-paid", value: 16,
    claim: "did not pay all their bills in the previous month.",
    footer: "Federal Reserve · 2025 SHED",
    population: "U.S. adults", url: "https://www.federalreserve.gov/consumerscommunities/shed.htm",
  },
};
/** Supplied as supporting research; not shown on screen (see manifest). */
export const SUPPORTING = [
  { value: 77, claim: "had at least one of the six debt types measured", source: "FINRA Foundation, 2024 NFCS" },
  { value: 44, claim: "reported no difficulty covering expenses and bills", source: "FINRA Foundation, 2024 NFCS" },
  { value: 30, claim: "experienced an unexpected vehicle repair or replacement expense", source: "Federal Reserve, 2025 SHED" },
];
Object.values(STATS).forEach((s) => { if (!Number.isInteger(s.value) || s.value < 0 || s.value > 100) throw new Error(`${s.id}: matrix needs an integer percentage`); });
