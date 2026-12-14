"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Flame,
  Package,
  RefreshCw,
  RotateCw,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";
import type { OrderWithItems } from "@/lib/queries";
import { formatMoney } from "@/lib/coffee-constants";
import { useStore } from "./StoreProvider";

const STATUS_STEPS = [
  { key: "roasted", label: "Roasted", icon: Flame },
  { key: "packed", label: "Packed", icon: Package },
  { key: "shipped", label: "Shipped", icon: Truck },
] as const;

function getStepIndex(status: string): number {
  if (status === "shipped") return 2;
  if (status === "packed") return 1;
  return 0;
}

export function OrdersClient({
  initialOrders,
}: {
  initialOrders: OrderWithItems[];
}) {
  const { user, guest, openAuth, reorderFromOrderNumber } = useStore();
  const [reorderingNumber, setReorderingNumber] = useState<string | null>(null);

  const subscriptions = initialOrders.flatMap((order) =>
    order.items
      .filter((item) => item.purchaseType === "subscription")
      .map((item) => ({
        ...item,
        orderNumber: order.orderNumber,
        createdAt: order.createdAt,
      }))
  );

  async function handleReorder(orderNumber: string) {
    setReorderingNumber(orderNumber);
    await reorderFromOrderNumber(orderNumber);
    setReorderingNumber(null);
  }

  return (
    <div className="space-y-12">
      {/* Active Roaster Pass / Account Strip */}
      <div className="flex flex-col gap-4 rounded-3xl border border-[#E5DACD] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F2EAE0] text-[#B85A3A]">
            <User className="h-5 w-5" />
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#3E5C49] font-semibold">
              {user ? "Registered Roaster Account" : "Guest Roaster Pass Active"}
            </p>
            <p className="font-editorial text-xl font-semibold text-[#1C1512]">
              {user ? user.name : guest.name}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={openAuth}
            className="rounded-full border border-[#E5DACD] bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-[#1C1512] hover:border-[#B85A3A] cursor-pointer"
          >
            {user ? "Manage Account" : "Sign In / Save Account"}
          </button>
          <Link
            href="/beans"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#B85A3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9B472B]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Order Fresh Beans
          </Link>
        </div>
      </div>

      {/* Active Subscriptions Section */}
      {subscriptions.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-[#3E5C49]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#1C1512]">
              Active Subscribe &amp; Save Rotations ({subscriptions.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {subscriptions.map((sub) => (
              <div
                key={`${sub.orderNumber}-${sub.id}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#3E5C49]/30 bg-[#3E5C49]/6 p-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 border border-[#E5DACD]">
                    <img
                      src={sub.productImage}
                      alt={sub.productName}
                      className="h-14 w-auto object-contain pouch-shadow"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#3E5C49] px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                      Every {sub.cadenceWeeks || 2} weeks · 10% OFF
                    </span>
                    <Link
                      href={`/beans/${sub.productSlug}`}
                      className="mt-1 block truncate font-editorial text-lg font-semibold text-[#1C1512] hover:text-[#B85A3A]"
                    >
                      {sub.productName}
                    </Link>
                    <p className="text-xs text-[#63564D]">
                      {sub.roaster} · {sub.size} · {sub.grind} ·{" "}
                      <span className="font-mono font-semibold text-[#1C1512]">
                        {formatMoney(sub.unitPriceCents)}
                      </span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={reorderingNumber === sub.orderNumber}
                  onClick={() => handleReorder(sub.orderNumber)}
                  className="shrink-0 rounded-full border border-[#3E5C49] bg-white px-3.5 py-2 text-xs font-semibold text-[#3E5C49] hover:bg-[#3E5C49] hover:text-white transition-colors cursor-pointer"
                >
                  Ship Early
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Full Order History List */}
      <section className="space-y-5">
        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1512]">
          Roastery Order Ledger ({initialOrders.length})
        </h2>

        {initialOrders.length === 0 ? (
          <div className="rounded-3xl border border-[#E5DACD] bg-white p-12 text-center space-y-3">
            <h3 className="font-editorial text-2xl font-semibold text-[#1C1512]">
              No roastery orders yet
            </h3>
            <p className="text-sm text-[#63564D]">
              Add a fresh single-origin bag to your cart to place your first
              roast-to-order shipment.
            </p>
            <Link
              href="/beans"
              className="mt-2 inline-flex rounded-full bg-[#B85A3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9B472B]"
            >
              Shop Single Origins
            </Link>
          </div>
        ) : (
          <div className="space-y-6" data-testid="orders-list">
            {initialOrders.map((order) => {
              const stepIdx = getStepIndex(order.status);
              return (
                <article
                  key={order.id}
                  data-testid={`order-card-${order.orderNumber}`}
                  className="overflow-hidden rounded-3xl border border-[#E5DACD] bg-white shadow-xs"
                >
                  {/* Order Top Header */}
                  <div className="flex flex-col gap-4 border-b border-[#E5DACD] bg-[#FAF6F0]/80 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        data-testid="order-number-badge"
                        className="rounded-lg bg-[#1C1512] px-3 py-1 font-mono text-sm font-bold text-[#FAF6F0]"
                      >
                        {order.orderNumber}
                      </span>
                      {order.isSampleDemoOrder && (
                        <span className="rounded-full border border-[#3E5C49]/35 bg-[#3E5C49]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#3E5C49]">
                          Sample Past Roast
                        </span>
                      )}
                      <span className="text-xs text-[#63564D]">
                        Placed{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-base font-bold text-[#1C1512] tabular-nums">
                        {formatMoney(order.totalCents)}
                      </span>
                      <button
                        type="button"
                        disabled={reorderingNumber === order.orderNumber}
                        onClick={() => handleReorder(order.orderNumber)}
                        data-testid={`reorder-btn-${order.orderNumber}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#B85A3A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#9B472B] disabled:opacity-60 cursor-pointer"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                        {reorderingNumber === order.orderNumber
                          ? "Adding..."
                          : "Reorder"}
                      </button>
                    </div>
                  </div>

                  {/* Body: Status Timeline + Itemized Bags */}
                  <div className="p-6 space-y-6">
                    {/* 3-Step Roast Timeline */}
                    <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#E5DACD] bg-[#FAF6F0] p-2.5 sm:p-3.5">
                      {STATUS_STEPS.map((st, idx) => {
                        const Icon = st.icon;
                        const completed = idx <= stepIdx;
                        return (
                          <div
                            key={st.key}
                            className={`flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 rounded-xl px-1.5 sm:px-3 py-2.5 sm:py-2 text-center sm:text-left ${
                              completed
                                ? "bg-white text-[#1C1512] shadow-2xs"
                                : "text-[#63564D]/60"
                            }`}
                          >
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                                completed
                                  ? "bg-[#3E5C49] text-white"
                                  : "bg-[#E5DACD] text-[#63564D]"
                              }`}
                            >
                              {completed ? (
                                <CheckCircle2 className="h-4 w-4" />
                              ) : (
                                <Icon className="h-3.5 w-3.5" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold whitespace-nowrap">
                                {st.label}
                              </p>
                              <p className="hidden sm:block text-[10px] text-[#63564D]">
                                {idx === 0
                                  ? "Small drum"
                                  : idx === 1
                                  ? "Valve sealed"
                                  : "Dispatched"}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Items */}
                    <div className="divide-y divide-[#F2EAE0]">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <Link
                              href={`/beans/${item.productSlug}`}
                              className="flex h-16 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F2EAE0] p-1.5"
                            >
                              <img
                                src={item.productImage}
                                alt={item.productName}
                                className="h-14 w-auto object-contain pouch-shadow"
                              />
                            </Link>
                            <div className="min-w-0">
                              <Link
                                href={`/beans/${item.productSlug}`}
                                className="font-editorial text-lg font-semibold text-[#1C1512] hover:text-[#B85A3A]"
                              >
                                {item.productName}
                              </Link>
                              <p className="text-xs text-[#63564D]">
                                {item.roaster} · {item.size} · {item.grind} ·
                                Qty {item.quantity}
                              </p>
                              {item.purchaseType === "subscription" && (
                                <span className="mt-1 inline-block rounded-full bg-[#3E5C49]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#3E5C49]">
                                  Subscribe &amp; Save (Every{" "}
                                  {item.cadenceWeeks || 2} wks)
                                </span>
                              )}
                            </div>
                          </div>

                          <span className="font-mono text-sm font-semibold text-[#1C1512] tabular-nums shrink-0">
                            {formatMoney(item.unitPriceCents * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Shipping & Breakdown Footer */}
                    <div className="flex flex-col gap-3 border-t border-[#E5DACD] pt-4 text-xs text-[#63564D] sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="font-semibold text-[#1C1512]">
                          Shipping to {order.customerName}
                        </p>
                        <p>{order.shippingAddress}</p>
                        <p className="font-mono">{order.customerEmail}</p>
                      </div>
                      <div className="space-y-0.5 text-left sm:text-right font-mono tabular-nums">
                        <p>Subtotal: {formatMoney(order.subtotalCents)}</p>
                        {order.discountCents > 0 && (
                          <p className="text-[#3E5C49]">
                            Subscribe Discount: -{formatMoney(order.discountCents)}
                          </p>
                        )}
                        <p>
                          Shipping:{" "}
                          {order.shippingCents === 0
                            ? "FREE"
                            : formatMoney(order.shippingCents)}
                        </p>
                        <p className="font-bold text-sm text-[#1C1512]">
                          Total: {formatMoney(order.totalCents)}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
