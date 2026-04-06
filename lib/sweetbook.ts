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

export const sweetbook =
  globalForSweetbook.sweetbook ?? createClient();

if (process.env.NODE_ENV !== "production") {
  globalForSweetbook.sweetbook = sweetbook;
}
