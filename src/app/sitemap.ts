import { createClient } from "@supabase/supabase-js";
import type { MetadataRoute } from "next";
import { BLOG_ARTICLES } from "@/lib/blog-data";
import { getSiteUrl, ISLANDS } from "@/lib/constants";
import type { Database } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1,
    },
    {
      url: `${siteUrl}/pros`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.95,
    },
    {
      url: `${siteUrl}/annonces`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.95,
    },
    {
      url: `${siteUrl}/entraide`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    ...ISLANDS.map((island) => ({
      url: `${siteUrl}/iles/${island.code}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    {
      url: `${siteUrl}/explorer`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.85,
    },
    {
      url: `${siteUrl}/publier`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...BLOG_ARTICLES.map((article) => ({
      url: `${siteUrl}/blog/${article.slug}`,
      lastModified: new Date(article.datetime),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${siteUrl}/boutique`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/qui-sommes-nous`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/faq`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/plan-du-site`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${siteUrl}/mentions-legales`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/cgu`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/confidentialite`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/accessibilite`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return staticEntries;
  }

  try {
    const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [categoriesRes, listingsRes] = await Promise.all([
      supabase
        .from("categories")
        .select("slug")
        .order("display_order", { ascending: true }),
      supabase
        .from("public_listings")
        .select("slug, updated_at")
        .order("updated_at", { ascending: false })
        .limit(1000),
    ]);

    const categoryEntries: MetadataRoute.Sitemap = (
      categoriesRes.data ?? []
    ).map((cat) => ({
      url: `${siteUrl}/categorie/${cat.slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    }));

    const listingEntries: MetadataRoute.Sitemap = (listingsRes.data ?? []).map(
      (item) => ({
        url: `${siteUrl}/fiche/${item.slug}`,
        lastModified: new Date(item.updated_at),
        changeFrequency: "weekly",
        priority: 0.8,
      }),
    );

    return [...staticEntries, ...categoryEntries, ...listingEntries];
  } catch {
    return staticEntries;
  }
}
