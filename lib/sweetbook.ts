// eslint-disable-next-line @typescript-eslint/no-require-imports
const { SweetbookClient } = require("bookprintapi-nodejs-sdk");

const globalForSweetbook = globalThis as unknown as {
  sweetbook: InstanceType<typeof SweetbookClient> | undefined;
};

function createClient() {
  const apiKey = process.env.SWEETBOOK_API_KEY;
  if (!apiKey) {
    throw new Error("SWEETBOOK_API_KEY environment variable is not set");
  }
  return new SweetbookClient({
    apiKey,
    environment: process.env.SWEETBOOK_ENV || "sandbox",
    timeout: 60000,
  });
}

export const sweetbook = globalForSweetbook.sweetbook ?? createClient();

if (process.env.NODE_ENV !== "production") {
  globalForSweetbook.sweetbook = sweetbook;
}

// ---------------------------------------------------------------
// Raw helpers for endpoints the SDK does not expose
// ---------------------------------------------------------------

export function sweetbookBaseUrl() {
  return process.env.SWEETBOOK_ENV === "live"
    ? "https://api.sweetbook.com/v1"
    : "https://api-sandbox.sweetbook.com/v1";
}

export async function sweetbookFetch(
  pathWithQuery: string,
  init: RequestInit = {}
) {
  const apiKey = process.env.SWEETBOOK_API_KEY;
  if (!apiKey) throw new Error("SWEETBOOK_API_KEY missing");
  const url = `${sweetbookBaseUrl()}${pathWithQuery}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
      "Idempotency-Key":
        (globalThis.crypto as Crypto | undefined)?.randomUUID?.() ||
        `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    throw new Error(
      `Sweetbook ${res.status}: ${
        (json as { message?: string })?.message || text || res.statusText
      }`
    );
  }
  return json;
}
