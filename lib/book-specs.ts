// Fallback book specs used when sandbox API is unreachable.
// Keys match Sweetbook canonical bookSpecUid values from PRD.
export type BookSpec = {
  uid: string;
  name: string;
  format: string;
  minPages: number;
  maxPages: number;
  description: string;
};

export const FALLBACK_SPECS: BookSpec[] = [
  {
    uid: "PHOTOBOOK_A4_SC",
    name: "A4 Softcover",
    format: "210 × 297 mm",
    minPages: 24,
    maxPages: 200,
    description: "Generous, magazine-sized pages. Great for long letters with lots of photos.",
  },
  {
    uid: "PHOTOBOOK_A5_SC",
    name: "A5 Softcover",
    format: "148 × 210 mm",
    minPages: 24,
    maxPages: 200,
    description: "Pocket-friendly. Perfect for shorter dispatches.",
  },
  // SQUAREBOOK_HC removed: no public content template in the sandbox is
  // fillable from Dispatch data (the only candidate requires pixel-coord
  // strings and decorative PNG uploads). Without a content preset,
  // finalize fails and orders can't be placed. Re-add once a blessed
  // content adapter exists in lib/sweetbook-blessed-templates.ts.
];

export function estimatePageCount(dispatchCount: number): number {
  // The blessed Diary Entry content templates render exactly one page
  // per dispatch (one photo + body text). Add 2 cover/front-matter
  // pages and round up to the next even number for 2-page binding.
  const base = 2 + dispatchCount;
  return base % 2 === 0 ? base : base + 1;
}

/**
 * Minimum dispatches needed to clear a spec's page floor, given the
 * blessed Diary Entry template (1 page per dispatch + 2 front-matter).
 */
export function minDispatchesForSpec(spec: BookSpec): number {
  return Math.max(1, spec.minPages - 2);
}
