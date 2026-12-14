import React from "react";
import type { Metadata } from "next";
import { getSessionIdentity } from "@/lib/auth";
import { getOrdersForIdentity } from "@/lib/queries";
import { OrdersClient } from "@/components/OrdersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Orders & Subscriptions",
  description:
    "Track freshly roasted Bear Coffee shipments, manage Subscribe & Save deliveries, and reorder your favorite single origins in one click.",
};

export default async function OrdersPage() {
  const identity = await getSessionIdentity();
  const orders = await getOrdersForIdentity(identity);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-2.5">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#B85A3A]">
          Roastery Dispatch Ledger
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#1C1512]">
          Orders &amp; Subscriptions
        </h1>
        <p className="max-w-2xl text-base text-[#63564D]">
          Every bag roasted to order and persisted live in our roastery ledger.
          Track roast status or click <strong>Reorder</strong> on any past
          shipment to load those exact grinds back into your bag.
        </p>
      </div>

      <OrdersClient initialOrders={orders} />
    </div>
  );
}
