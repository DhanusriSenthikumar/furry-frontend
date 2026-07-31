import type { Shipment } from "@/lib/types";

/**
 * The parcel panel on an order page. The tracking URL is built by the backend
 * from the carrier, so this only has to decide whether it has one to link to —
 * a local courier with no tracking page still shows its number.
 */
export default function ShipmentTracker({ shipment }: { shipment: Shipment }) {
  return (
    <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">On its way</h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Shipped {new Date(shipment.shipped_at).toLocaleDateString()}
        </p>
      </div>

      <dl className="mt-3 flex flex-col gap-1.5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500 dark:text-zinc-400">Carrier</dt>
          <dd className="font-medium text-zinc-900 dark:text-zinc-50">{shipment.carrier_name}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-zinc-500 dark:text-zinc-400">Tracking number</dt>
          <dd className="break-all text-right font-mono text-zinc-900 dark:text-zinc-50">
            {shipment.tracking_number}
          </dd>
        </div>
        {shipment.estimated_delivery && (
          <div className="flex justify-between gap-4">
            <dt className="text-zinc-500 dark:text-zinc-400">Estimated delivery</dt>
            <dd className="text-right font-medium text-zinc-900 dark:text-zinc-50">
              {shipment.estimated_delivery}
            </dd>
          </div>
        )}
      </dl>

      {shipment.tracking_url && (
        <a
          href={shipment.tracking_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block rounded-full bg-amber-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
        >
          Track with {shipment.carrier_name} →
        </a>
      )}
    </div>
  );
}
