"use client";

import React from "react";
import { Tag } from "lucide-react";

/**
 * Extracts validated pricing numbers from a product object.
 * Ensures originalPrice > discountedPrice >= 0 and never produces negative discounts.
 */
export function getProductPricingInfo(product) {
  if (!product) {
    return {
      hasOffer: false,
      originalPrice: 0,
      offerPrice: 0,
      discountPercentage: 0,
      savingsAmount: 0,
      displayPrice: "Starting from ₹9,999",
      badgeText: "",
    };
  }

  const applied = product.appliedOffer;
  const fallbackOriginal =
    Number(product.originalPrice) ||
    Number(String(product.price || "").replace(/[^0-9.]/g, "")) ||
    0;

  let originalPrice = 0;
  let offerPrice = 0;

  if (
    applied &&
    Number(applied.originalPrice) > 0 &&
    Number(applied.discountedPrice) >= 0 &&
    Number(applied.discountedPrice) < Number(applied.originalPrice)
  ) {
    originalPrice = Number(applied.originalPrice);
    offerPrice = Number(applied.discountedPrice);
  } else if (
    !product.offerId &&
    product.offerPrice !== null &&
    product.offerPrice !== undefined &&
    product.offerPrice !== "" &&
    fallbackOriginal > 0 &&
    Number(product.offerPrice) >= 0 &&
    Number(product.offerPrice) < fallbackOriginal
  ) {
    const now = new Date();
    const startOk = !product.offerStartDate || new Date(product.offerStartDate) <= now;
    const endOk = !product.offerEndDate || new Date(product.offerEndDate) >= now;
    if (startOk && endOk) {
      originalPrice = fallbackOriginal;
      offerPrice = Number(product.offerPrice);
    }
  }

  const hasOffer = originalPrice > 0 && offerPrice >= 0 && offerPrice < originalPrice;
  const savingsAmount = hasOffer ? Math.round(originalPrice - offerPrice) : 0;
  const discountPercentage =
    hasOffer && originalPrice > 0
      ? Math.max(1, Math.round(((originalPrice - offerPrice) / originalPrice) * 100))
      : 0;

  const badgeText = hasOffer
    ? (applied?.discountType === "FIXED"
        ? `SAVE ₹${savingsAmount.toLocaleString("en-IN")}`
        : `${discountPercentage}% OFF`)
    : "";

  return {
    hasOffer,
    originalPrice,
    offerPrice,
    discountPercentage,
    savingsAmount,
    displayPrice: product.price || "Starting from ₹9,999",
    badgeText,
  };
}

/**
 * Consistent vertical-stacked pricing display:
 * Line 1: Original Price (smaller, subtle grey, strikethrough)
 * Line 2: Offer Price (larger, bold, prominent) + Discount Badge
 */
export default function ProductPriceDisplay({
  product,
  size = "md", // "sm" | "md" | "lg"
  showLabels = false,
  className = "",
}) {
  const {
    hasOffer,
    originalPrice,
    offerPrice,
    displayPrice,
    badgeText,
  } = getProductPricingInfo(product);

  if (!hasOffer) {
    const standardSize =
      size === "lg"
        ? "text-2xl sm:text-3xl"
        : size === "sm"
        ? "text-base sm:text-lg"
        : "text-xl sm:text-2xl";

    return (
      <div className={`flex flex-col items-start ${className}`}>
        <span className={`${standardSize} font-extrabold text-[#F87000] tracking-tight leading-tight`}>
          {displayPrice}
        </span>
      </div>
    );
  }

  const origSize =
    size === "lg"
      ? "text-sm sm:text-base"
      : size === "sm"
      ? "text-xs"
      : "text-xs sm:text-sm";

  const offerSize =
    size === "lg"
      ? "text-3xl sm:text-4xl"
      : size === "sm"
      ? "text-lg sm:text-xl"
      : "text-2xl sm:text-3xl";

  return (
    <div className={`flex flex-col items-start gap-1 ${className}`}>
      {/* First line: Original Price with clear strikethrough */}
      <div className="flex flex-col items-start">
        {showLabels && (
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
            Original Price
          </span>
        )}
        <span
          className={`${origSize} line-through text-slate-400 [html.light_&]:text-slate-500 font-medium leading-tight`}
        >
          ₹{originalPrice.toLocaleString("en-IN")}
        </span>
      </div>

      {/* Second line: Offer Price directly below + Discount Badge */}
      <div className="flex flex-col items-start">
        {showLabels && (
          <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
            Offer Price
          </span>
        )}
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`${offerSize} font-extrabold text-[#F87000] tracking-tight leading-none`}
          >
            ₹{offerPrice.toLocaleString("en-IN")}
          </span>

          {badgeText && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide bg-[#F87000]/15 text-[#F87000] border border-[#F87000]/35">
              <Tag size={10} />
              <span>{badgeText}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
