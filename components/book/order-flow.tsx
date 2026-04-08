"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { TextArea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Stage = "idle" | "building" | "ready" | "ordering" | "done" | "error";

type Estimate = {
  totalPrice?: number;
  productPrice?: number;
  shippingPrice?: number;
  vat?: number;
};

type Credits = { balance?: number };

export function OrderFlow({
  bookProjectId,
  existingBookUid,
}: {
  bookProjectId: string;
  existingBookUid: string | null;
}) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>(existingBookUid ? "ready" : "idle");
  const [bookUid, setBookUid] = useState<string | null>(existingBookUid);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [credits, setCredits] = useState<Credits | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [shipping, setShipping] = useState({
    recipientName: "",
    recipientPhone: "",
    postalCode: "",
    address1: "",
    address2: "",
    memo: "",
  });

  // Load credits when arriving
  useEffect(() => {
    fetch("/api/sweetbook/credits")
      .then((r) => r.json())
      .then((j) => j.success && setCredits(j.data))
      .catch(() => {});
  }, []);

  async function buildBook() {
    setStage("building");
    setError(null);
    try {
      const res = await fetch("/api/sweetbook/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookProjectId }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Book creation failed");
      setBookUid(json.data.bookUid);
      setPageCount(json.data.pageCount ?? null);
      setStage("ready");
      // Auto-fetch estimate
      const er = await fetch("/api/sweetbook/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookUid: json.data.bookUid, quantity: 1 }),
      });
      const ej = await er.json();
      if (ej.success) setEstimate(ej.data);
    } catch (e) {
      setError((e as Error).message);
      setStage("error");
    }
  }

  async function chargeCredits() {
    try {
      const res = await fetch("/api/sweetbook/credits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: 100000, memo: "Sandbox top-up" }),
      });
      const json = await res.json();
      if (json.success) setCredits(json.data);
    } catch {}
  }

  async function placeOrder() {
    if (!bookUid) return;
    if (!shipping.recipientName || !shipping.address1 || !shipping.postalCode) {
      setError("Please fill in all required shipping fields.");
      return;
    }
    setStage("ordering");
    setError(null);
    try {
      const res = await fetch("/api/sweetbook/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookProjectId,
          bookUid,
          quantity: 1,
          shipping,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Order failed");
      router.push(`/orders/${json.data.order.id}`);
    } catch (e) {
      setError((e as Error).message);
      setStage("ready");
    }
  }

  return (
    <div className="space-y-8">
      {/* Build step */}
      {stage === "idle" && (
        <Card>
          <h3 className="font-serif text-xl text-brown-900 mb-2">Step 1 — Build the book</h3>
          <p className="text-brown-700 text-sm mb-4">
            We&apos;ll send your dispatches and photos to Sweetbook to assemble the printable book.
            This can take a minute.
          </p>
          <Button onClick={buildBook}>Build Book on Sweetbook</Button>
        </Card>
      )}

      {stage === "building" && (
        <Card>
          <p className="text-brown-700">
            Building your book on Sweetbook... uploading photos, applying cover, finalizing pages.
          </p>
        </Card>
      )}

      {(stage === "ready" || stage === "ordering") && (
        <>
          <Card>
            <h3 className="font-serif text-xl text-brown-900 mb-2">Book ready</h3>
            <div className="text-sm text-brown-700">
              Sweetbook UID: <code className="text-xs">{bookUid}</code>
              {pageCount && <> · {pageCount} pages</>}
            </div>
          </Card>

          {/* Credits */}
          <Card>
            <h3 className="font-serif text-xl text-brown-900 mb-2">Credit balance</h3>
            <div className="flex items-center justify-between">
              <div className="text-brown-700">
                {credits?.balance != null ? `₩${credits.balance.toLocaleString()}` : "—"}
              </div>
              <Button variant="outline" size="sm" onClick={chargeCredits}>
                Charge Test Credits
              </Button>
            </div>
          </Card>

          {/* Estimate */}
          {estimate && (
            <Card>
              <h3 className="font-serif text-xl text-brown-900 mb-2">Price estimate</h3>
              <ul className="text-sm text-brown-700 space-y-1">
                {estimate.productPrice != null && (
                  <li>Product: ₩{estimate.productPrice.toLocaleString()}</li>
                )}
                {estimate.shippingPrice != null && (
                  <li>Shipping: ₩{estimate.shippingPrice.toLocaleString()}</li>
                )}
                {estimate.vat != null && <li>VAT: ₩{estimate.vat.toLocaleString()}</li>}
                {estimate.totalPrice != null && (
                  <li className="font-semibold pt-2 border-t border-brown-200">
                    Total: ₩{estimate.totalPrice.toLocaleString()}
                  </li>
                )}
              </ul>
            </Card>
          )}

          {/* Shipping form */}
          <Card>
            <h3 className="font-serif text-xl text-brown-900 mb-4">Shipping address</h3>
            <div className="space-y-4">
              <Input
                label="Recipient Name *"
                value={shipping.recipientName}
                onChange={(e) => setShipping({ ...shipping, recipientName: e.target.value })}
              />
              <Input
                label="Phone *"
                value={shipping.recipientPhone}
                onChange={(e) => setShipping({ ...shipping, recipientPhone: e.target.value })}
              />
              <Input
                label="Postal Code *"
                value={shipping.postalCode}
                onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
              />
              <Input
                label="Address Line 1 *"
                value={shipping.address1}
                onChange={(e) => setShipping({ ...shipping, address1: e.target.value })}
              />
              <Input
                label="Address Line 2"
                value={shipping.address2}
                onChange={(e) => setShipping({ ...shipping, address2: e.target.value })}
              />
              <TextArea
                label="Delivery Memo"
                value={shipping.memo}
                onChange={(e) => setShipping({ ...shipping, memo: e.target.value })}
                rows={3}
              />
            </div>
          </Card>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <Button onClick={placeOrder} disabled={stage === "ordering"} size="lg">
            {stage === "ordering" ? "Placing order..." : "Place Order"}
          </Button>
        </>
      )}

      {stage === "error" && (
        <Card>
          <p className="text-red-700 mb-4">Something went wrong: {error}</p>
          <Button onClick={buildBook}>Try Again</Button>
        </Card>
      )}
    </div>
  );
}
