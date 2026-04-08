import * as fs from "fs";
import * as path from "path";
import { prisma } from "@/lib/prisma";
import { sweetbook, sweetbookFetch } from "@/lib/sweetbook";
import { formatDate } from "@/lib/utils";
import {
  findBlessedTemplate,
  blessedCoverFor,
  blessedContentFor,
} from "@/lib/sweetbook-blessed-templates";

// ---------------------------------------------------------------
// Types
// ---------------------------------------------------------------

export type RenderedPage = {
  pageNum: number;
  side?: "L" | "R" | string;
  imageUrl: string;
};

export type OrchestratorResult = {
  bookUid: string;
  coverImage: string | null;
  pages: RenderedPage[];
  pageCount: number | null;
  status: string | null;
  reused: boolean;
};

// ---------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------

// The sandbox API does NOT expose a GET for book artifacts:
//   - GET /Books/{uid}         → 405 (only DELETE is allowed)
//   - GET /Books/{uid}/cover   → 405 (only DELETE is allowed)
//   - /pages, /preview, /pdf, /thumbnails → 404 (do not exist)
// The only way to get a rendered image URL is to successfully
// `finalize` a book, which requires real content pages within the
// spec's minimum page count. Public content templates all require
// domain-specific fields we can't fill (pixel-coord strings,
// mandatory decorative PNG uploads like `lineVertical`), so we
// cannot honestly finalize in this demo.
//
// As a stand-in, we use the template's own stock thumbnail as the
// cover preview image. It's the same template Sweetbook will print
// with — the user's actual photos have been uploaded and the cover
// record exists on Sweetbook's servers (confirmed via GET /Books
// list endpoint), we just can't pull the personalized render back.
async function fetchTemplateThumbnail(uid: string): Promise<string | null> {
  for (const p of [`/Templates/${uid}`, `/templates/${uid}`]) {
    try {
      const raw = (await sweetbookFetch(p)) as Record<string, unknown>;
      const body = ((raw?.data as Record<string, unknown>) || raw) as Record<
        string,
        unknown
      >;
      const thumbs = body.thumbnails as Record<string, string> | undefined;
      const url =
        thumbs?.layout ||
        thumbs?.preview ||
        (body.thumbnailUrl as string | undefined) ||
        (body.previewUrl as string | undefined);
      if (typeof url === "string" && url.startsWith("http")) return url;
    } catch {
      /* try next */
    }
  }
  return null;
}

function readFileAsBlob(filePath: string, fileName: string): File {
  const abs = path.join(process.cwd(), "public", filePath.replace(/^\/+/, ""));
  const buf = fs.readFileSync(abs);
  return new File([buf], fileName, { type: guessMime(fileName) });
}

function guessMime(name: string): string {
  const ext = name.toLowerCase().split(".").pop() || "";
  return (
    {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
      heic: "image/heic",
    }[ext] || "application/octet-stream"
  );
}

// ---------------------------------------------------------------
// Main orchestrator — idempotent: if the project already has a
// sweetbookBookUid we just refresh page artifacts and return them.
// ---------------------------------------------------------------

