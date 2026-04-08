import { sweetbookFetch } from "@/lib/sweetbook";
import { apiResponse, apiError } from "@/lib/utils";

// GET /api/sweetbook/templates/:uid
//
// Returns the full schema (parameters list) for a single template.
// Sweetbook's listing endpoint omits `parameters`, so we need to fetch
// each template individually to know which slots it requires.

export type TemplateParam = {
  key: string;
  type: string; // "string" | "image" | "number" | ...
  required: boolean;
  label?: string | null;
};

export type TemplateSchema = {
  uid: string;
  name: string;
  templateKind: string;
  bookSpecUid: string;
  parameters: TemplateParam[];
};

type RawParam = {
  key?: string;
  name?: string;
  type?: string;
  paramType?: string;
  isRequired?: boolean;
  required?: boolean;
  label?: string;
  description?: string;
};

function normalizeParams(raw: unknown): TemplateParam[] {
  if (!Array.isArray(raw)) return [];
  return (raw as RawParam[]).map((p) => ({
    key: p.key || p.name || "",
    type: (p.type || p.paramType || "string").toLowerCase(),
    required: !!(p.isRequired ?? p.required ?? false),
    label: p.label || p.description || null,
  }));
}

function unwrap(json: unknown): Record<string, unknown> {
  if (!json || typeof json !== "object") return {};
  const o = json as Record<string, unknown>;
  if (o.data && typeof o.data === "object") return o.data as Record<string, unknown>;
  return o;
}

export async function GET(
  _req: Request,
  { params }: { params: { uid: string } }
) {
  const uid = params.uid;
  if (!uid) return apiError("uid required", 400);

  const tries = [`/Templates/${uid}`, `/templates/${uid}`];
  let lastErr: unknown = null;
  for (const p of tries) {
    try {
      const raw = await sweetbookFetch(p);
      const t = unwrap(raw);
      const schema: TemplateSchema = {
        uid: (t.templateUid as string) || (t.uid as string) || uid,
        name: (t.templateName as string) || (t.name as string) || "Untitled",
        templateKind: ((t.templateKind as string) || (t.kind as string) || "").toLowerCase(),
        bookSpecUid: (t.bookSpecUid as string) || "",
        parameters: normalizeParams(t.parameters),
      };
      return apiResponse(schema);
    } catch (e) {
      lastErr = e;
    }
  }
  return apiError(
    `Template schema fetch failed: ${(lastErr as Error)?.message}`,
    502
  );
}
