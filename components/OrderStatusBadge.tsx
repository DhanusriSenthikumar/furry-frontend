import { orderStatus } from "@/lib/orders";
import type { OrderStatus } from "@/lib/types";

/**
 * The status pill on an order. Companion to ReturnStatusBadge, and the reason
 * no surface has to render a raw `pending_payment` at a customer again.
 */
export default function OrderStatusBadge({
  status,
  className = "",
}: {
  status: OrderStatus;
  className?: string;
}) {
  const { label, tone } = orderStatus(status);
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tone} ${className}`}
    >
      {label}
    </span>
  );
}
