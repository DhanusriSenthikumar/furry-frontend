/**
 * The one place a price is rendered. Passing `compareAt` turns it into a sale
 * price: the live price, the struck-through "was", and the saving. The server
 * only sends a non-zero `compare_at_price` when it is genuinely higher than the
 * price, so there is no "-0% off" case to guard against here.
 */
export default function PriceTag({
  price,
  compareAt = 0,
  discountPercent = 0,
  className = "",
  accent = "amber",
}: {
  price: number;
  compareAt?: number;
  discountPercent?: number;
  className?: string;
  accent?: "amber" | "emerald";
}) {
  if (compareAt <= price) {
    return <span className={className}>${price.toFixed(2)}</span>;
  }

  return (
    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={className}>${price.toFixed(2)}</span>
      <span className="text-[13px] font-medium text-zinc-400 line-through dark:text-zinc-500">
        ${compareAt.toFixed(2)}
      </span>
      {discountPercent > 0 && (
        <span
          className={`rounded px-1.5 py-0.5 text-[11px] font-extrabold ${
            accent === "emerald"
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
              : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
          }`}
        >
          {discountPercent}% off
        </span>
      )}
    </span>
  );
}
