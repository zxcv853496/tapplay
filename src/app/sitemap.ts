import type { MetadataRoute } from "next";
import { getAllGames, getCategories } from "@/lib/data";
import { SITE_URL } from "@/lib/format";
import { absoluteUrl } from "@/lib/seo";
import { MIN_TOPIC_GAMES, TOPICS, topicGames } from "@/lib/topics";


export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [games, categories] = await Promise.all([getAllGames(), getCategories()]);
  return [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/ranking`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/topics`, changeFrequency: "weekly", priority: 0.7 },
    ...TOPICS.filter((t) => topicGames(t, games).length >= MIN_TOPIC_GAMES).map((t) => ({
      url: `${SITE_URL}/topics/${t.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.4 },
    ...categories
      .filter((c) => games.some((g) => g.categories.some((gc) => gc.id === c.id)))
      .map((c) => ({ url: `${SITE_URL}/category/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...games.map((g) => ({
      url: `${SITE_URL}/games/${g.slug}`,
      lastModified: g.updated_at ?? g.created_at,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      ...(g.cover_url ? { images: [absoluteUrl(g.cover_url)] } : {}),
    })),
  ];
}
