import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Package,
} from "lucide-react";
import SectionHeading from "../Component/SectionHeading";
import WhyChooseSection from "../Component/WhyChooseSection";
import ProductsClient from "./ProductsClient";
import { PRODUCTS } from "../data/products";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Turnkey Digital Products & SaaS Web Applications | Digital Crowd Technologies",
  description:
    "Explore ready-to-deploy digital products built by Digital Crowd Technologies: Food Delivery & Grocery Ecosystem (Ruchi Bazzar), School Management ERP, Retail E-Commerce, and Agency Platforms with live website demos.",
  alternates: {
    canonical: "https://digitalcrowdtech.in/products",
  },
};

async function getProductsData() {
  try {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
    const res = await fetch(`${apiBase}/api/products`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data.ok && Array.isArray(data.items) && data.items.length > 0) {
        return data.items.map((p) => ({
          ...p,
          technologies: typeof p.technologies === "string" ? JSON.parse(p.technologies || "[]") : (p.technologies || []),
          features: typeof p.features === "string" ? JSON.parse(p.features || "[]") : (p.features || []),
        }));
      }
    }
  } catch (err) {
    // Graceful fallback to static PRODUCTS
  }
  return PRODUCTS;
}

export default async function ProductsPage() {
  const productList = await getProductsData();

  return (
    <div className="flex flex-col">
      {/* 1. HERO */}
      <section className="relative pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden border-b border-[#26344F]/60 [html.light_&]:border-slate-200">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-[#2F7DE1]/15 to-[#F87000]/10 blur-[130px] pointer-events-none -z-10 rounded-full" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-500/20 text-blue-400 mb-6 backdrop-blur-md">
            <Package size={14} className="text-[#F87000]" />
            <span>Turnkey Web Applications &amp; Digital Products</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white [html.light_&]:text-[#0A2540] tracking-tight leading-tight">
            Ready-to-Deploy <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2F7DE1] to-[#F87000]">
              Digital Web Products
            </span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-300 [html.light_&]:text-slate-600 leading-relaxed">
            Stop building from scratch or paying recurring monthly SaaS commissions. We engineer complete, verified digital platforms with customer storefronts, admin suites, and dedicated databases you 100% own.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-xs text-slate-300 [html.light_&]:text-slate-700">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-card-premium font-medium">
              <CheckCircle2 size={13} className="text-emerald-400" />
              100% Full Source Code Ownership
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-card-premium font-medium">
              <CheckCircle2 size={13} className="text-blue-400" />
              Live Interactive Storefront Demos
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-card-premium font-medium">
              <CheckCircle2 size={13} className="text-[#F87000]" />
              Transparent Starting Pricing
            </span>
          </div>
        </div>
      </section>

      {/* 2. PRODUCTS SHOWCASE */}
      <section className="py-16 md:py-24 bg-transparent border-b border-white/5 [html.light_&]:border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            badge="Verified Deliverables"
            title="Software Products"
            subtitle="Click 'Live Storefront Demo' to test running applications, explore order states, or request customized deployment."
          />

          <ProductsClient products={productList} />
        </div>
      </section>

      {/* 3. WHY CHOOSE DIGITAL CROWD TECH */}
      <WhyChooseSection />

      {/* 4. FINAL CTA */}
      <section className="py-20 bg-transparent text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-12 rounded-3xl glass-card-premium shadow-2xl space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white [html.light_&]:text-[#0A2540]">
              Ready to Launch Your Platform?
            </h2>
            <p className="text-sm text-slate-300 [html.light_&]:text-slate-600 max-w-xl mx-auto">
              Schedule a technical consultation or request a live guided walkthrough of our food delivery, school ERP, or e-commerce suites.
            </p>
            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold text-[#0B1220] [html.light_&]:text-white bg-[#F87000] hover:bg-[#FF8A24] rounded-full shadow-lg shadow-orange-500/20 transition"
              >
                <span>Speak with Our Team</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
