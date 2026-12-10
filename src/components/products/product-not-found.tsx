import { NotFoundMessage } from "@/components/ui/not-found-message";

/** Branded "design not found" body, shown inside the site header and footer. */
export function ProductNotFoundMessage() {
  return (
    <div className="container-site flex min-h-[80svh] items-center pt-(--spacing-header) pb-section">
      <NotFoundMessage
        title="This design isn't in the drop"
        description="It may have been renamed or taken down. Every available design is in the collection."
        action={{ label: "Browse the collection", href: "/collection" }}
      />
    </div>
  );
}
