import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getAllProductsWithStats } from "@/lib/queries";
import type { ProductWithStats } from "@/lib/coffee-constants";
import { StoreProvider } from "@/components/StoreProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BagDrawer } from "@/components/BagDrawer";
import { AuthModal } from "@/components/AuthModal";
import { BeanMatcherModal } from "@/components/BeanMatcherQuiz";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Bear Coffee — Small-Batch Specialty Roastery",
    template: "%s | Bear Coffee Roastery",
  },
  description:
    "Direct-trade single-origin specialty coffees roasted to order by Bear Coffee, Geckos, and Tucans. Interactive Bean Matcher, live brew timers, and flexible subscriptions.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let initialProducts: ProductWithStats[] = [];
  if (process.env.DATABASE_URL) {
    try {
      initialProducts = await getAllProductsWithStats();
    } catch {
      initialProducts = [];
    }
  }

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#1C1512] antialiased">
        <StoreProvider initialProducts={initialProducts}>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <BagDrawer />
          <AuthModal />
          <BeanMatcherModal />
        </StoreProvider>
      </body>
    </html>
  );
}
