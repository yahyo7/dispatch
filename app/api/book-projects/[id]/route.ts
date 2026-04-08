import { prisma } from "@/lib/prisma";
import { apiResponse, apiError } from "@/lib/utils";

type Ctx = { params: { id: string } };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const project = await prisma.bookProject.findUnique({ where: { id: params.id } });
    if (!project) return apiError("BookProject not found", 404);

    const dispatchIds: string[] = JSON.parse(project.dispatchIds || "[]");
    const dispatches = await prisma.dispatch.findMany({
      where: { id: { in: dispatchIds } },
      include: { photos: true },
      orderBy: { createdAt: "asc" },
    });

    return apiResponse({ project, dispatches });
  } catch (e) {
    return apiError((e as Error).message);
  }
}

export async function PUT(req: Request, { params }: Ctx) {
  try {
    const { title, bookSpecUid, dispatchIds, status, sweetbookBookUid } = await req.json();
    const project = await prisma.bookProject.update({
      where: { id: params.id },
      data: {
        ...(title !== undefined && { title }),
        ...(bookSpecUid !== undefined && { bookSpecUid }),
        ...(Array.isArray(dispatchIds) && { dispatchIds: JSON.stringify(dispatchIds) }),
        ...(status !== undefined && { status }),
        ...(sweetbookBookUid !== undefined && { sweetbookBookUid }),
      },
    });
    return apiResponse(project);
  } catch (e) {
    return apiError((e as Error).message);
  }
}
