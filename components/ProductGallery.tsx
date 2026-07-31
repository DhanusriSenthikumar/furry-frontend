"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * The product hero. With one image it is a plain framed photo; with several it
 * grows a thumbnail rail. Selection is the only state, so a product with a
 * single image renders identically to what shipped before the gallery existed.
 */
export default function ProductGallery({
  images,
  alt,
  accent = "amber",
}: {
  images: string[];
  alt: string;
  accent?: "amber" | "emerald";
}) {
  const [active, setActive] = useState(0);
  const shown = images.length > 0 ? images : [`https://placehold.co/600x600.png?text=${encodeURIComponent(alt)}`];
  const current = shown[Math.min(active, shown.length - 1)];

  const activeRing =
    accent === "emerald"
      ? "border-emerald-600 ring-2 ring-emerald-600/20"
      : "border-amber-600 ring-2 ring-amber-600/20";

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-800">
        <Image
          src={current}
          alt={shown.length > 1 ? `${alt} — image ${active + 1} of ${shown.length}` : alt}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
          priority
        />
      </div>

      {shown.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label={`${alt} images`}>
          {shown.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show image ${index + 1}`}
              aria-pressed={index === active}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                index === active
                  ? activeRing
                  : "border-zinc-200 opacity-70 hover:opacity-100 dark:border-zinc-700"
              }`}
            >
              <Image src={image} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
