import PriceTag from "@/components/PriceTag";

type Totals = {
  subtotal: number;
  discount: number;
  shipping_fee: number;
  tax: number;
  /** Points spent, in money. Optional so historic orders still render. */
  rewards_discount?: number;
  redeem_points?: number;
  total: number;
  coupon_code?: string | null;
};

function Row({
  label,
  value,
  muted = false,
  negative = false,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  muted?: boolean;
  negative?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className={muted ? "text-zinc-500 dark:text-zinc-400" : "text-zinc-700 dark:text-zinc-300"}>{label}</span>
      <span className={negative ? "font-medium text-emerald-600 dark:text-emerald-400" : "text-zinc-900 dark:text-zinc-50"}>
        {value}
      </span>
    </div>
  );
}

/** Renders the money breakdown exactly as the server computed it. */
export default function OrderTotals({ totals }: { totals: Totals }) {
  return (
    <div className="flex flex-col gap-2">
      <Row label="Subtotal" value={<PriceTag price={totals.subtotal} />} />

      {totals.discount > 0 && (
        <Row
          label={totals.coupon_code ? `Discount (${totals.coupon_code})` : "Discount"}
          value={<>−<PriceTag price={totals.discount} /></>}
          negative
        />
      )}

      <Row
        label="Shipping"
        value={
          totals.shipping_fee === 0 ? (
            <span className="font-medium text-emerald-600 dark:text-emerald-400">Free</span>
          ) : (
            <PriceTag price={totals.shipping_fee} />
          )
        }
      />

      <Row label="Tax" value={<PriceTag price={totals.tax} />} />

      {/* Sits below tax and shipping, which is exactly where the server applies
          it — points are tender, not a price cut, so they come off the bill
          last and never change what shipping or tax were assessed on. */}
      {(totals.rewards_discount ?? 0) > 0 && (
        <Row
          label={
            totals.redeem_points
              ? `Rewards (${totals.redeem_points.toLocaleString("en-US")} points)`
              : "Rewards"
          }
          value={<>−<PriceTag price={totals.rewards_discount ?? 0} /></>}
          negative
        />
      )}

      <div className="mt-1 flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <span className="font-semibold text-zinc-900 dark:text-zinc-50">Total</span>
        <PriceTag price={totals.total} className="text-lg font-bold text-zinc-900 dark:text-zinc-50" />
      </div>
    </div>
  );
}
