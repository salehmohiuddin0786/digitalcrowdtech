import React from "react";
import { Tag, Sparkles } from "lucide-react";
import OffersClient from "./OffersClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Special Offers & Promotions | Digital Crowd Technologies",
  description:
    "Explore active limited-time deals, launch discounts, and promotional coupon codes on Digital Crowd Technologies software products.",
  alternates: {
    canonical: "https://digitalcrowdtech.in/offers",
  },
};

async function getOffersPageData() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
  try {
    const [offersRes, productsRes] = await Promise.all([
      fetch(`${apiBase}/api/offers/active`, { cache: "no-store" }),
      fetch(`${apiBase}/api/products`, { cache: "no-store" }),
    ]);

    const offersData = offersRes.ok ? await offersRes.json() : { offers: [] };
    const productsData = productsRes.ok ? await productsRes.json() : { items: [] };

    return {
      offers: Array.isArray(offersData.offers) ? offersData.offers : [],
      products: Array.isArray(productsData.items) ? productsData.items : [],
    };
  } catch {
    return { offers: [], products: [] };
  }
}

export default async function OffersPage() {
  const { offers, products } = await getOffersPageData();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative pt-14 pb-16 md:pt-20 md:pb-20 overflow-hidden border-b border-[#26344F]/60 [html.light_&]:border-slate-200">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[300px] bg-gradient-to-tr from-[#F87000]/15 to-[#2F7DE1]/15 blur-[130px] pointer-events-none -z-10 rounded-full" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F87000]/10 border border-[#F87000]/25 text-[#F87000] mb-5">
            <Sparkles size={14} />
            <span>Dynamic Promotions &amp; Exclusive Deals</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white [html.light_&]:text-[#0A2540] tracking-tight">
            Special Offers &amp;{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F87000] to-[#2F7DE1]">
              Limited-Time Deals
            </span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-300 [html.light_&]:text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Save on turnkey web applications, SaaS platforms, and custom software packages. All active offers are verified live at checkout.
          </p>
        </div>
      </section>

      {/* Active Offers Grid */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2 text-sm font-bold text-white [html.light_&]:text-[#0A2540]">
              <Tag size={16} className="text-[#F87000]" />
              <span>{offers.length} Active {offers.length === 1 ? "Offer" : "Offers"} Available</span>
            </div>
          </div>

          <OffersClient offers={offers} products={products} />
        </div>
      </section>
    </div>
  );
}
