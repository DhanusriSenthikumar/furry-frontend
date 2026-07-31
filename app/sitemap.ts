import type { MetadataRoute } from "next";
import type { Category, Product } from "@/lib/types";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function getJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
    if (!res.ok) return fallback;
    return res.json();
  } catch {
    // The sitemap must still build when the API is down — fall back to statics.
    return fallback;
  }
}

/** The API caps page_size at 100, so walk pages until one comes back short. */
async function getAllProducts(maxPages = 20): Promise<Product[]> {
  const all: Product[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const batch = await getJson<Product[]>(`/products?page=${page}&page_size=100`, []);
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([
    getAllProducts(),
    getJson<Category[]>("/categories", []),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/products`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/plants`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
  ];

  // Each category links into whichever storefront actually lists it.
  const categoryRoutes: MetadataRoute.Sitemap = categories.map((category) => ({
    url:
      category.kind === "plant"
        ? `${SITE_URL}/plants?category_id=${category.id}`
        : `${SITE_URL}/products?category_id=${category.id}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${SITE_URL}/products/${product.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
