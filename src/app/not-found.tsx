import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#B85A3A]">
        404 · Empty Carafe
      </p>
      <h1 className="mt-3 font-editorial text-4xl font-semibold text-[#1C1512]">
        We couldn&apos;t find that roast.
      </h1>
      <p className="mt-3 text-sm text-[#63564D]">
        The bag or brew guide you&apos;re looking for may have finished its
        seasonal harvest. Explore our current roastery lineup instead.
      </p>
      <Link
        href="/beans"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#B85A3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9B472B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Single Origins
      </Link>
    </div>
  );
}
