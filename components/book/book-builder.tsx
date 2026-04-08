"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FALLBACK_SPECS,
  estimatePageCount,
  minDispatchesForSpec,
  BookSpec,
} from "@/lib/book-specs";
import { formatDate } from "@/lib/utils";

type DispatchLite = {
  id: string;
  title: string;
  location: string;
  createdAt: string;
  photoCount: number;
};

// Mirrors the shape returned by /api/sweetbook/templates (the
// blessed registry — see lib/sweetbook-blessed-templates.ts).
type Template = {
  uid: string;
  name: string;
  description: string;
  templateKind: "cover" | "content";
  bookSpecUid: string;
  bookSpecName: string;
  thumbnailUrl: string | null;
};

export function BookBuilder({ dispatches }: { dispatches: DispatchLite[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(
    new Set(dispatches.map((d) => d.id))
  );
  const [spec, setSpec] = useState<BookSpec>(FALLBACK_SPECS[0]);
  const [title, setTitle] = useState("Letters Home");
  const [submitting, setSubmitting] = useState(false);
  const [stage, setStage] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const [templates, setTemplates] = useState<Template[]>([]);
  const [templatesLoading, setTemplatesLoading] = useState(true);
  const [templatesError, setTemplatesError] = useState<string | null>(null);
  const [templateUid, setTemplateUid] = useState<string>("");

  // Fetch the blessed-template registry once. The endpoint returns a tiny
  // hand-curated list (currently just one template). No filtering, no
  // scanning, no compatibility scoring — every entry here is guaranteed
  // to render correctly because each one ships with a hand-written adapter
  // in lib/sweetbook-blessed-templates.ts.
  useEffect(() => {
    let cancelled = false;
    setTemplatesLoading(true);
    fetch(`/api/sweetbook/templates`)
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        if (!json.success) {
          setTemplatesError(json.error || "Failed to load templates");
          setTemplates([]);
          return;
        }
        setTemplates(json.data?.templates || []);
        setTemplatesError(null);
      })
      .catch((e) => {
        if (!cancelled) {
          setTemplatesError(e.message);
          setTemplates([]);
        }
      })
      .finally(() => {
        if (!cancelled) setTemplatesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Templates valid for the currently-selected book spec.
  const specTemplates = useMemo(
    () => templates.filter((t) => t.bookSpecUid === spec.uid),
    [templates, spec.uid]
  );

  // Auto-select the first template that matches the current spec.
  useEffect(() => {
    if (specTemplates.length === 0) {
      setTemplateUid("");
      return;
    }
    const stillValid = specTemplates.some((t) => t.uid === templateUid);
    if (!stillValid) setTemplateUid(specTemplates[0].uid);
  }, [specTemplates, templateUid]);

  const photoCount = useMemo(
    () =>
      dispatches
        .filter((d) => selected.has(d.id))
        .reduce((sum, d) => sum + d.photoCount, 0),
    [dispatches, selected]
  );

  const pageEstimate = estimatePageCount(selected.size);
  const minDispatches = minDispatchesForSpec(spec);
  const belowMin = pageEstimate < spec.minPages;
  const aboveMax = pageEstimate > spec.maxPages;
  const inRange = !belowMin && !aboveMax;

  const canPreview =
    !submitting &&
    selected.size > 0 &&
    title.trim().length > 0 &&
    templateUid.length > 0 &&
    inRange;

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleContinue() {
    if (selected.size === 0) {
      setError("Pick at least one dispatch.");
      return;
    }
    if (!title.trim()) {
      setError("Give your book a title.");
      return;
    }
    if (!templateUid) {
      setError("Choose a template.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      setStage("Saving your selection…");
      const res = await fetch("/api/book-projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          bookSpecUid: spec.uid,
          templateUid,
          dispatchIds: Array.from(selected),
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Failed to create project");
      const projectId = json.data.id;

      // Preview is a local galley render — no Sweetbook calls. The
      // orchestrator runs later, on the order page, when the user
      // clicks "Build Book on Sweetbook".
      router.push(`/book/preview?id=${projectId}`);
    } catch (e) {
      setError((e as Error).message);
      setSubmitting(false);
      setStage("");
    }
  }

  if (dispatches.length === 0) {
    return (
      <Card>
        <p className="text-brown-700">
          You don&apos;t have any dispatches yet. Write one first.
        </p>
      </Card>
    );
  }

  const selectedTemplate = templates.find((t) => t.uid === templateUid);

  return (
    <div className="space-y-14">
      {/* Step 1: dispatches */}
      <section>
        <div className="flex items-baseline gap-3 mb-5">
          <span className="font-display text-2xl text-brown-300 tabular-nums">
            01
          </span>
          <h2 className="font-display text-2xl text-brown-900">
            Choose your letters
          </h2>
        </div>
        <div className="border-t border-brown-200 divide-y divide-brown-200">
          {dispatches.map((d) => (
            <label
              key={d.id}
              className="flex items-center gap-4 py-4 hover:bg-cream-100/60 cursor-pointer px-2 -mx-2 transition-colors"
            >
              <input
                type="checkbox"
                checked={selected.has(d.id)}
                onChange={() => toggle(d.id)}
                className="w-4 h-4 accent-olive-700"
              />
              <div className="flex-1">
                <div className="font-display text-lg text-brown-900">
                  {d.title}
                </div>
                <div className="text-[11px] uppercase tracking-[0.2em] text-brown-500 mt-1">
                  {d.location} · {formatDate(d.createdAt)} · {d.photoCount} photo
                  {d.photoCount === 1 ? "" : "s"}
                </div>
              </div>
            </label>
          ))}
        </div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-brown-500 mt-4">
          {selected.size} of {dispatches.length} selected · {photoCount} photographs
        </p>
      </section>

      {/* Step 2: format */}
      <section>
        <div className="flex items-baseline gap-3 mb-5">
          <span className="font-display text-2xl text-brown-300 tabular-nums">
            02
          </span>
          <h2 className="font-display text-2xl text-brown-900">
            Pick a format
          </h2>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {FALLBACK_SPECS.map((s) => (
            <button
              key={s.uid}
              type="button"
              onClick={() => setSpec(s)}
              className={`text-left p-5 border transition-all ${
                spec.uid === s.uid
                  ? "border-olive-700 bg-cream-100"
                  : "border-brown-200 hover:border-brown-400"
              }`}
            >
              <div className="font-display text-xl text-brown-900">{s.name}</div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-brown-500 mt-2">
                {s.format}
              </div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-brown-500 mt-1">
                {s.minPages}–{s.maxPages} pages
              </div>
              <p className="font-serif text-sm text-brown-700 mt-3 leading-relaxed">
                {s.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Step 3: template — blessed presets only */}
      <section>
        <div className="flex items-baseline gap-3 mb-5">
          <span className="font-display text-2xl text-brown-300 tabular-nums">
            03
          </span>
          <h2 className="font-display text-2xl text-brown-900">
            Choose a template
          </h2>
          <span className="text-[10px] uppercase tracking-[0.25em] text-brown-500 ml-auto">
            ¶ Dispatch presets
          </span>
        </div>

        {templatesLoading && (
          <div className="border border-dashed border-brown-300 py-10 text-center">
            <span className="text-[11px] uppercase tracking-[0.25em] text-brown-500">
              Loading presets…
            </span>
          </div>
        )}

        {!templatesLoading && templatesError && (
          <div className="border border-brown-300 bg-cream-100 p-5 text-sm text-brown-700">
            <span className="text-[10px] uppercase tracking-[0.25em] text-brown-500 block mb-1">
              ¶ Could not load presets
            </span>
            {templatesError}
          </div>
        )}

        {!templatesLoading && !templatesError && specTemplates.length === 0 && (
          <div className="border border-dashed border-brown-300 py-10 px-6 text-center">
            <div className="text-[11px] uppercase tracking-[0.3em] text-brown-500">
              ¶ No preset for {spec.name}
            </div>
            <p className="mt-3 font-serif text-brown-700 max-w-md mx-auto">
              Dispatch ships hand-tested presets per book spec. {spec.name} doesn&apos;t
              have one yet — pick a different format above, or add it to{" "}
              <code className="text-[12px]">lib/sweetbook-blessed-templates.ts</code>.
            </p>
          </div>
        )}

        {!templatesLoading && !templatesError && specTemplates.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {specTemplates.map((t) => {
              const active = templateUid === t.uid;
              const isSquare = t.bookSpecUid.toLowerCase().includes("square");
              return (
                <button
                  key={t.uid}
                  type="button"
                  onClick={() => setTemplateUid(t.uid)}
                  className={`text-left p-2.5 border transition-all relative ${
                    active
                      ? "border-olive-700 bg-cream-100"
                      : "border-brown-200 hover:border-brown-400"
                  }`}
                >
                  <span className="absolute top-1.5 right-1.5 z-10 text-[8px] uppercase tracking-[0.15em] text-olive-700 bg-cream-50 border border-olive-700 px-1 py-px">
                    ✦
                  </span>
                  <div
                    className={`relative bg-cream-100 border border-brown-200 mb-2 overflow-hidden shadow-[1px_1px_0_rgba(58,42,13,0.1)] ${
                      isSquare ? "aspect-square" : "aspect-[3/4]"
                    }`}
                  >
                    <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-r from-brown-900/25 to-transparent z-10 pointer-events-none" />
                    {t.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={t.thumbnailUrl}
                        alt={t.name}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="font-display text-2xl italic text-brown-300">
                          ✦
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="font-display text-sm text-brown-900 leading-tight line-clamp-1">
                    {t.name}
                  </div>
                  <div className="text-[9px] uppercase tracking-[0.15em] text-brown-500 mt-0.5">
                    {t.templateKind}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {selectedTemplate && selectedTemplate.templateKind === "cover" && (
          <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-brown-500">
            ¶ Cover preset selected · content pages will use the mock galley
            until a content preset is added
          </p>
        )}
      </section>

      {/* Step 4: title */}
      <section>
        <div className="flex items-baseline gap-3 mb-5">
          <span className="font-display text-2xl text-brown-300 tabular-nums">
            04
          </span>
          <h2 className="font-display text-2xl text-brown-900">
            Title your book
          </h2>
        </div>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} />
      </section>

      {/* Estimate */}
      <section className="border-y border-brown-200 py-5 flex items-baseline justify-between text-[11px] uppercase tracking-[0.25em] text-brown-500">
        <span>Estimated pages</span>
        <span className="font-display text-2xl text-brown-900 tracking-normal normal-case tabular-nums">
          {pageEstimate}
          <span className="text-brown-300">
            {" "}
            / {spec.minPages}–{spec.maxPages}
          </span>
        </span>
      </section>
      {belowMin && (
        <div className="border border-amber-500 bg-amber-50 p-5">
          <div className="text-[10px] uppercase tracking-[0.25em] text-amber-700 mb-2">
            ¶ Not enough letters yet
          </div>
          <p className="font-serif text-brown-800 leading-relaxed">
            {spec.name} requires at least <strong>{spec.minPages} pages</strong>.
            With {selected.size} {selected.size === 1 ? "letter" : "letters"} selected
            you&apos;ll get about {pageEstimate} pages. Add{" "}
            <strong>{minDispatches - selected.size} more</strong>{" "}
            {minDispatches - selected.size === 1 ? "letter" : "letters"} (or
            pick a smaller format) and Sweetbook will be able to bind it.
          </p>
        </div>
      )}
      {aboveMax && (
        <div className="border border-amber-500 bg-amber-50 p-5">
          <div className="text-[10px] uppercase tracking-[0.25em] text-amber-700 mb-2">
            ¶ Too many pages
          </div>
          <p className="font-serif text-brown-800 leading-relaxed">
            {spec.name} caps at <strong>{spec.maxPages} pages</strong>. Drop a
            few letters or split this into two volumes.
          </p>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-700 border border-red-300 bg-red-50 p-3">
          {error}
        </p>
      )}

      <div className="pt-4">
        <Button onClick={handleContinue} disabled={!canPreview} size="lg">
          {submitting ? "Pressing galley proof…" : "Preview Book →"}
        </Button>
        {submitting && stage && (
          <p className="mt-3 text-[11px] uppercase tracking-[0.25em] text-brown-500">
            ¶ {stage}
          </p>
        )}
      </div>
    </div>
  );
}
