import type { MetadataRoute } from "next";
import { getAllGames, getCategories } from "@/lib/data";
import { SITE_URL } from "@/lib/format";


export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [games, categories] = await Promise.all([getAllGames(), getCategories()]);
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/ranking`, changeFrequency: "daily", priority: 0.8 },
    ...categories.map((c) => ({ url: `${SITE_URL}/category/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...games.map((g) => ({ url: `${SITE_URL}/games/${g.slug}`, lastModified: g.created_at, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
