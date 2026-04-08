import { prisma } from "@/lib/prisma";
import { apiResponse, apiError } from "@/lib/utils";
import * as fs from "fs";
import * as path from "path";

type Ctx = { params: { id: string } };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const dispatch = await prisma.dispatch.findUnique({
      where: { id: params.id },
      include: { photos: true },
    });
    if (!dispatch) return apiError("Dispatch not found", 404);
    return apiResponse(dispatch);
  } catch (e) {
    return apiError((e as Error).message);
  }
}

type IncomingPhoto = { fileName: string; filePath: string };

export async function PUT(req: Request, { params }: Ctx) {
  try {
    const body = await req.json();
    const { title, body: dispatchBody, location, newPhotos, removePhotoIds } = body as {
      title?: string;
      body?: string;
      location?: string;
      newPhotos?: IncomingPhoto[];
      removePhotoIds?: string[];
    };

    if (!title || !dispatchBody || !location) {
      return apiError("title, body, and location are required", 400);
    }

    // Remove photos (also delete files from disk)
    if (Array.isArray(removePhotoIds) && removePhotoIds.length > 0) {
      const toRemove = await prisma.photo.findMany({
        where: { id: { in: removePhotoIds }, dispatchId: params.id },
      });
      for (const p of toRemove) {
        try {
          fs.unlinkSync(path.join(process.cwd(), "public", p.filePath));
        } catch {}
      }
      await prisma.photo.deleteMany({
        where: { id: { in: removePhotoIds }, dispatchId: params.id },
      });
    }

    const updated = await prisma.dispatch.update({
      where: { id: params.id },
      data: {
        title,
        body: dispatchBody,
        location,
        photos:
          Array.isArray(newPhotos) && newPhotos.length > 0
            ? { create: newPhotos.map((p) => ({ fileName: p.fileName, filePath: p.filePath })) }
            : undefined,
      },
      include: { photos: true },
    });

    return apiResponse(updated);
  } catch (e) {
    return apiError((e as Error).message);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const dispatch = await prisma.dispatch.findUnique({
      where: { id: params.id },
      include: { photos: true },
    });
    if (!dispatch) return apiError("Dispatch not found", 404);

    // Delete files from disk
    for (const p of dispatch.photos) {
      try {
        fs.unlinkSync(path.join(process.cwd(), "public", p.filePath));
      } catch {}
    }

    // Cascade delete via Prisma relation
    await prisma.dispatch.delete({ where: { id: params.id } });

    return apiResponse({ id: params.id });
  } catch (e) {
    return apiError((e as Error).message);
  }
}
