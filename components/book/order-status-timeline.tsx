const STAGES = [
  { key: "PAID", label: "Paid" },
  { key: "PDF_READY", label: "PDF Ready" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "IN_PRODUCTION", label: "In Production" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
];

export function OrderStatusTimeline({ status }: { status: string }) {
  const currentIdx = STAGES.findIndex((s) => s.key === status);
  return (
    <ol className="space-y-3">
      {STAGES.map((s, i) => {
        const reached = i <= currentIdx;
        const current = i === currentIdx;
        return (
          <li key={s.key} className="flex items-center gap-3">
            <span
              className={`w-4 h-4 rounded-full border-2 ${
                reached
                  ? "bg-olive-600 border-olive-600"
                  : "bg-cream-50 border-brown-300"
              } ${current ? "ring-4 ring-olive-200" : ""}`}
            />
            <span
              className={
                current
                  ? "text-brown-900 font-semibold"
                  : reached
                  ? "text-brown-700"
                  : "text-brown-400"
              }
            >
              {s.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
