import type { DeliveryInfoSettings } from "@/types/content";

import { DeliveryInfoBox } from "./delivery";

/**
 * "How ordering works" on product pages (public page and admin preview),
 * followed by the delivery box from Website settings.
 */
export function OrderingNotes({ deliveryInfo }: { deliveryInfo: DeliveryInfoSettings }) {
  return (
    <section aria-labelledby="ordering-notes">
      <h2 id="ordering-notes" className="text-sm text-ash">
        How ordering works
      </h2>
      <p className="mt-2 max-w-copy text-bone/85">
        Choose your size and message us on WhatsApp with this design. We confirm
        the order and delivery with you directly in the chat. There is no online
        checkout.
      </p>
      <DeliveryInfoBox info={deliveryInfo} />
    </section>
  );
}
