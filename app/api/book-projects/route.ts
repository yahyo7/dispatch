import { prisma } from "@/lib/prisma";
import { apiResponse, apiError } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const { title, bookSpecUid, dispatchIds, templateUid } = await req.json();
    if (!title || !bookSpecUid || !Array.isArray(dispatchIds) || dispatchIds.length === 0) {
      return apiError("title, bookSpecUid, and dispatchIds[] are required", 400);
    }
    const project = await prisma.bookProject.create({
      data: {
        title,
        bookSpecUid,
        templateUid: typeof templateUid === "string" ? templateUid : null,
        dispatchIds: JSON.stringify(dispatchIds),
      },
    });
    return apiResponse(project, 201);
  } catch (e) {
    return apiError((e as Error).message);
  }
}
