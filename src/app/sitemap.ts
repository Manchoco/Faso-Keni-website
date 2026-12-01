import type { MetadataRoute } from "next";
import { allPublishedNews } from "@/lib/news";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = process.env.NEXT_PUBLIC_SITE_URL || "https://faso-keni-website.vercel.app";
  let news: { slug: string; updatedAt: Date }[] = [];
  try { news = await allPublishedNews(); } catch { /* base indisponible : plan minimal */ }
  return [
    { url, changeFrequency: "weekly", priority: 1 },
    { url: `${url}/actualites`, changeFrequency: "weekly" },
    { url: `${url}/engagez-vous`, changeFrequency: "monthly" },
    { url: `${url}/mentions-legales`, changeFrequency: "yearly" },
    ...news.map((n) => ({ url: `${url}/actualites/${n.slug}`, lastModified: n.updatedAt })),
  ];
}
