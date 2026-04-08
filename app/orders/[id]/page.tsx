import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/card";
import { OrderStatusTimeline } from "@/components/book/order-status-timeline";
import { RefreshButton } from "@/components/book/refresh-button";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrderTrackingPage({
  params,
}: {
  params: { id: string };
}) {
  const order = await prisma.order.findUnique({ where: { id: params.id } });
  if (!order) notFound();

  const project = await prisma.bookProject.findUnique({
    where: { id: order.bookProjectId },
  });

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <Link href="/dispatches" className="text-olive-700 hover:text-olive-900 text-sm">
        ← Back to dispatches
      </Link>

      <h1 className="font-serif text-4xl text-brown-900 mt-4 mb-2">Your Order</h1>
      <p className="text-brown-600 mb-8">
        {project?.title} · placed {formatDate(order.createdAt)}
      </p>

      <Card className="mb-6">
        <h3 className="font-serif text-xl text-brown-900 mb-4">Status</h3>
        <OrderStatusTimeline status={order.status} />
        <div className="mt-6">
          <RefreshButton orderId={order.id} />
        </div>
      </Card>

      <Card className="mb-6">
        <h3 className="font-serif text-xl text-brown-900 mb-4">Order Summary</h3>
        <ul className="text-sm text-brown-700 space-y-1">
          <li>Order ID: <code className="text-xs">{order.sweetbookOrderUid}</code></li>
          <li>Quantity: 1</li>
          {order.totalPrice != null && (
            <li>Total: ₩{order.totalPrice.toLocaleString()}</li>
          )}
        </ul>
      </Card>

      <Card className="mb-6">
        <h3 className="font-serif text-xl text-brown-900 mb-4">Shipping</h3>
        <div className="text-sm text-brown-700 space-y-1">
          <div>{order.recipientName}</div>
          <div>{order.recipientPhone}</div>
          <div>
            {order.address1}
            {order.address2 ? `, ${order.address2}` : ""}
          </div>
          <div>{order.postalCode}</div>
        </div>
      </Card>

      <div className="p-4 bg-amber-50 border border-amber-200 rounded text-sm text-amber-900">
        Sandbox mode: orders stop at <strong>PAID</strong> status. No real printing or shipping
        happens.
      </div>
    </div>
  );
}
