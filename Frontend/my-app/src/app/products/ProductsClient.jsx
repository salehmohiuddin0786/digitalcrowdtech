"use client";

import React, { useState, useMemo, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  ShoppingBag,
  Search,
  Tag,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { resolveMediaUrl } from "../lib/media";

function isLogoImage(url) {
  if (!url || typeof url !== "string") return false;
  const clean = url.toLowerCase();
  return (
    clean.includes("logo") ||
    clean.includes("brand") ||
    clean.includes("icon") ||
    clean.includes("monogram") ||
    clean.includes("ruchi-logo") ||
    clean.endsWith("/logo.png")
  );
}

const PAGE_SIZE = 6;

export default function ProductsClient({ products = [] }) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const listTopRef = useRef(null);

  const categories = useMemo(() => {
    const cats = new Set(["All"]);
    products.forEach((p) => {
      if (p.category) cats.add(p.category);
    });
    return Array.from(cats);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        (p.title || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q) ||
        (p.summary || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q) ||
        (p.offer || "").toLowerCase().includes(q)
      );
    });
  }, [products, search, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginatedProducts = filteredProducts.slice(startIdx, startIdx + PAGE_SIZE);

  const goToPage = (page) => {
    const next = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(next);
    if (listTopRef.current) {
      listTopRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div ref={listTopRef} className="space-y-8">
      {/* Search & Category Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search products, categories, or offers..."
            className="w-full rounded-xl border border-white/10 [html.light_&]:border-slate-300 bg-white/[0.04] [html.light_&]:bg-white pl-10 pr-4 py-2.5 text-sm text-white [html.light_&]:text-slate-900 placeholder-slate-400 focus:border-[#2F7DE1] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#2F7DE1] text-white shadow-md shadow-blue-500/20"
                  : "bg-white/[0.05] [html.light_&]:bg-slate-100 text-slate-300 [html.light_&]:text-slate-700 hover:bg-white/10 [html.light_&]:hover:bg-slate-200 border border-white/10 [html.light_&]:border-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products List */}
      {paginatedProducts.length === 0 ? (
        <div className="rounded-3xl glass-card-premium p-12 text-center border border-white/10">
          <ShoppingBag size={40} className="mx-auto text-slate-500 mb-3" />
          <h3 className="text-lg font-bold text-white [html.light_&]:text-[#0A2540]">
            No matching products found
          </h3>
          <p className="text-sm text-slate-400 mt-1">
            Try clearing your search or selecting a different category.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {paginatedProducts.map((product, idx) => {
            const isExternal = product.liveUrl && product.liveUrl.startsWith("http");
            const resolvedImage = resolveMediaUrl(product.imageUrl);

            return (
              <div
                key={product.id || idx}
                className="rounded-3xl glass-card-premium p-6 sm:p-8 lg:p-10 shadow-2xl relative overflow-hidden group"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  {/* Left Thumbnail Media Box */}
                  <div className="lg:col-span-4 relative rounded-2xl bg-[#070D18] border border-white/10 [html.light_&]:border-slate-200 overflow-hidden min-h-[220px] aspect-[4/3] flex items-center justify-center">
                    <span className="absolute top-3 left-3 z-20 text-[10px] font-mono uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 backdrop-blur-md">
                      Turnkey Product
                    </span>

                    {product.offer && (
                      <span className="absolute top-3 right-3 z-20 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-gradient-to-r from-[#F87000] to-orange-600 text-white shadow-lg">
                        <Tag size={10} />
                        <span>{product.offer}</span>
                      </span>
                    )}

                    {resolvedImage ? (
                      isLogoImage(resolvedImage) ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={resolvedImage}
                            alt=""
                            aria-hidden="true"
                            className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-40 scale-125 filter pointer-events-none"
                          />
                          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-[#0B1220]/90 pointer-events-none" />
                          <div className="relative z-10 w-full h-full flex items-center justify-center p-6">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={resolvedImage}
                              alt={product.title}
                              className="max-h-[75%] max-w-[85%] w-auto h-auto object-contain drop-shadow-2xl transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                        </>
                      ) : (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={resolvedImage}
                            alt={product.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-black/30 to-transparent pointer-events-none" />
                        </>
                      )
                    ) : (
                      <div className="flex flex-col items-center justify-center p-6 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-[#16223A] [html.light_&]:bg-white flex items-center justify-center text-[#2F7DE1] shadow-lg mb-3 border border-[#26344F] [html.light_&]:border-slate-200 group-hover:scale-105 transition-transform">
                          <ShoppingBag size={32} className="text-[#2F7DE1]" />
                        </div>
                        <span className="text-xs font-bold text-white [html.light_&]:text-[#0A2540]">
                          {product.category}
                        </span>
                      </div>
                    )}

                    {product.liveUrl && (
                      <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between text-[11px] font-semibold text-emerald-300 bg-black/60 backdrop-blur-md border border-emerald-500/30 px-2.5 py-1 rounded-md">
                        <span className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Live Demo
                        </span>
                        <ExternalLink size={11} />
                      </div>
                    )}
                  </div>

                  {/* Right Product Details */}
                  <div className="lg:col-span-8 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-xl sm:text-2xl font-extrabold text-white [html.light_&]:text-[#0A2540]">
                        {product.title}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2">
                        {product.offer && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 [html.light_&]:text-emerald-700">
                            <Tag size={11} />
                            <span>{product.offer}</span>
                          </span>
                        )}
                        {product.label && (
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 [html.light_&]:text-amber-700">
                            {product.label}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Pricing Row */}
                    <div className="flex flex-wrap items-center gap-3">
                      {product.appliedOffer && product.appliedOffer.originalPrice > 0 && product.appliedOffer.discountedPrice < product.appliedOffer.originalPrice ? (
                        <>
                          <span className="text-2xl sm:text-3xl font-extrabold text-[#F87000]">
                            ₹{Number(product.appliedOffer.discountedPrice).toLocaleString("en-IN")}
                          </span>
                          <span className="text-base sm:text-lg line-through text-slate-500 font-semibold">
                            ₹{Number(product.appliedOffer.originalPrice).toLocaleString("en-IN")}
                          </span>
                          {product.appliedOffer.discountPercentage > 0 && (
                            <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                              {product.appliedOffer.discountPercentage}% OFF
                            </span>
                          )}
                          {product.appliedOffer.title && (
                            <span className="text-xs font-semibold text-amber-300 [html.light_&]:text-amber-700">
                              • {product.appliedOffer.title}
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="text-2xl sm:text-3xl font-extrabold text-[#F87000]">
                            {product.price || "Starting from ₹14,999"}
                          </span>
                          <span className="text-xs text-slate-400 [html.light_&]:text-slate-500">
                            Production-grade architecture
                          </span>
                        </>
                      )}
                    </div>

                    <p className="text-sm text-slate-300 [html.light_&]:text-slate-600 leading-relaxed">
                      {product.description || product.summary}
                    </p>

                    {/* Capabilities */}
                    {product.features && product.features.length > 0 && (
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#2F7DE1] block mb-2">
                          Core Modules &amp; Capabilities:
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300 [html.light_&]:text-slate-600">
                          {product.features.slice(0, 6).map((feat, fIdx) => (
                            <div key={fIdx} className="flex items-start gap-2">
                              <CheckCircle2 size={14} className="text-blue-400 shrink-0 mt-0.5" />
                              <span className="line-clamp-1">{feat}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Links */}
                    <div className="pt-4 flex flex-wrap items-center gap-3">
                      <Link
                        href={`/products/${product.slug}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-200 [html.light_&]:text-slate-700 bg-white/[0.05] [html.light_&]:bg-slate-100 hover:bg-white/[0.1] [html.light_&]:hover:bg-slate-200 border border-white/10 [html.light_&]:border-slate-300 rounded-xl transition"
                      >
                        <span>Explore Product</span>
                        <ArrowRight size={14} />
                      </Link>

                      <Link
                        href={`/checkout?product=${product.slug}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-[#F87000] to-orange-600 hover:from-orange-500 hover:to-orange-600 rounded-xl shadow-lg shadow-orange-500/20 transition"
                      >
                        <ShoppingBag size={14} />
                        <span>Buy Now</span>
                      </Link>

                      {product.liveUrl && (
                        <a
                          href={product.liveUrl}
                          target={isExternal ? "_blank" : undefined}
                          rel={isExternal ? "noopener noreferrer" : undefined}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 rounded-xl transition"
                        >
                          <span>Live Demo</span>
                          <ExternalLink size={13} />
                        </a>
                      )}

                      {product.caseStudyUrl && (
                        <Link
                          href={product.caseStudyUrl}
                          className="text-xs font-semibold text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 ml-auto"
                        >
                          <span>Case Study</span>
                          <ArrowRight size={12} />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Bar */}
      {filteredProducts.length > 0 && (
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 [html.light_&]:border-slate-200">
          <p className="text-xs text-slate-400 [html.light_&]:text-slate-600">
            Showing <span className="font-semibold text-white [html.light_&]:text-slate-900">{startIdx + 1}</span>–
            <span className="font-semibold text-white [html.light_&]:text-slate-900">
              {Math.min(startIdx + PAGE_SIZE, filteredProducts.length)}
            </span>{" "}
            of <span className="font-semibold text-white [html.light_&]:text-slate-900">{filteredProducts.length}</span>{" "}
            products
          </p>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/[0.05] [html.light_&]:bg-slate-100 text-slate-300 [html.light_&]:text-slate-700 hover:bg-white/10 [html.light_&]:hover:bg-slate-200 border border-white/10 [html.light_&]:border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <ChevronLeft size={14} />
                <span>Prev</span>
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => goToPage(pageNum)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold transition cursor-pointer ${
                    pageNum === safePage
                      ? "bg-[#F87000] text-white shadow-md shadow-orange-500/20"
                      : "bg-white/[0.05] [html.light_&]:bg-slate-100 text-slate-300 [html.light_&]:text-slate-700 hover:bg-white/10 [html.light_&]:hover:bg-slate-200 border border-white/10 [html.light_&]:border-slate-200"
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/[0.05] [html.light_&]:bg-slate-100 text-slate-300 [html.light_&]:text-slate-700 hover:bg-white/10 [html.light_&]:hover:bg-slate-200 border border-white/10 [html.light_&]:border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
