"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { BearSealLogo } from "./BearSealLogo";
import { useStore } from "./StoreProvider";

const NAV_LINKS = [
  { href: "/beans", label: "Shop Beans" },
  { href: "/brew-guides", label: "Brew Guides" },
  { href: "/orders", label: "Orders" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { cart, user, guest, openCart, openAuth, openQuiz } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeName = user ? user.name : guest.name;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DACD] bg-[#FAF6F0]/92 backdrop-blur-md">
      {/* Subtle direct-trade announcement bar */}
      <div className="bg-[#1C1512] text-[#FAF6F0] text-xs py-1.5 px-4 text-center tracking-wide">
        <span className="font-mono text-[#E8C5A5]">ROASTED TO ORDER</span>
        <span className="mx-2 opacity-50">•</span>
        <span>Free nationwide roastery shipping on orders $45+</span>
        <span className="hidden sm:inline">
          <span className="mx-2 opacity-50">•</span>
          <span className="text-[#A8C9B3]">Save 10% with Subscribe &amp; Save</span>
        </span>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85A3A] rounded-lg"
        >
          <BearSealLogo className="h-10 w-10 transition-transform duration-300 group-hover:scale-105" />
          <div className="flex flex-col leading-none">
            <span className="font-editorial text-xl font-semibold text-[#1C1512] tracking-tight">
              Bear Coffee
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#63564D] mt-0.5">
              Roastery Collective
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_LINKS.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/" && pathname?.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "text-[#B85A3A] bg-[#F2EAE0]"
                    : "text-[#1C1512]/80 hover:text-[#1C1512] hover:bg-[#F2EAE0]/60"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={openQuiz}
            className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-[#B85A3A]/35 bg-[#B85A3A]/10 px-3.5 py-1.5 text-sm font-semibold text-[#9B472B] transition-colors hover:bg-[#B85A3A] hover:text-[#FAF6F0] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Get Matched
          </button>
        </nav>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openAuth}
            data-testid="account-trigger"
            className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#E5DACD] bg-white/80 px-3 py-1.5 text-xs font-medium text-[#1C1512] transition-colors hover:border-[#B85A3A]/50 hover:bg-white cursor-pointer"
            title={user ? `Signed in as ${user.email}` : "Guest Roaster Pass active — click to Sign In or Sign Up"}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                user ? "bg-[#3E5C49]" : "bg-[#B85A3A]"
              }`}
            />
            <User className="h-3.5 w-3.5 text-[#63564D]" />
            <span className="max-w-[130px] truncate">{activeName}</span>
          </button>

          <button
            type="button"
            onClick={openCart}
            data-testid="bag-trigger"
            aria-label={`Open roastery bag (${cart.itemCount} items)`}
            className="relative inline-flex items-center gap-2 rounded-full bg-[#1C1512] px-3.5 py-2 text-sm font-medium text-[#FAF6F0] transition-colors hover:bg-[#322620] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden xs:inline">Bag</span>
            <span
              data-testid="bag-count"
              className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B85A3A] px-1.5 font-mono text-xs font-semibold text-white tabular-nums"
            >
              {cart.itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex lg:hidden items-center justify-center rounded-full border border-[#E5DACD] bg-white p-2 text-[#1C1512] hover:bg-[#F2EAE0]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5DACD] bg-[#FAF6F0] px-4 py-4 shadow-md">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.href ||
                (link.href !== "/" && pathname?.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-base font-medium ${
                    active
                      ? "bg-[#F2EAE0] text-[#B85A3A]"
                      : "text-[#1C1512] hover:bg-[#F2EAE0]/60"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openQuiz();
              }}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#B85A3A] px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Sparkles className="h-4 w-4" />
              Take the Bean Matcher Quiz
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openAuth();
              }}
              className="mt-1 inline-flex items-center justify-between rounded-xl border border-[#E5DACD] bg-white px-4 py-2.5 text-sm font-medium text-[#1C1512]"
            >
              <span className="inline-flex items-center gap-2">
                <User className="h-4 w-4 text-[#63564D]" />
                {activeName}
              </span>
              <span className="text-xs text-[#B85A3A] font-semibold">
                {user ? "Account" : "Sign In / Join"}
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
