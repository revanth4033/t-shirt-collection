import "server-only";

import { mapProductRow, PRODUCT_COLUMNS, type AdminProduct, type ProductRow } from "@/lib/db/products";

import { CmsDataError, describeDbError, getAdminClient } from "./db";

export type ProductFilter = "all" | "published" | "draft" | "featured";

export function parseFilter(value: unknown): ProductFilter {
  return value === "published" || value === "draft" || value === "featured" ? value : "all";
}

/** Removes characters with meaning in PostgREST filter syntax. */
function sanitizeSearch(value: string) {
  return value.replace(/[,()%*\\:]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}

export async function listProducts({ search = "", filter = "all" }: { search?: string; filter?: ProductFilter }) {
  const supabase = await getAdminClient();
  let query = supabase.from("products").select(PRODUCT_COLUMNS).order("updated_at", { ascending: false });

  if (filter === "published") query = query.eq("is_published", true);
  if (filter === "draft") query = query.eq("is_published", false);
  if (filter === "featured") query = query.eq("is_featured", true);

  const term = sanitizeSearch(search);
  if (term) query = query.or(`name.ilike.*${term}*,product_code.ilike.*${term}*`);

  const { data, error } = await query.returns<ProductRow[]>();
  if (error) throw new CmsDataError(describeDbError(error));
  return data.map(mapProductRow);
}

export async function getProduct(id: string): Promise<AdminProduct | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await getAdminClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("id", id)
    .maybeSingle<ProductRow>();
  if (error) throw new CmsDataError(describeDbError(error));
  return data ? mapProductRow(data) : null;
}

export interface DashboardStats {
  total: number;
  published: number;
  drafts: number;
  featured: number;
  recent: AdminProduct[];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await getAdminClient();
  const count = () => supabase.from("products").select("id", { count: "exact", head: true });

  const [total, published, featured, recent] = await Promise.all([
    count(),
    count().eq("is_published", true),
    count().eq("is_featured", true),
    supabase.from("products").select(PRODUCT_COLUMNS).order("updated_at", { ascending: false }).limit(5).returns<ProductRow[]>(),
  ]);

  const failed = [total, published, featured, recent].find((result) => result.error);
  if (failed?.error) throw new CmsDataError(describeDbError(failed.error));

  const totalCount = total.count ?? 0;
  const publishedCount = published.count ?? 0;
  return {
    total: totalCount,
    published: publishedCount,
    drafts: totalCount - publishedCount,
    featured: featured.count ?? 0,
    recent: (recent.data ?? []).map(mapProductRow),
  };
}
