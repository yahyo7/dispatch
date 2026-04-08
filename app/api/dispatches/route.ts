import { prisma } from "@/lib/prisma";
import { apiResponse, apiError } from "@/lib/utils";

export async function GET() {
  try {
    const dispatches = await prisma.dispatch.findMany({
      include: { photos: true },
      orderBy: { createdAt: "desc" },
    });
    return apiResponse(dispatches);
  } catch (e) {
    return apiError((e as Error).message);
  }
}

type IncomingPhoto = { fileName: string; filePath: string };

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, body: dispatchBody, location, photos } = body as {
      title?: string;
      body?: string;
      location?: string;
      photos?: IncomingPhoto[];
    };

    if (!title || !dispatchBody || !location) {
      return apiError("title, body, and location are required", 400);
    }

    const dispatch = await prisma.dispatch.create({
      data: {
        title,
        body: dispatchBody,
        location,
        photos: Array.isArray(photos) && photos.length > 0
          ? { create: photos.map((p) => ({ fileName: p.fileName, filePath: p.filePath })) }
          : undefined,
      },
      include: { photos: true },
    });

    return apiResponse(dispatch, 201);
  } catch (e) {
    return apiError((e as Error).message);
  }
}
