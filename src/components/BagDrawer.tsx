"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  GRIND_OPTIONS,
  formatMoney,
  type GrindOption,
} from "@/lib/coffee-constants";
import { useStore } from "./StoreProvider";

export function BagDrawer() {
  const router = useRouter();
  const {
    cart,
    isCartOpen,
    closeCart,
    updateCartItem,
    removeCartItem,
    setCartDirect,
    user,
    guest,
    lastPlacedOrder,
    setLastPlacedOrder,
    notify,
  } = useStore();

  const [view, setView] = useState<"bag" | "checkout" | "confirmed">("bag");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [street, setStreet] = useState("742 Roastery Row, Apt 4B");
  const [city, setCity] = useState("Portland");
  const [stateCode, setStateCode] = useState("OR");
  const [postalCode, setPostalCode] = useState("97205");

  useEffect(() => {
    if (isCartOpen) {
      if (lastPlacedOrder) {
        setView("confirmed");
      } else {
        setView("bag");
      }
      setCustomerName((prev) =>
        prev || (user ? user.name : guest.name.replace(" (Guest)", ""))
      );
      setCustomerEmail((prev) => prev || (user ? user.email : guest.email));
      setFormError(null);
    }
  }, [isCartOpen, lastPlacedOrder, user, guest]);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const shippingPct = Math.min(
    100,
    Math.round((cart.subtotalCents / cart.freeShippingThresholdCents) * 100)
  );

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          street,
          city,
          state: stateCode,
          postalCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Could not place order");
        return;
      }
      setCartDirect(data.cart);
      setLastPlacedOrder(data.order);
      setView("confirmed");
      notify(`Order ${data.order.orderNumber} queued for roasting!`, "success");
    } catch {
      setFormError("Network error submitting order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1512]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Roastery Shopping Bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeCart();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#FAF6F0] shadow-2xl border-l border-[#E5DACD]">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E5DACD] px-5 py-4 bg-white/70">
          <div className="flex items-center gap-2.5">
            {view === "checkout" && (
              <button
                type="button"
                onClick={() => setView("bag")}
                aria-label="Back to bag"
                className="rounded-full p-1 text-[#63564D] hover:bg-[#F2EAE0] hover:text-[#1C1512] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <ShoppingBag className="h-5 w-5 text-[#B85A3A]" />
            <h2 className="font-editorial text-xl font-semibold text-[#1C1512]">
              {view === "bag"
                ? `Your Roastery Bag (${cart.itemCount})`
                : view === "checkout"
                ? "Roastery Checkout"
                : "Order Confirmed"}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag drawer"
            className="rounded-full p-1.5 text-[#63564D] transition-colors hover:bg-[#F2EAE0] hover:text-[#1C1512] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Bar (shown in bag view when items exist) */}
        {view === "bag" && cart.items.length > 0 && (
          <div className="border-b border-[#E5DACD] bg-[#F2EAE0]/70 px-5 py-3">
            <div className="flex items-center justify-between text-xs font-medium text-[#1C1512] mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-[#3E5C49]" />
                {cart.freeShippingRemainingCents === 0 ? (
                  <span className="text-[#3E5C49] font-semibold">
                    Free Roastery Shipping Unlocked!
                  </span>
                ) : (
                  <span>
                    Add{" "}
                    <strong className="font-mono text-[#B85A3A]">
                      {formatMoney(cart.freeShippingRemainingCents)}
                    </strong>{" "}
                    for Free Shipping
                  </span>
                )}
              </span>
              <span className="font-mono text-[11px] text-[#63564D]">
                {shippingPct}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5DACD]">
              <div
                className="h-full rounded-full bg-[#3E5C49] transition-all duration-300"
                style={{ width: `${shippingPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {view === "confirmed" && lastPlacedOrder ? (
            <div className="space-y-5 py-2" data-testid="order-confirmation">
              <div className="overflow-hidden rounded-2xl border border-[#E5DACD] bg-white">
                <div className="relative h-40 w-full bg-[#F2EAE0]">
                  <img
                    src="/images/editorial/order-success.webp"
                    alt="Bear Coffee order confirmation"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1C1512]/70 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 flex items-center gap-2 text-white">
                    <CheckCircle2 className="h-5 w-5 text-[#A8C9B3]" />
                    <span className="font-semibold text-sm">
                      Queued for Fresh Roasting
                    </span>
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider text-[#63564D]">
                      Order Number
                    </span>
                    <span
                      data-testid="confirmed-order-number"
                      className="rounded-md bg-[#F2EAE0] px-2.5 py-1 font-mono text-sm font-bold text-[#1C1512]"
                    >
                      {lastPlacedOrder.orderNumber}
                    </span>
                  </div>
                  <p className="text-sm text-[#63564D] leading-relaxed">
                    Thank you,{" "}
                    <strong className="text-[#1C1512]">
                      {lastPlacedOrder.customerName}
                    </strong>
                    ! Your single-origin bags are scheduled for our next small-batch
                    roast and shipping to{" "}
                    <span className="text-[#1C1512]">
                      {lastPlacedOrder.shippingAddress}
                    </span>
                    .
                  </p>
                  <div className="border-t border-[#E5DACD] pt-3 space-y-2">
                    {lastPlacedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="text-[#1C1512]">
                          {item.quantity}× {item.productName} ({item.size} ·{" "}
                          {item.grind})
                        </span>
                        <span className="font-mono font-medium text-[#1C1512]">
                          {formatMoney(item.unitPriceCents * item.quantity)}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between border-t border-dashed border-[#E5DACD] pt-2 text-sm font-semibold text-[#1C1512]">
                      <span>Total Paid</span>
                      <span className="font-mono">
                        {formatMoney(lastPlacedOrder.totalCents)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    closeCart();
                    router.push("/orders");
                    router.refresh();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#B85A3A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9B472B] cursor-pointer"
                >
                  View Order History
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLastPlacedOrder(null);
                    setView("bag");
                    closeCart();
                  }}
                  className="w-full rounded-full border border-[#E5DACD] bg-white px-5 py-2.5 text-sm font-medium text-[#1C1512] hover:bg-[#F2EAE0] cursor-pointer"
                >
                  Continue Browsing Beans
                </button>
              </div>
            </div>
          ) : view === "checkout" ? (
            <form
              id="roastery-checkout-form"
              onSubmit={handleCheckoutSubmit}
              className="space-y-4"
            >
              <div className="rounded-xl border border-[#E5DACD] bg-white p-3.5 text-xs text-[#63564D]">
                <span className="font-semibold text-[#1C1512]">
                  Roastery Direct Checkout:
                </span>{" "}
                No external payment redirect required — your order persists
                directly to our Neon Postgres roastery ledger and appears
                immediately in Order History.
              </div>

              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Hannah Morales"
                  className="w-full rounded-xl border border-[#E5DACD] bg-white px-3.5 py-2.5 text-sm text-[#1C1512] focus:border-[#B85A3A] focus:outline-none focus:ring-2 focus:ring-[#B85A3A]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-1">
                  Email for Roast Dispatch
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#E5DACD] bg-white px-3.5 py-2.5 text-sm text-[#1C1512] focus:border-[#B85A3A] focus:outline-none focus:ring-2 focus:ring-[#B85A3A]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-1">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="742 Roastery Row, Apt 4B"
                  className="w-full rounded-xl border border-[#E5DACD] bg-white px-3.5 py-2.5 text-sm text-[#1C1512] focus:border-[#B85A3A] focus:outline-none focus:ring-2 focus:ring-[#B85A3A]/20"
                />
              </div>

              <div className="grid grid-cols-6 gap-2.5">
                <div className="col-span-3">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DACD] bg-white px-3 py-2.5 text-sm text-[#1C1512] focus:border-[#B85A3A] focus:outline-none"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    required
                    value={stateCode}
                    onChange={(e) => setStateCode(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DACD] bg-white px-2.5 py-2.5 text-sm text-[#1C1512] focus:border-[#B85A3A] focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-1">
                    ZIP
                  </label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DACD] bg-white px-3 py-2.5 text-sm font-mono text-[#1C1512] focus:border-[#B85A3A] focus:outline-none"
                  />
                </div>
              </div>

              {/* Order Summary Snapshot */}
              <div className="rounded-xl border border-[#E5DACD] bg-[#F2EAE0]/60 p-4 space-y-1.5 text-xs">
                <p className="font-semibold text-[#1C1512] mb-2">
                  Order Summary ({cart.itemCount}{" "}
                  {cart.itemCount === 1 ? "bag" : "bags"})
                </p>
                {cart.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between text-[#63564D]"
                  >
                    <span className="truncate pr-2">
                      {item.quantity}× {item.productName} ({item.size})
                    </span>
                    <span className="font-mono text-[#1C1512]">
                      {formatMoney(item.lineTotalCents)}
                    </span>
                  </div>
                ))}
              </div>
            </form>
          ) : cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12 px-4">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F2EAE0] text-[#B85A3A]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="font-editorial text-xl font-semibold text-[#1C1512]">
                Your roastery bag is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-[#63564D]">
                Explore 9 small-batch single origins roasted weekly by Bear
                Coffee, Geckos, and Tucans.
              </p>
              <Link
                href="/beans"
                onClick={closeCart}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#B85A3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9B472B]"
              >
                Shop Single Origins
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3.5" data-testid="bag-items-list">
              {cart.items.map((item) => {
                const isSub = item.purchaseType === "subscription";
                return (
                  <div
                    key={item.id}
                    data-testid="bag-item"
                    className="rounded-2xl border border-[#E5DACD] bg-white p-3.5 shadow-xs"
                  >
                    <div className="flex gap-3.5">
                      {/* Pouch Thumbnail */}
                      <Link
                        href={`/beans/${item.productSlug}`}
                        onClick={closeCart}
                        className="relative flex h-24 w-20 shrink-0 items-center justify-center rounded-xl bg-[#F2EAE0] p-2"
                        style={{
                          backgroundImage: `radial-gradient(circle at 50% 55%, ${item.accentColor}45 0%, transparent 72%)`,
                        }}
                      >
                        <img
                          src={item.imagePath}
                          alt={item.productName}
                          className="h-20 w-auto object-contain pouch-shadow"
                        />
                      </Link>

                      {/* Item Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-wider text-[#63564D]">
                              {item.roaster} · {item.size}
                            </p>
                            <Link
                              href={`/beans/${item.productSlug}`}
                              onClick={closeCart}
                              className="font-editorial text-base font-semibold text-[#1C1512] hover:text-[#B85A3A]"
                            >
                              {item.productName}
                            </Link>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeCartItem(item.id)}
                            aria-label={`Remove ${item.productName}`}
                            className="rounded-lg p-1 text-[#63564D] hover:bg-[#F2EAE0] hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Grind Select */}
                        <div className="mt-2 flex items-center gap-2">
                          <label className="text-[11px] text-[#63564D]">
                            Grind:
                          </label>
                          <select
                            value={item.grind}
                            onChange={(e) =>
                              updateCartItem(item.id, {
                                grind: e.target.value as GrindOption,
                              })
                            }
                            aria-label={`Grind for ${item.productName}`}
                            className="rounded-lg border border-[#E5DACD] bg-[#FAF6F0] px-2 py-0.5 text-xs font-medium text-[#1C1512] focus:border-[#B85A3A] focus:outline-none"
                          >
                            {GRIND_OPTIONS.map((g) => (
                              <option key={g} value={g}>
                                {g}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Subscribe & Save Toggle inside Drawer */}
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartItem(item.id, {
                                purchaseType: isSub
                                  ? "one_time"
                                  : "subscription",
                                cadenceWeeks: isSub ? null : 2,
                              })
                            }
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                              isSub
                                ? "bg-[#3E5C49] text-white"
                                : "border border-[#3E5C49]/40 bg-[#3E5C49]/10 text-[#3E5C49] hover:bg-[#3E5C49]/20"
                            }`}
                          >
                            <RefreshCw className="h-3 w-3" />
                            {isSub
                              ? `Subscribed (-10%)`
                              : "Subscribe & Save 10%"}
                          </button>
                          {isSub && (
                            <select
                              value={item.cadenceWeeks || 2}
                              onChange={(e) =>
                                updateCartItem(item.id, {
                                  purchaseType: "subscription",
                                  cadenceWeeks: Number(e.target.value),
                                })
                              }
                              aria-label="Subscription delivery cadence"
                              className="rounded-md border border-[#E5DACD] bg-white px-1.5 py-0.5 text-[11px] text-[#1C1512]"
                            >
                              <option value={2}>Every 2 wks</option>
                              <option value={4}>Every 4 wks</option>
                            </select>
                          )}
                        </div>

                        {/* Stepper & Price */}
                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[#E5DACD] bg-[#FAF6F0]">
                            <button
                              type="button"
                              onClick={() =>
                                updateCartItem(item.id, {
                                  quantity: item.quantity - 1,
                                })
                              }
                              aria-label="Decrease quantity"
                              className="p-1.5 text-[#1C1512] hover:text-[#B85A3A] cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-6 text-center font-mono text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateCartItem(item.id, {
                                  quantity: item.quantity + 1,
                                })
                              }
                              aria-label="Increase quantity"
                              className="p-1.5 text-[#1C1512] hover:text-[#B85A3A] cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="text-right font-mono tabular-nums">
                            {item.lineDiscountCents > 0 && (
                              <span className="mr-1.5 text-xs text-[#63564D] line-through">
                                {formatMoney(
                                  item.baseUnitPriceCents * item.quantity
                                )}
                              </span>
                            )}
                            <span className="text-sm font-bold text-[#1C1512]">
                              {formatMoney(item.lineTotalCents)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {view !== "confirmed" && cart.items.length > 0 && (
          <div className="border-t border-[#E5DACD] bg-white px-5 py-4 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#63564D]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#1C1512]">
                  {formatMoney(cart.rawSubtotalCents)}
                </span>
              </div>
              {cart.discountCents > 0 && (
                <div
                  data-testid="bag-discount"
                  className="flex justify-between text-[#3E5C49] font-medium"
                >
                  <span>Subscribe &amp; Save (10%)</span>
                  <span className="font-mono tabular-nums">
                    -{formatMoney(cart.discountCents)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#63564D]">
                <span>Roastery Courier</span>
                <span className="font-mono tabular-nums text-[#1C1512]">
                  {cart.shippingCents === 0
                    ? "FREE"
                    : formatMoney(cart.shippingCents)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E5DACD] pt-2 text-base font-bold text-[#1C1512]">
                <span>Estimated Total</span>
                <span
                  data-testid="bag-total"
                  className="font-mono tabular-nums"
                >
                  {formatMoney(cart.totalCents)}
                </span>
              </div>
            </div>

            {view === "bag" ? (
              <button
                key="proceed-checkout-btn"
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setView("checkout");
                }}
                data-testid="proceed-checkout-btn"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#B85A3A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9B472B] cursor-pointer"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                key="place-order-btn"
                type="submit"
                form="roastery-checkout-form"
                disabled={submitting}
                data-testid="place-order-btn"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#B85A3A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9B472B] disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? "Scheduling Roast..."
                  : `Place Order · ${formatMoney(cart.totalCents)}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
