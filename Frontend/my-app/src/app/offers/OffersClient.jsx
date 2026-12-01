"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Tag,
  Copy,
  Check,
  Calendar,
  ArrowRight,
  Sparkles,
  Package,
  Clock,
  Ticket,
} from "lucide-react";
import { resolveMediaUrl } from "../lib/media";

function formatOfferBadge(offer) {
  if (offer.discountType === "PERCENTAGE") return `${offer.discountValue}% OFF`;
  if (offer.discountType === "FIXED") return `₹${Number(offer.discountValue).toLocaleString("en-IN")} OFF`;
  if (offer.discountType === "SPECIAL_PRICE") return `Special ₹${Number(offer.discountValue).toLocaleString("en-IN")}`;
  if (offer.discountType === "BOGO") return "Buy 1 Get 1";
  if (offer.discountType === "FREE_SERVICE") return "Free Add-On";
  return offer.bannerText || "Special Offer";
}

function formatDate(d) {
  if (!d) return "Limited Time";
  return new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function OffersClient({ offers = [], products = [] }) {
  const [copiedId, setCopiedId] = useState("");

  const trackView = (offerId) => {
    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL ||
        (typeof window !== "undefined" && window.location.hostname.includes("digitalcrowdtech.in")
          ? "https://api.digitalcrowdtech.in"
          : "http://localhost:5001");
      fetch(`${apiBase}/api/offers/${offerId}/view`, { method: "POST" }).catch(() => {});
    } catch {}
  };

  const handleCopy = (offer) => {
    if (!offer.couponCode) return;
    navigator.clipboard.writeText(offer.couponCode);
    setCopiedId(offer.id);
    trackView(offer.id);
    setTimeout(() => setCopiedId(""), 2000);
  };

  if (offers.length === 0) {
    return (
      <div className="rounded-3xl glass-card-premium p-12 text-center border border-white/10">
        <Tag size={42} className="mx-auto text-slate-500 mb-3" />
        <h3 className="text-xl font-bold text-white [html.light_&]:text-[#0A2540]">
          No Active Promotions Right Now
        </h3>
        <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
          Check back soon for seasonal launch offers, or browse our ready-to-deploy digital products.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#F87000] to-orange-600"
        >
          <span>Explore Products</span>
          <ArrowRight size={15} />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
      {offers.map((offer) => {
        const badge = formatOfferBadge(offer);
        const bannerSrc = resolveMediaUrl(offer.bannerImage);
        const matchingProducts = products.filter((p) => {
          const byId =
            Array.isArray(offer.restrictedProducts) &&
            offer.restrictedProducts.length > 0 &&
            (offer.restrictedProducts.includes(p.id) || offer.restrictedProducts.includes(p.slug));
          const byCat =
            Array.isArray(offer.applicableCategories) &&
            offer.applicableCategories.length > 0 &&
            p.category &&
            offer.applicableCategories.some((c) => c.toLowerCase() === p.category.toLowerCase());
          return byId || byCat;
        });

        const targetHref =
          matchingProducts.length === 1
            ? `/products/${matchingProducts[0].slug}`
            : matchingProducts.length > 1
            ? `/products`
            : offer.couponCode
            ? `/products`
            : `/products`;

        return (
          <div
            key={offer.id}
            className="rounded-3xl glass-card-premium border border-white/10 [html.light_&]:border-slate-200 overflow-hidden flex flex-col justify-between shadow-2xl group hover:border-[#F87000]/40 transition-all"
          >
            <div>
              {/* Banner */}
              <div className="relative h-44 bg-gradient-to-br from-[#0F172A] via-[#16223A] to-[#0B1220] overflow-hidden flex items-center justify-center border-b border-white/10">
                {bannerSrc ? (
                  <img
                    src={bannerSrc}
                    alt={offer.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-6">
                    <div className="w-14 h-14 rounded-2xl bg-[#F87000]/15 border border-[#F87000]/30 flex items-center justify-center text-[#F87000] mb-2">
                      <Sparkles size={26} />
                    </div>
                    <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                      Limited-Time Promotion
                    </span>
                  </div>
                )}

                <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-extrabold bg-gradient-to-r from-[#F87000] to-orange-600 text-white shadow-lg">
                  {badge}
                </span>

                {offer.isAutomatic && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 backdrop-blur-md">
                    Auto-Applied
                  </span>
                )}
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-white [html.light_&]:text-[#0A2540] group-hover:text-[#F87000] transition-colors">
                    {offer.title}
                  </h2>
                  {offer.description && (
                    <p className="mt-1.5 text-sm text-slate-300 [html.light_&]:text-slate-600 leading-relaxed">
                      {offer.description}
                    </p>
                  )}
                </div>

                {/* Coupon Code Box */}
                {offer.couponCode && (
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.04] [html.light_&]:bg-slate-100 border border-dashed border-[#F87000]/50">
                    <div className="flex items-center gap-2">
                      <Ticket size={14} className="text-[#F87000]" />
                      <span className="font-mono text-sm font-extrabold text-white [html.light_&]:text-[#0A2540] tracking-wider">
                        {offer.couponCode}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(offer)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F87000]/15 hover:bg-[#F87000]/25 text-[#F87000] text-xs font-bold transition cursor-pointer"
                    >
                      {copiedId === offer.id ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedId === offer.id ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                )}

                {/* Applicable Products */}
                {matchingProducts.length > 0 ? (
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block mb-1.5">
                      Applicable Products:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {matchingProducts.slice(0, 3).map((p) => (
                        <Link
                          key={p.id}
                          href={`/products/${p.slug}`}
                          onClick={() => trackView(offer.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-blue-500/10 border border-blue-500/20 text-blue-300 hover:bg-blue-500/20 transition"
                        >
                          <Package size={11} />
                          <span>{p.title}</span>
                        </Link>
                      ))}
                      {matchingProducts.length > 3 && (
                        <span className="text-[11px] text-slate-400 self-center">
                          +{matchingProducts.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-emerald-400 font-medium">
                    ✓ Valid across all Digital Crowd Tech products
                  </div>
                )}

                {/* Validity */}
                <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-white/10 [html.light_&]:border-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={13} className="text-blue-400" />
                    <span>Valid until {formatDate(offer.expiryDate)}</span>
                  </span>
                  {offer.minOrderValue > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px]">
                      <Clock size={12} />
                      <span>Min ₹{Number(offer.minOrderValue).toLocaleString("en-IN")}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Footer CTA */}
            <div className="px-6 pb-6">
              <Link
                href={targetHref}
                onClick={() => trackView(offer.id)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#F87000] to-orange-600 hover:from-orange-500 hover:to-orange-600 shadow-lg shadow-orange-500/20 transition"
              >
                <span>Explore Offer</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
