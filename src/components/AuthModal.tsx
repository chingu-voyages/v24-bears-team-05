"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, LogOut, ShieldCheck, User, X } from "lucide-react";
import { DEMO_GUEST_EMAIL } from "@/lib/coffee-constants";
import { useStore } from "./StoreProvider";

export function AuthModal() {
  const { isAuthOpen, closeAuth, user, guest, login, signup, logout } =
    useStore();
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!isAuthOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result =
        tab === "login"
          ? await login(email, password)
          : await signup(name, email, password);
      if (!result.ok) {
        setError(result.error || "Authentication failed");
      } else {
        setName("");
        setEmail("");
        setPassword("");
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoLogin() {
    setError(null);
    setBusy(true);
    try {
      const result = await login(DEMO_GUEST_EMAIL, "roasterpass");
      if (!result.ok) {
        setError(result.error || "Demo login unavailable");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1512]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Roastery Account"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuth();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#E5DACD] bg-[#FAF6F0] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5DACD] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <User className="h-5 w-5 text-[#B85A3A]" />
            <h2 className="font-editorial text-xl font-semibold text-[#1C1512]">
              Roaster Account
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuth}
            aria-label="Close account modal"
            className="rounded-full p-1.5 text-[#63564D] hover:bg-[#F2EAE0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {user ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#3E5C49]/30 bg-[#3E5C49]/10 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3E5C49]">
                  <CheckCircle2 className="h-4 w-4" />
                  Signed In Roaster
                </div>
                <p className="mt-1.5 font-editorial text-xl font-semibold text-[#1C1512]">
                  {user.name}
                </p>
                <p className="font-mono text-xs text-[#63564D]">{user.email}</p>
              </div>
              <p className="text-sm text-[#63564D]">
                Your bag, Subscribe &amp; Save deliveries, order history, and
                tasting reviews are synced directly to your persistent roastery
                account.
              </p>
              <div className="flex flex-col gap-2.5 pt-1">
                <Link
                  href="/orders"
                  onClick={closeAuth}
                  className="w-full rounded-full bg-[#1C1512] py-2.5 text-center text-sm font-semibold text-[#FAF6F0] hover:bg-[#322620]"
                >
                  View My Orders &amp; Subscriptions
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E5DACD] bg-white py-2.5 text-sm font-semibold text-[#1C1512] hover:bg-[#F2EAE0] cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out (Return to Guest Pass)
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Active Guest Pass Notice */}
              <div className="rounded-2xl border border-[#E5DACD] bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3E5C49]">
                    <ShieldCheck className="h-4 w-4" />
                    Guest Roaster Pass Active
                  </span>
                  <span className="font-mono text-[11px] text-[#63564D]">
                    {guest.name}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#63564D]">
                  No account is required to shop, checkout, reorder, or review.
                  Sign in or create an account below to tie your bag and orders
                  to your own email permanently.
                </p>
              </div>

              {/* Tabs */}
              <div className="grid grid-cols-2 rounded-full border border-[#E5DACD] bg-[#F2EAE0] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setTab("login");
                    setError(null);
                  }}
                  className={`rounded-full py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
                    tab === "login"
                      ? "bg-white text-[#1C1512] shadow-xs"
                      : "text-[#63564D]"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab("signup");
                    setError(null);
                  }}
                  className={`rounded-full py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
                    tab === "signup"
                      ? "bg-white text-[#1C1512] shadow-xs"
                      : "text-[#63564D]"
                  }`}
                >
                  Create Account
                </button>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {tab === "signup" && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-1">
                      Display Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full rounded-xl border border-[#E5DACD] bg-white px-3.5 py-2.5 text-sm text-[#1C1512] focus:border-[#B85A3A] focus:outline-none"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#E5DACD] bg-white px-3.5 py-2.5 text-sm text-[#1C1512] focus:border-[#B85A3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#63564D] mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-[#E5DACD] bg-white px-3.5 py-2.5 text-sm text-[#1C1512] focus:border-[#B85A3A] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-full bg-[#B85A3A] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#9B472B] disabled:opacity-60 cursor-pointer"
                >
                  {busy
                    ? "Please wait..."
                    : tab === "login"
                    ? "Sign In to Roastery"
                    : "Create Persistent Account"}
                </button>
              </form>

              <div className="border-t border-[#E5DACD] pt-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDemoLogin}
                  className="w-full rounded-full border border-[#E5DACD] bg-white py-2 text-xs font-semibold text-[#1C1512] hover:bg-[#F2EAE0] cursor-pointer"
                >
                  Quick Sign In as Demo Roaster (Hannah M.)
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
