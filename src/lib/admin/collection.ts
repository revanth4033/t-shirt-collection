import "server-only";

import { ACTIVE_COLLECTION_ORDER, COLLECTION_COLUMNS, mapCollectionRow, type CollectionRow } from "@/lib/db/collections";
import type { Collection } from "@/types/content";

import { CmsDataError, describeDbError, getAdminClient } from "./db";

type Client = Awaited<ReturnType<typeof getAdminClient>>;

/** The row /collection shows: the first active collection (same rule as the public read). */
async function readActive(supabase: Client) {
  const { data, error } = await supabase
    .from("collections")
    .select(COLLECTION_COLUMNS)
    .eq("is_active", true)
    .order(ACTIVE_COLLECTION_ORDER.column, { ascending: ACTIVE_COLLECTION_ORDER.ascending })
    .limit(1)
    .maybeSingle<CollectionRow>();
  if (error) throw new CmsDataError(describeDbError(error));
  return data;
}

/** For the Collection page panel. Null when there's no active collection. */
export async function getCollectionForAdmin(): Promise<Collection | null> {
  const row = await readActive(await getAdminClient());
  return row ? mapCollectionRow(row) : null;
}

/**
 * Saves the /collection label, headline and description in one UPDATE of the
 * active row. Only these three columns change: id, slug (new products find
 * the collection by it) and is_active are never written, and no row is ever
 * created.
 */
export async function updateActiveCollectionPage(change: { name: string; headline: string; description: string }) {
  const supabase = await getAdminClient();
  const active = await readActive(supabase);
  if (!active) throw new CmsDataError("There's no active collection to update.");

  const { data, error } = await supabase
    .from("collections")
    .update({ name: change.name, headline: change.headline, description: change.description })
    .eq("id", active.id)
    .select("id");
  if (error) throw new CmsDataError(describeDbError(error));
  if (!data?.length) throw new CmsDataError("The database refused the change. Your session may have ended: sign in again.");
}
