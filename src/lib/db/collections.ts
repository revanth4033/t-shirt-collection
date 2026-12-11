import { fallbackCollection } from "@/data/fallback-content";
import { parseHeadline } from "@/lib/collection-headline";
import type { Collection } from "@/types/content";

/** A row of public.collections as returned by Supabase. */
export interface CollectionRow {
  id: string;
  name: string | null;
  slug: string;
  description: string | null;
  headline: string | null;
  is_active: boolean;
}

export const COLLECTION_COLUMNS = "id, name, slug, description, headline, is_active";

/**
 * The page shows the first active collection by creation date. The public
 * page, the admin panel and its save action all use this same rule, so they
 * always read and write the same row.
 */
export const ACTIVE_COLLECTION_ORDER = { column: "created_at", ascending: true } as const;

/** Row → Collection. Each empty text field falls back to the original copy on its own. */
export function mapCollectionRow(row: CollectionRow): Collection {
  const headline = parseHeadline(row.headline);
  return {
    id: row.id,
    name: row.name?.trim() ? row.name : fallbackCollection.name,
    slug: row.slug,
    description: row.description?.trim() ? row.description : fallbackCollection.description,
    headline: headline.length ? headline : fallbackCollection.headline,
    isActive: row.is_active,
  };
}
