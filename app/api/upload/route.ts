import { apiResponse, apiError } from "@/lib/utils";
import * as fs from "fs";
import * as path from "path";

const ALLOWED = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);
const MAX_BYTES = 50 * 1024 * 1024; // 50MB

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return apiError("No file provided", 400);
    }
    if (!ALLOWED.has(file.type)) {
      return apiError(`Unsupported file type: ${file.type}`, 400);
    }
    if (file.size > MAX_BYTES) {
      return apiError("File exceeds 50MB limit", 400);
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
    const destPath = path.join(uploadsDir, uniqueName);

    const buf = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(destPath, buf);

    return apiResponse({
      fileName: file.name,
      filePath: `/uploads/${uniqueName}`,
      size: file.size,
      type: file.type,
    });
  } catch (e) {
    return apiError((e as Error).message);
  }
}
