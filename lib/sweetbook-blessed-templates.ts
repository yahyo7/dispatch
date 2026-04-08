// ---------------------------------------------------------------
// Blessed Sweetbook templates
//
// A small, hand-curated registry of public Sweetbook templates we've
// tested against the Dispatch data model. Each entry ships with an
// adapter function that knows how to translate {project, dispatches,
// uploadedPhotos} into the exact parameter shape that template expects.
//
// To add a new template:
//   1. Find it in the Sweetbook partner portal (공용 템플릿 → click any
//      template). The detail page shows its UID, kind, bookSpecUid,
//      and the API REQUEST BODY example with required parameter keys.
//   2. Append a new entry below with kind: "cover" or "content".
//   3. Implement buildParams() — map Dispatch fields onto the keys
//      from the example body. Use server filenames (returned by
//      photos.upload) for image params.
//
// Why this exists: Sweetbook templates are domain-specific and use
// arbitrary slot names. Rather than generic vocabulary matching
// (which can't satisfy required template-specific keys), we hard-code
// the mapping per blessed template. This gives us a real, polished
// preview with zero portal authoring required.
// ---------------------------------------------------------------

export type DispatchInput = {
  title: string;
  body: string;
  location: string;
  date: string; // pre-formatted human-readable date e.g. "March 12, 2026"
  isoDate: string; // raw ISO string for adapters that need numeric month/day
};

export type ProjectInput = {
  title: string;
};

export type CoverAdapterInput = {
  kind: "cover";
  project: ProjectInput;
  dispatches: DispatchInput[];
  /** Server filenames returned by photos.upload, in dispatch order. */
  photoNames: string[];
  /** Pre-computed human-readable date span e.g. "Mar 12 – Dec 03, 2026". */
  dateRangeText: string;
};

export type ContentAdapterInput = {
  kind: "content";
  project: ProjectInput;
  dispatch: DispatchInput;
  /** Server filenames for THIS dispatch's photos only. */
  photoNames: string[];
};

export type BlessedTemplate =
  | {
      uid: string;
      name: string;
      description: string;
      kind: "cover";
      bookSpecUid: string;
      bookSpecName: string;
      buildParams: (input: CoverAdapterInput) => Record<string, string>;
    }
  | {
      uid: string;
      name: string;
      description: string;
      kind: "content";
      bookSpecUid: string;
      bookSpecName: string;
      buildParams: (input: ContentAdapterInput) => Record<string, string>;
    };

// ---------------------------------------------------------------
// Registry
// ---------------------------------------------------------------