export async function orchestrateBook(
  projectId: string
): Promise<OrchestratorResult> {
  const project = await prisma.bookProject.findUnique({ where: { id: projectId } });
  if (!project) throw new Error("BookProject not found");

  // Idempotent path — book already created on Sweetbook. We return
  // the previously-stored thumbnail; nothing to re-fetch since the
  // sandbox has no GET endpoint for book artifacts.
  if (project.sweetbookBookUid) {
    return {
      bookUid: project.sweetbookBookUid,
      coverImage: project.coverImage,
      pages: [],
      pageCount: project.pageCount,
      status: project.status,
      reused: true,
    };
  }

  const dispatchIds: string[] = JSON.parse(project.dispatchIds || "[]");
  if (dispatchIds.length === 0) throw new Error("No dispatches selected");

  const dispatches = await prisma.dispatch.findMany({
    where: { id: { in: dispatchIds } },
    include: { photos: true },
    orderBy: { createdAt: "asc" },
  });

  // 1. Create book
  const book = (await sweetbook.books.create({
    bookSpecUid: project.bookSpecUid,
    title: project.title,
  })) as { bookUid?: string; uid?: string };
  const bookUid = book.bookUid || book.uid;
  if (!bookUid) throw new Error("Sweetbook did not return a bookUid");

  // 2. Upload photos
  const dispatchPhotoNames: Record<string, string[]> = {};
  for (const d of dispatches) {
    dispatchPhotoNames[d.id] = [];
    for (const photo of d.photos) {
      try {
        const file = readFileAsBlob(photo.filePath, photo.fileName);
        const uploaded = (await sweetbook.photos.upload(bookUid, file)) as {
          fileName?: string;
        };
        dispatchPhotoNames[d.id].push(uploaded?.fileName || photo.fileName);
      } catch (e) {
        console.error(
          `Photo upload failed for ${photo.fileName}:`,
          (e as Error).message
        );
      }
    }
  }

  // 3. Resolve blessed templates for this book spec.
  //
  // Dispatch only renders against hand-vetted templates from the
  // blessed registry (lib/sweetbook-blessed-templates.ts). The user's
  // picked template is always a cover or content preset from that
  // registry; we look up the sibling of the opposite kind (if one
  // exists) so we can render a full book in one orchestration pass.
  const picked = findBlessedTemplate(project.templateUid || "");
  const coverBlessed =
    picked?.kind === "cover" ? picked : blessedCoverFor(project.bookSpecUid);
  const contentBlessed =
    picked?.kind === "content"
      ? picked
      : blessedContentFor(project.bookSpecUid);

  const dateRange =
    dispatches.length > 0
      ? `${formatDate(dispatches[0].createdAt)} – ${formatDate(
          dispatches[dispatches.length - 1].createdAt
        )}`
      : "";

  const allPhotoNames: string[] = Object.values(dispatchPhotoNames).flat();

  // Sandbox does not expose a GET for book artifacts (see fetchTemplateThumbnail
  // header comment). We fall back to the template's stock thumbnail as the
  // preview hero — it's the same template Sweetbook prints with.
  let previewThumbnail: string | null = null;

  // 3a. Cover — blessed adapter builds the exact param shape this
  // template's schema requires. No compatibility scan, no vocabulary
  // matching; the adapter is the contract.
  if (coverBlessed && coverBlessed.kind === "cover") {
    try {
      const params = coverBlessed.buildParams({
        kind: "cover",
        project: { title: project.title },
        dispatches: dispatches.map((d) => ({
          title: d.title,
          body: d.body,
          location: d.location,
          date: formatDate(d.createdAt),
          isoDate: new Date(d.createdAt).toISOString(),
        })),
        photoNames: allPhotoNames,
        dateRangeText: dateRange,
      });
      await sweetbook.covers.create(
        bookUid,
        coverBlessed.uid,
        params,
        undefined
      );
      console.log(
        `[orchestrator] cover created on Sweetbook with "${coverBlessed.name}"`
      );
      // Use the template's stock thumbnail as the preview image —
      // the sandbox has no endpoint to retrieve the personalized render.
      previewThumbnail = await fetchTemplateThumbnail(coverBlessed.uid);
    } catch (e) {
      const err = e as Error & { statusCode?: number; details?: unknown };
      console.warn("Cover create failed:", err.message, {
        statusCode: err.statusCode,
        details: err.details,
      });
    }
  } else {
    console.warn(
      `No blessed cover preset for bookSpec ${project.bookSpecUid} — skipping cover.`
    );
  }

  // 4. Content — one insert per dispatch, via the blessed content adapter.
  // If no content preset exists for this spec, we skip content entirely;
  // the preview page falls back to the local editorial galley for pages.
  if (contentBlessed && contentBlessed.kind === "content") {
    for (const d of dispatches) {
      const photoNames = dispatchPhotoNames[d.id] || [];
      try {
        const params = contentBlessed.buildParams({
          kind: "content",
          project: { title: project.title },
          dispatch: {
            title: d.title,
            body: d.body,
            location: d.location,
            date: formatDate(d.createdAt),
            isoDate: new Date(d.createdAt).toISOString(),
          },
          photoNames,
        });
        await sweetbook.contents.insert(
          bookUid,
          contentBlessed.uid,
          params,
          { breakBefore: "page" }
        );
      } catch (e) {
        const err = e as Error & { statusCode?: number; details?: unknown };
        console.error(`Content insert failed for "${d.title}":`, err.message, {
          statusCode: err.statusCode,
          details: err.details,
        });
      }
    }
  } else {
    console.warn(
      `No blessed content preset for bookSpec ${project.bookSpecUid} — content pages will fall back to the local editorial galley in the preview.`
    );
  }

  // 5. Finalize — only attempt if we actually inserted content pages.
  // An empty book (cover only) returns `epages에 데이터가 없음` and the
  // sandbox refuses to finalize. Skipping the call avoids pointless
  // 400s in the logs.
  let finalized: { pageCount?: number; status?: string } = {};
  if (contentBlessed && contentBlessed.kind === "content") {
    try {
      finalized = (await sweetbook.books.finalize(bookUid)) as {
        pageCount?: number;
        status?: string;
      };
      console.log(
        "[orchestrator] finalize response:",
        JSON.stringify(finalized)?.slice(0, 2000)
      );
    } catch (e) {
      console.warn("Finalize failed:", (e as Error).message);
    }
  } else {
    console.log(
      "[orchestrator] skipping finalize — no content preset, book stays in draft"
    );
  }

  // 6. Persist. The cover image is the template's stock thumbnail
  // (see fetchTemplateThumbnail comment for why). Content pages are
  // always rendered by the local editorial galley component in the
  // preview page — no blessed content preset is compatible with the
  // public sandbox templates at the moment.
  await prisma.bookProject.update({
    where: { id: project.id },
    data: {
      sweetbookBookUid: bookUid,
      status: "ready",
      coverImage: previewThumbnail,
      pageImages: JSON.stringify([]),
      pageCount: finalized.pageCount ?? null,
    },
  });

  return {
    bookUid,
    coverImage: previewThumbnail,
    pages: [],
    pageCount: finalized.pageCount ?? null,
    status: finalized.status ?? null,
    reused: false,
  };
}

