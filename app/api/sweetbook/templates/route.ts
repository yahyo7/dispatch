import { sweetbookFetch } from "@/lib/sweetbook";
import { apiResponse } from "@/lib/utils";
import { BLESSED_TEMPLATES } from "@/lib/sweetbook-blessed-templates";

// ---------------------------------------------------------------
// GET /api/sweetbook/templates
//
// Returns the curated list of blessed Sweetbook templates that
// Dispatch knows how to render. Each entry is enriched with a live
// thumbnail fetched from Sweetbook so the picker can show real
// preview images.
//
// We deliberately do NOT list every public Sweetbook template here.
// Most public templates are domain-specific (school diaries, kids
// photobooks) and use parameter slot names Dispatch can't fill.
// The blessed registry is the single source of truth for what
// renders correctly — see lib/sweetbook-blessed-templates.ts
// ---------------------------------------------------------------

export type TemplateListItem = {
  uid: string;
  name: string;
  description: string;
  templateKind: "cover" | "content";
  bookSpecUid: string;
  bookSpecName: string;
  thumbnailUrl: string | null;
};

async function fetchThumbnail(uid: string): Promise<string | null> {
  for (const path of [`/Templates/${uid}`, `/templates/${uid}`]) {
    try {
      const raw = (await sweetbookFetch(path)) as Record<string, unknown>;
      const body = ((raw?.data as Record<string, unknown>) || raw) as Record<
        string,
        unknown
      >;
      const thumbnails = body.thumbnails as
        | Record<string, string>
        | undefined;
      const direct =
        thumbnails?.layout ||
        thumbnails?.preview ||
        (body.thumbnailUrl as string | undefined) ||
        (body.previewUrl as string | undefined);
      if (typeof direct === "string" && direct.startsWith("http")) {
        return direct;
      }
    } catch {
      /* try next variant */
    }
  }
  return null;
}

export async function GET() {
  // Fetch thumbnails for all blessed templates in parallel.
  const enriched: TemplateListItem[] = await Promise.all(
    BLESSED_TEMPLATES.map(async (t) => ({
      uid: t.uid,
      name: t.name,
      description: t.description,
      templateKind: t.kind,
      bookSpecUid: t.bookSpecUid,
      bookSpecName: t.bookSpecName,
      thumbnailUrl: await fetchThumbnail(t.uid),
    }))
  );

  return apiResponse({ templates: enriched });
}
