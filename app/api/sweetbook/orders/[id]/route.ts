import { prisma } from "@/lib/prisma";
import { sweetbook } from "@/lib/sweetbook";
import { apiResponse, apiError } from "@/lib/utils";

type Ctx = { params: { id: string } };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    // params.id is our local Order.id; resolve to sweetbookOrderUid
    const local = await prisma.order.findUnique({ where: { id: params.id } });
    if (!local) return apiError("Order not found", 404);

    let remote: { status?: string } | null = null;
    try {
      remote = (await sweetbook.orders.get(local.sweetbookOrderUid)) as { status?: string };
    } catch (e) {
      console.error("Sweetbook order fetch failed:", (e as Error).message);
    }

    if (remote?.status && remote.status !== local.status) {
      await prisma.order.update({
        where: { id: local.id },
        data: { status: remote.status },
      });
      local.status = remote.status;
    }

    return apiResponse({ local, remote });
  } catch (e) {
    return apiError((e as Error).message);
  }
}
