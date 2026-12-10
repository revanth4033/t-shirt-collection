import { ProductNotFoundMessage } from "@/components/products/product-not-found";

/** Safety net for when Proxy can't reach Supabase and lets the request through (Proxy normally answers first). */
export default function ProductNotFound() {
  return <ProductNotFoundMessage />;
}
