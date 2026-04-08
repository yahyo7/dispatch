import { prisma } from "@/lib/prisma";
import { sweetbook } from "@/lib/sweetbook";
import { apiResponse, apiError } from "@/lib/utils";

type Shipping = {
  recipientName: string;
  recipientPhone: string;
  postalCode: string;
  address1: string;
  address2?: string;
  memo?: string;
  country?: string;
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      bookProjectId,
      bookUid,
      quantity = 1,
      shipping,
    }: {
      bookProjectId: string;
      bookUid: string;
      quantity?: number;
      shipping: Shipping;
    } = body;

    if (!bookProjectId || !bookUid || !shipping?.recipientName) {
      return apiError("bookProjectId, bookUid, and shipping.recipientName are required", 400);
    }

    const result = (await sweetbook.orders.create({
      items: [{ bookUid, quantity }],
      shipping,
    })) as { uid?: string; status?: string; totalPrice?: number; total?: number };

    const orderUid = result.uid || "";
    const order = await prisma.order.create({
      data: {
        bookProjectId,
        sweetbookOrderUid: orderUid,
        status: result.status || "PAID",
        recipientName: shipping.recipientName,
        recipientPhone: shipping.recipientPhone,
        postalCode: shipping.postalCode,
        address1: shipping.address1,
        address2: shipping.address2,
        totalPrice: result.totalPrice ?? result.total ?? null,
      },
    });

    return apiResponse({ order, sweetbook: result }, 201);
  } catch (e) {
    return apiError((e as Error).message);
  }
}
