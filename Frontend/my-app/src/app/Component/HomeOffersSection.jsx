"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Tag, ArrowRight, Sparkles, Clock, Copy, Check, Ticket } from "lucide-react";
import { resolveMediaUrl } from "../lib/media";

function getApiBase() {
  if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL;
  if (typeof window !== "undefined") {
    return window.location.hostname.includes("digitalcrowdtech.in")
      ? "https://api.digitalcrowdtech.in"
      : `http://${window.location.hostname}:5001`;
  }
  return "http://localhost:5001";
}

function getOfferLabel(offer) {
  if (offer.discountType === "PERCENTAGE") return `${offer.discountValue}% OFF`;
  if (offer.discountType === "FIXED") return `₹${Number(offer.discountValue).toLocaleString("en-IN")} OFF`;
  if (offer.discountType === "SPECIAL_PRICE") return `Special ₹${Number(offer.discountValue).toLocaleString("en-IN")}`;
  if (offer.discountType === "BOGO") return "BOGO Deal";
  if (offer.discountType === "FREE_SERVICE") return "Free Add-On";
  return offer.bannerText || "Special Offer";
}

export default function HomeOffersSection() {
  const [offers, setOffers] = useState([]);
  const [copiedId, setCopiedId] = useState("");

  useEffect(() => {
    let mounted = true;
    fetch(`${getApiBase()}/api/offers/active`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (mounted && data?.ok && Array.isArray(data.offers)) {
          setOffers(data.offers);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  if (offers.length === 0) return null;

  const displayed = offers.slice(0, 3);

  return (
    <section className="py-16 md:py-20 bg-transparent border-b border-white/5 [html.light_&]:border-slate-200/80 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#F87000]/10 border border-[#F87000]/25 text-[#F87000] mb-3">
              <Sparkles size={13} />
              <span>Special Offers &amp; Limited-Time Deals</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white [html.light_&]:text-[#0A2540]">
              Featured Deals &amp; Promotions
            </h2>
            <p className="mt-2 text-sm text-slate-300 [html.light_&]:text-slate-600 max-w-2xl">
              Unlock exclusive launch savings on our turnkey digital products. Offers are verified live at checkout.
            </p>
          </div>

          <Link
            href="/offers"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#F87000] to-orange-600 hover:from-orange-500 hover:to-orange-600 shadow-lg shadow-orange-500/20 transition shrink-0"
          >
            <span>View All Offers</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayed.map((offer, idx) => {
            const badge = getOfferLabel(offer);
            const bannerSrc = resolveMediaUrl(offer.bannerImage);
            const tagTitle =
              idx === 0 ? "Featured Deal" : offer.expiryDate ? "Limited-Time Offer" : "Special Offer";

            return (
              <div
                key={offer.id}
                className="rounded-2xl glass-card-premium border border-white/10 [html.light_&]:border-slate-200 overflow-hidden flex flex-col justify-between group hover:border-[#F87000]/40 transition-all shadow-xl"
              >
                <div>
                  {bannerSrc && (
                    <div className="h-36 w-full overflow-hidden border-b border-white/10">
                      <img
                        src={bannerSrc}
                        alt={offer.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}

                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-blue-500/10 text-blue-400 border border-blue-500/25">
                        <Tag size={10} />
                        <span>{tagTitle}</span>
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#F87000] text-white">
                        {badge}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-white [html.light_&]:text-[#0A2540] group-hover:text-[#F87000] transition-colors">
                      {offer.title}
                    </h3>

                    {offer.description && (
                      <p className="text-xs text-slate-300 [html.light_&]:text-slate-600 line-clamp-2 leading-relaxed">
                        {offer.description}
                      </p>
                    )}

                    {offer.couponCode && (
                      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white/[0.04] [html.light_&]:bg-slate-100 border border-dashed border-[#F87000]/40">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-white [html.light_&]:text-[#0A2540]">
                          <Ticket size={13} className="text-[#F87000]" />
                          {offer.couponCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(offer.couponCode);
                            setCopiedId(offer.id);
                            setTimeout(() => setCopiedId(""), 2000);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F87000] hover:underline cursor-pointer"
                        >
                          {copiedId === offer.id ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedId === offer.id ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-6 pb-5 pt-2 border-t border-white/5 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Clock size={12} className="text-blue-400" />
                    <span>
                      Ends{" "}
                      {new Date(offer.expiryDate).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </span>
                  </span>
                  <Link
                    href="/offers"
                    className="inline-flex items-center gap-1 font-bold text-[#F87000] hover:underline"
                  >
                    <span>Claim Deal</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