export const BLESSED_TEMPLATES: BlessedTemplate[] = [
  {
    // Source: Sweetbook 공용 템플릿 → 일기장B → 표지
    // https://api.sweetbook.com/partner/templates/public/4MY2fokVjkeY
    uid: "4MY2fokVjkeY",
    name: "Diary B — Cover",
    description:
      "Square hardcover diary cover with twin photo composition (front & back) and a handwritten spine title.",
    kind: "cover",
    bookSpecUid: "SQUAREBOOK_HC",
    bookSpecName: "Square Hardcover · 243 × 248 mm",
    buildParams: ({ project, photoNames, dateRangeText }) => {
      // Front gets the first uploaded photo (the "beginning" of the
      // story); back gets the last (the "end"). For single-photo books
      // both fall back to the same image.
      const front = photoNames[0];
      const back = photoNames[photoNames.length - 1] || front;
      if (!front) {
        throw new Error(
          "Diary B Cover requires at least one uploaded photo for frontPhoto."
        );
      }
      return {
        frontPhoto: front,
        backPhoto: back,
        dateRange: dateRangeText,
        spineTitle: project.title,
      };
    },
  },
  // ------------------------------------------------------------
  // A4 + A5 "성장 스토리북" (Growth Story Book) covers.
  //
  // These are the only public cover templates available in the
  // sandbox for PHOTOBOOK_A4_SC and PHOTOBOOK_A5_SC. They're
  // authored as Korean pre-school growth diaries, with ornamental
  // Korean text ("~의 성장 스토리북") baked into the layout — that
  // text can't be removed via parameters, but the photo, title
  // slot, and date range are all driven by params we can fill.
  //
  // Shared schema (identical between A4 & A5):
  //   childName   (text, required)  →  project.title
  //   schoolName  (text, required)  →  "Dispatch · Letters Home"
  //   volumeLabel (text, required)  →  "Vol.1"
  //   periodText  (text, required)  →  dateRangeText
  //   coverPhoto  (file, required)  →  photoNames[0]
  //
  // Source: GET /Templates/75HruEK3EnG5 and /Templates/40nimglmWLSh
  // ------------------------------------------------------------
  {
    uid: "75HruEK3EnG5",
    name: "Growth Story — A4",
    description:
      "Public A4 softcover template with ornamental Korean styling. The front photo, title, and date range are live Dispatch data; decorative Korean label text is baked into the template.",
    kind: "cover",
    bookSpecUid: "PHOTOBOOK_A4_SC",
    bookSpecName: "A4 Softcover Photobook · 210 × 297 mm",
    buildParams: ({ project, photoNames, dateRangeText }) => {
      const coverPhoto = photoNames[0];
      if (!coverPhoto) {
        throw new Error(
          "Growth Story A4 cover requires at least one uploaded photo."
        );
      }
      return {
        childName: project.title,
        schoolName: "Dispatch · Letters Home",
        volumeLabel: "Vol.1",
        periodText: dateRangeText,
        coverPhoto,
      };
    },
  },
  {
    uid: "40nimglmWLSh",
    name: "Growth Story — A5",
    description:
      "Public A5 softcover template with ornamental Korean styling. The front photo, title, and date range are live Dispatch data; decorative Korean label text is baked into the template.",
    kind: "cover",
    bookSpecUid: "PHOTOBOOK_A5_SC",
    bookSpecName: "A5 Softcover Photobook · 148 × 210 mm",
    buildParams: ({ project, photoNames, dateRangeText }) => {
      const coverPhoto = photoNames[0];
      if (!coverPhoto) {
        throw new Error(
          "Growth Story A5 cover requires at least one uploaded photo."
        );
      }
      return {
        childName: project.title,
        schoolName: "Dispatch · Letters Home",
        volumeLabel: "Vol.1",
        periodText: dateRangeText,
        coverPhoto,
      };
    },
  },
  // ------------------------------------------------------------
  // A4 + A5 "일기장A 내지a" (Diary A inner page A) content templates.
  //
  // Perfect fit for Dispatch — required params map cleanly onto
  // dispatch fields:
  //   monthNum  (text, required)  →  dispatch month (e.g. "3")
  //   dayNum    (text, required)  →  dispatch day (e.g. "12")
  //   diaryText (text, required)  →  dispatch.body
  //   photo     (file, required)  →  first photo server filename
  //
  // Source: GET /Templates/3nWJ4wtPSQOb and /Templates/3EM5xgRpQhK1
  // ------------------------------------------------------------
  {
    uid: "3nWJ4wtPSQOb",
    name: "Diary Entry — A4",
    description:
      "A4 softcover diary inner page. Each dispatch becomes one page with date, body text, and one photo.",
    kind: "content",
    bookSpecUid: "PHOTOBOOK_A4_SC",
    bookSpecName: "A4 Softcover Photobook · 210 × 297 mm",
    buildParams: ({ dispatch, photoNames }) => {
      const photo = photoNames[0];
      if (!photo) {
        throw new Error(
          `Diary Entry A4 requires a photo for "${dispatch.title}".`
        );
      }
      const d = new Date(dispatch.isoDate);
      const monthNum = String(d.getMonth() + 1);
      const dayNum = String(d.getDate());
      return {
        monthNum,
        dayNum,
        diaryText: dispatch.body,
        photo,
      };
    },
  },
  {
    uid: "3EM5xgRpQhK1",
    name: "Diary Entry — A5",
    description:
      "A5 softcover diary inner page. Each dispatch becomes one page with date, body text, and one photo.",
    kind: "content",
    bookSpecUid: "PHOTOBOOK_A5_SC",
    bookSpecName: "A5 Softcover Photobook · 148 × 210 mm",
    buildParams: ({ dispatch, photoNames }) => {
      const photo = photoNames[0];
      if (!photo) {
        throw new Error(
          `Diary Entry A5 requires a photo for "${dispatch.title}".`
        );
      }
      const d = new Date(dispatch.isoDate);
      const monthNum = String(d.getMonth() + 1);
      const dayNum = String(d.getDate());
      return {
        monthNum,
        dayNum,
        diaryText: dispatch.body,
        photo,
      };
    },
  },
];

// ---------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------

export function findBlessedTemplate(uid: string): BlessedTemplate | undefined {
  return BLESSED_TEMPLATES.find((t) => t.uid === uid);
}

export function blessedTemplatesForSpec(bookSpecUid: string): BlessedTemplate[] {
  return BLESSED_TEMPLATES.filter((t) => t.bookSpecUid === bookSpecUid);
}

export function blessedCoverFor(bookSpecUid: string): BlessedTemplate | undefined {
  return BLESSED_TEMPLATES.find(
    (t) => t.bookSpecUid === bookSpecUid && t.kind === "cover"
  );
}

export function blessedContentFor(bookSpecUid: string): BlessedTemplate | undefined {
  return BLESSED_TEMPLATES.find(
    (t) => t.bookSpecUid === bookSpecUid && t.kind === "content"
  );
}
