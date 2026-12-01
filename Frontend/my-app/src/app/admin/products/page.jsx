"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Edit,
  Eye,
  Plus,
  Trash2,
  X,
  Search,
  Package,
  ExternalLink,
  Upload,
  Globe,
  Tag,
  CheckCircle,
  FileText,
  AlertCircle,
  ImageIcon,
  Sparkles,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import AdminLayout from "../AdminLayout";
import { resolveMediaUrl } from "../../lib/media";
import {
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  verifyAdmin,
  getAdminOffers,
  createAdminOffer,
} from "../adminData";

const defaultPricingPlans = [
  {
    name: "Starter Solution",
    price: "₹9,999",
    numericPrice: 9999,
    popular: false,
    description: "Core platform package designed for independent businesses and single-branch setups.",
    features: [
      "Complete Customer Web Platform",
      "Core Administrative Control Panel",
      "MySQL Database Schema & Setup",
      "Integrated PhonePe & UPI Payment Readiness",
      "Standard Security & SSL Hardening",
      "100% Full Source Code Ownership",
    ],
  },
  {
    name: "Business Growth",
    price: "₹18,999",
    numericPrice: 18999,
    popular: true,
    description: "Enhanced capabilities for expanding enterprises needing automated workflows.",
    features: [
      "Everything in Starter Solution",
      "Automated Email & WhatsApp Notifications",
      "Multi-Role Staff Access (RBAC)",
      "Automated Invoicing & Financial Reports",
      "Custom Domain & Cloud VPS Setup Assistance",
      "6 Months Priority Maintenance & Support",
    ],
  },
  {
    name: "Enterprise Custom",
    price: "₹34,999",
    numericPrice: 34999,
    popular: false,
    description: "Complete full-stack architecture customized to specific operational requirements.",
    features: [
      "Everything in Business Growth",
      "Dedicated Mobile PWA / Hybrid App Setup",
      "Custom 3rd-Party API & ERP Integrations",
      "High-Throughput Performance Tuning",
      "Database Replication & Automated Daily Backups",
      "1 Year Full SLA Technical Support",
    ],
  },
];

const emptyProduct = {
  title: "",
  slug: "",
  category: "Web Application & SaaS",
  label: "Ready to Deploy",
  summary: "",
  description: "",
  price: "Starting from ₹9,999",
  offer: "",
  offerEnabled: false,
  offerId: "",
  originalPrice: "",
  offerPrice: "",
  discountPercentage: "",
  offerStartDate: "",
  offerEndDate: "",
  offerBadgeText: "",
  technologies: ["Next.js", "React", "Node.js", "MySQL", "Tailwind CSS"],
  features: [
    "High-speed responsive web application",
    "Secure authentication & RBAC user roles",
    "Restful backend APIs & relational MySQL database",
  ],
  pricingPlans: defaultPricingPlans,
  liveUrl: "",
  imageUrl: "",
  status: "Published",
};

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [form, setForm] = useState(emptyProduct);
  const [techInput, setTechInput] = useState("");
  const [featureInput, setFeatureInput] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState("table");
  const [currentPage, setCurrentPage] = useState(1);
  const [availableOffers, setAvailableOffers] = useState([]);
  const [showQuickOffer, setShowQuickOffer] = useState(false);
  const [quickOffer, setQuickOffer] = useState({
    title: "",
    discountType: "PERCENTAGE",
    discountValue: 15,
    couponCode: "",
    isAutomatic: true,
    bannerText: "",
  });
  const [quickOfferSaving, setQuickOfferSaving] = useState(false);
  const pageSize = 6;

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const [data, offersList] = await Promise.all([
        getAdminProducts(),
        getAdminOffers(),
      ]);
      setProducts(data);
      setAvailableOffers(Array.isArray(offersList) ? offersList : []);
    } catch (error) {
      setMessage(error.message || "Unable to load products.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Only active & non-expired offers may be applied to a product
  const validSelectableOffers = useMemo(() => {
    const now = new Date();
    return availableOffers.filter(
      (o) => o.isActive && (!o.expiryDate || new Date(o.expiryDate) >= now)
    );
  }, [availableOffers]);

  useEffect(() => {
    const initializePage = async () => {
      if (!(await verifyAdmin())) {
        router.replace("/admin");
        return;
      }
      await loadProducts();
    };

    initializePage();
  }, [router, loadProducts]);

  const resetForm = () => {
    setForm(emptyProduct);
    setTechInput("");
    setFeatureInput("");
    setEditingId(null);
    setShowForm(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setMessage("");

    try {
      const uploadedUrl = await uploadProductImage(file);
      setForm((prev) => ({ ...prev, imageUrl: uploadedUrl }));
      setMessage("Image uploaded successfully.");
    } catch (err) {
      setMessage(err.message || "Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddTech = (e) => {
    e.preventDefault();
    if (techInput.trim() && !form.technologies.includes(techInput.trim())) {
      setForm((prev) => ({
        ...prev,
        technologies: [...prev.technologies, techInput.trim()],
      }));
      setTechInput("");
    }
  };

  const handleRemoveTech = (techToRemove) => {
    setForm((prev) => ({
      ...prev,
      technologies: prev.technologies.filter((t) => t !== techToRemove),
    }));
  };

  const handleAddFeature = (e) => {
    e.preventDefault();
    if (featureInput.trim()) {
      setForm((prev) => ({
        ...prev,
        features: [...prev.features, featureInput.trim()],
      }));
      setFeatureInput("");
    }
  };

  const handleRemoveFeature = (indexToRemove) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!form.title || !form.summary) {
      setMessage("Title and summary are mandatory.");
      return;
    }

    if (form.offerEnabled) {
      const orig = form.originalPrice !== "" ? Number(form.originalPrice) : null;
      const offP = form.offerPrice !== "" ? Number(form.offerPrice) : null;
      if (orig !== null && orig < 0) {
        setMessage("Original price cannot be negative.");
        return;
      }
      if (offP !== null && offP < 0) {
        setMessage("Offer price cannot be negative.");
        return;
      }
      if (orig !== null && offP !== null && offP > orig) {
        setMessage("Offer price cannot exceed original price.");
        return;
      }
      if (form.offerStartDate && form.offerEndDate && new Date(form.offerEndDate) <= new Date(form.offerStartDate)) {
        setMessage("Offer end date must be after start date.");
        return;
      }
    }

    setIsSaving(true);
    try {
      const normalizedPlans = (form.pricingPlans || [])
        .filter((plan) => (plan.name || "").trim() !== "")
        .map((plan) => {
          const parsedNum = Number(
            plan.numericPrice || String(plan.price || "").replace(/[^0-9.]/g, "") || 0
          );
          return {
            name: String(plan.name || "").trim(),
            price: String(plan.price || `₹${parsedNum.toLocaleString("en-IN")}`).trim(),
            numericPrice: Number.isFinite(parsedNum) ? parsedNum : 0,
            popular: Boolean(plan.popular),
            description: String(plan.description || "").trim(),
            features: Array.isArray(plan.features)
              ? plan.features.map((f) => String(f).trim()).filter(Boolean)
              : String(plan.features || "")
                  .split("\n")
                  .map((f) => f.trim())
                  .filter(Boolean),
          };
        });

      const payload = {
        ...form,
        pricingPlans: normalizedPlans,
        slug: form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      };

      if (editingId) {
        await updateProduct(editingId, payload);
        setMessage("Product updated successfully.");
      } else {
        await createProduct(payload);
        setMessage("New product created successfully.");
      }

      await loadProducts();
      resetForm();
    } catch (error) {
      setMessage(error.message || "Could not save product.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (prod) => {
    setForm({
      title: prod.title || "",
      slug: prod.slug || "",
      category: prod.category || "Web Application & SaaS",
      label: prod.label || "Ready to Deploy",
      summary: prod.summary || "",
      description: prod.description || "",
      price: prod.price || "Starting from ₹9,999",
      offer: prod.offer || "",
      offerEnabled: Boolean(prod.offerId || prod.offerPrice || prod.offerBadgeText || prod.offer),
      offerId: prod.offerId || "",
      originalPrice: prod.originalPrice ?? "",
      offerPrice: prod.offerPrice ?? "",
      discountPercentage: prod.discountPercentage ?? "",
      offerStartDate: prod.offerStartDate ? new Date(prod.offerStartDate).toISOString().slice(0, 16) : "",
      offerEndDate: prod.offerEndDate ? new Date(prod.offerEndDate).toISOString().slice(0, 16) : "",
      offerBadgeText: prod.offerBadgeText || prod.offer || "",
      technologies: prod.technologies || [],
      features: prod.features || [],
      pricingPlans:
        Array.isArray(prod.pricingPlans) && prod.pricingPlans.length > 0
          ? prod.pricingPlans
          : defaultPricingPlans,
      liveUrl: prod.liveUrl || "",
      imageUrl: prod.imageUrl || "",
      status: prod.status || "Published",
    });
    setEditingId(prod.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      await deleteProduct(id);
      setMessage("Product deleted successfully.");
      await loadProducts();
    } catch (error) {
      setMessage(error.message || "Could not delete product.");
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const q = search.toLowerCase();
      const matchSearch =
        (prod.title || "").toLowerCase().includes(q) ||
        (prod.category || "").toLowerCase().includes(q) ||
        (prod.summary || "").toLowerCase().includes(q) ||
        (prod.price || "").toLowerCase().includes(q) ||
        (prod.offer || "").toLowerCase().includes(q);

      const matchStatus = statusFilter === "All" || prod.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [products, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedProducts = useMemo(() => {
    return filteredProducts.slice(startIdx, startIdx + pageSize);
  }, [filteredProducts, startIdx, pageSize]);

  return (
    <AdminLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 space-y-8">
        
        {/* Header Bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-2">
              <Package size={13} />
              <span>Digital Products Catalog</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Products Management</h1>
            <p className="mt-1 text-sm text-slate-400">
              Manage ready-to-deploy software products, SaaS web apps, pricing, and live website links.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(!showForm);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/30 hover:from-emerald-500 hover:to-teal-500 transition"
          >
            {showForm ? <X size={16} /> : <Plus size={16} />}
            <span>{showForm ? "Close Editor" : "Add Product"}</span>
          </button>
        </div>

        {/* Global Feedback Alert */}
        {message && (
          <div className="flex items-center justify-between rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-sm text-blue-200">
            <div className="flex items-center gap-2.5">
              <AlertCircle size={16} className="text-blue-400 shrink-0" />
              <span>{message}</span>
            </div>
            <button onClick={() => setMessage("")} className="text-blue-400 hover:text-white">
              <X size={16} />
            </button>
          </div>
        )}

        {/* Add / Edit Form Modal/Drawer */}
        {showForm && (
          <div className="rounded-2xl border border-white/10 bg-[#0F172A] p-6 sm:p-8 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Package className="text-emerald-400" size={20} />
                <span>{editingId ? "Edit Product" : "Create New Digital Product"}</span>
              </h2>
              <button onClick={resetForm} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                
                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., QuickKirana - Retail E-Commerce"
                    className="w-full rounded-xl border border-white/10 bg-[#090D16] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Slug */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    URL Slug (auto-derived if empty)
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="e.g., quickkirana-retail-ecommerce"
                    className="w-full rounded-xl border border-white/10 bg-[#090D16] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Category / Niche
                  </label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g., Food Delivery & Hyperlocal SaaS"
                    className="w-full rounded-xl border border-white/10 bg-[#090D16] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Label / Badge */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Badge / Tagline
                  </label>
                  <input
                    type="text"
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                    placeholder="e.g., Flagship Turnkey Platform"
                    className="w-full rounded-xl border border-white/10 bg-[#090D16] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Price */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Transparent Price / Starting At
                  </label>
                  <input
                    type="text"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="e.g., Starting from ₹9,999"
                    className="w-full rounded-xl border border-white/10 bg-[#090D16] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Offer / Discount */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Tag size={13} className="text-[#F87000]" />
                    <span>Offer / Discount Badge</span>
                  </label>
                  <input
                    type="text"
                    value={form.offer}
                    onChange={(e) => setForm({ ...form, offer: e.target.value })}
                    placeholder="e.g., 20% OFF, Flat ₹2,000 OFF, Launch Offer"
                    className="w-full rounded-xl border border-white/10 bg-[#090D16] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Live Website Link */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Globe size={13} className="text-emerald-400" />
                      <span>Product Website Link (Go to Product)</span>
                    </span>
                    {form.liveUrl && (
                      <a
                        href={form.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-emerald-400 hover:underline inline-flex items-center gap-1"
                      >
                        <span>Test Link</span>
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </label>
                  <input
                    type="text"
                    value={form.liveUrl}
                    onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                    placeholder="e.g., https://ruchibazzar.com or https://dskirana.in"
                    className="w-full rounded-xl border border-white/10 bg-[#090D16] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Publication Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#090D16] px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Published">Published (Visible on Website)</option>
                    <option value="Draft">Draft (Hidden)</option>
                  </select>
                </div>

                {/* Product Image Upload */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <ImageIcon size={13} className="text-blue-400" />
                    <span>Product Thumbnail / Screenshot</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                      placeholder="e.g., /projects/ruchi-logo.png or image URL"
                      className="flex-1 rounded-xl border border-white/10 bg-[#090D16] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition">
                      <Upload size={14} />
                      <span>{isUploading ? "Uploading..." : "Browse"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        disabled={isUploading}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {form.imageUrl && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-8 w-8 relative rounded bg-white/10 overflow-hidden border border-white/10">
                        <img
                          src={resolveMediaUrl(form.imageUrl)}
                          alt="Preview"
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      </div>
                      <span className="text-xs text-slate-400 truncate max-w-xs">{form.imageUrl}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Summary */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Short Summary *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="One or two sentences explaining what the product does and the business value..."
                  className="w-full rounded-xl border border-white/10 bg-[#090D16] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {/* Full Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Detailed Product Description
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Comprehensive technical and feature breakdown..."
                  className="w-full rounded-xl border border-white/10 bg-[#090D16] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {/* Tech Stack Pills */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Core Technologies Used
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    placeholder="e.g. Next.js 16, MySQL, Socket.io"
                    className="flex-1 rounded-xl border border-white/10 bg-[#090D16] px-4 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddTech(e);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddTech}
                    className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    Add Tech
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400 mb-2.5">
                  <span className="text-slate-500">Quick add:</span>
                  {[
                    "Next.js",
                    "React",
                    "Node.js",
                    "Express.js",
                    "MySQL",
                    "PostgreSQL",
                    "Tailwind CSS",
                    "TypeScript",
                    "Socket.io",
                    "Razorpay API",
                    "Docker",
                  ].map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        if (!form.technologies.includes(item)) {
                          setForm((prev) => ({
                            ...prev,
                            technologies: [...prev.technologies, item],
                          }));
                        }
                      }}
                      className={`px-2 py-0.5 rounded-full border text-[10px] transition ${
                        form.technologies.includes(item)
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                          : "bg-white/5 text-slate-300 border-white/10 hover:border-white/30"
                      }`}
                    >
                      + {item}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {form.technologies.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-slate-200"
                    >
                      <span>{t}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTech(t)}
                        className="text-slate-400 hover:text-red-400"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Key Features Bullet List */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Key Product Capabilities / Features
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    placeholder="e.g. Real-time kitchen timer with audio alerts"
                    className="flex-1 rounded-xl border border-white/10 bg-[#090D16] px-4 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddFeature(e);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddFeature}
                    className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    Add Feature
                  </button>
                </div>
                <div className="space-y-1.5">
                  {form.features.map((f, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/5 text-xs text-slate-300"
                    >
                      <span className="flex items-center gap-2">
                        <CheckCircle size={13} className="text-emerald-400 shrink-0" />
                        <span>{f}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        className="text-slate-400 hover:text-red-400 ml-2"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Product Offer Settings */}
              <div className="pt-4 border-t border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Tag size={13} className="text-[#F87000]" />
                      <span>Product Offer Settings (Optional)</span>
                    </label>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Attach an active promotional offer or set a product-specific discounted price.
                    </p>
                  </div>

                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 cursor-pointer text-xs font-semibold text-white">
                    <input
                      type="checkbox"
                      checked={Boolean(form.offerEnabled)}
                      onChange={(e) => setForm((prev) => ({ ...prev, offerEnabled: e.target.checked }))}
                      className="rounded border-white/20 bg-black/40 text-[#F87000] focus:ring-0"
                    />
                    <span>Enable Offer</span>
                  </label>
                </div>

                {form.offerEnabled && (
                  <div className="p-4 rounded-xl border border-[#F87000]/30 bg-[#F87000]/[0.03] space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-[11px] font-semibold text-slate-300 uppercase">
                            Select Existing Active Offer
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowQuickOffer((v) => !v)}
                            className="text-[11px] font-semibold text-[#F87000] hover:underline cursor-pointer"
                          >
                            {showQuickOffer ? "Cancel New Offer" : "+ Create New Offer"}
                          </button>
                        </div>
                        <select
                          value={form.offerId || ""}
                          onChange={(e) => {
                            const selectedId = e.target.value;
                            const matched = validSelectableOffers.find((o) => o.id === selectedId);
                            setForm((prev) => {
                              const baseOrig =
                                Number(prev.originalPrice) ||
                                Number(String(prev.price || "").replace(/[^0-9.]/g, "")) ||
                                0;
                              let nextOfferPrice = prev.offerPrice;
                              let nextPct = prev.discountPercentage;
                              let nextBadge = prev.offerBadgeText || prev.offer;
                              if (matched && baseOrig > 0) {
                                const val = Number(matched.discountValue || 0);
                                if (matched.discountType === "PERCENTAGE") {
                                  nextOfferPrice = Math.max(1, Math.round(baseOrig * (1 - val / 100)));
                                  nextPct = val;
                                  nextBadge = matched.bannerText || `${val}% OFF`;
                                } else if (matched.discountType === "FIXED") {
                                  nextOfferPrice = Math.max(1, Math.round(baseOrig - val));
                                  nextPct = Math.round(((baseOrig - nextOfferPrice) / baseOrig) * 100);
                                  nextBadge = matched.bannerText || `₹${val} OFF`;
                                } else if (matched.discountType === "SPECIAL_PRICE") {
                                  nextOfferPrice = Math.max(1, val);
                                  nextPct = Math.round(((baseOrig - nextOfferPrice) / baseOrig) * 100);
                                  nextBadge = matched.bannerText || matched.title;
                                }
                              }
                              return {
                                ...prev,
                                offerId: selectedId,
                                originalPrice: prev.originalPrice || (baseOrig > 0 ? baseOrig : ""),
                                offerPrice: nextOfferPrice,
                                discountPercentage: nextPct,
                                offerBadgeText: nextBadge,
                                offer: nextBadge,
                                offerStartDate: matched?.startDate
                                  ? new Date(matched.startDate).toISOString().slice(0, 16)
                                  : prev.offerStartDate,
                                offerEndDate: matched?.expiryDate
                                  ? new Date(matched.expiryDate).toISOString().slice(0, 16)
                                  : prev.offerEndDate,
                              };
                            });
                          }}
                          className="w-full rounded-xl border border-white/10 bg-[#090D16] px-3 py-2 text-xs text-white focus:border-[#F87000] focus:outline-none"
                        >
                          <option value="">-- Product-Specific Offer (No Linked Campaign) --</option>
                          {validSelectableOffers.map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.title} ({o.discountType === "PERCENTAGE" ? `${o.discountValue}% OFF` : `₹${o.discountValue} OFF`})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1.5">
                          Offer Badge Text
                        </label>
                        <input
                          type="text"
                          value={form.offerBadgeText || ""}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              offerBadgeText: e.target.value,
                              offer: e.target.value,
                            }))
                          }
                          placeholder="e.g., 25% OFF • Launch Deal"
                          className="w-full rounded-xl border border-white/10 bg-[#090D16] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#F87000] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Inline Quick Create Offer */}
                    {showQuickOffer && (
                      <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-3">
                        <span className="text-[11px] font-bold text-emerald-300 uppercase block">
                          Quick-Create New Active Offer
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                          <input
                            type="text"
                            placeholder="Offer Title"
                            value={quickOffer.title}
                            onChange={(e) => setQuickOffer({ ...quickOffer, title: e.target.value })}
                            className="rounded-lg border border-white/10 bg-[#090D16] px-2.5 py-1.5 text-xs text-white"
                          />
                          <select
                            value={quickOffer.discountType}
                            onChange={(e) => setQuickOffer({ ...quickOffer, discountType: e.target.value })}
                            className="rounded-lg border border-white/10 bg-[#090D16] px-2.5 py-1.5 text-xs text-white"
                          >
                            <option value="PERCENTAGE">Percentage (%)</option>
                            <option value="FIXED">Fixed (₹)</option>
                            <option value="SPECIAL_PRICE">Special Price (₹)</option>
                          </select>
                          <input
                            type="number"
                            min="0"
                            placeholder="Value"
                            value={quickOffer.discountValue}
                            onChange={(e) => setQuickOffer({ ...quickOffer, discountValue: Number(e.target.value) })}
                            className="rounded-lg border border-white/10 bg-[#090D16] px-2.5 py-1.5 text-xs text-white"
                          />
                          <button
                            type="button"
                            disabled={quickOfferSaving || !quickOffer.title.trim()}
                            onClick={async () => {
                              setQuickOfferSaving(true);
                              try {
                                const created = await createAdminOffer({
                                  title: quickOffer.title.trim(),
                                  discountType: quickOffer.discountType,
                                  discountValue: Number(quickOffer.discountValue),
                                  isAutomatic: true,
                                  isActive: true,
                                  startDate: new Date().toISOString(),
                                  expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                                });
                                const refreshed = await getAdminOffers();
                                setAvailableOffers(refreshed);
                                if (created.offerId) {
                                  setForm((prev) => ({ ...prev, offerId: created.offerId }));
                                }
                                setShowQuickOffer(false);
                                setMessage("Quick offer created and linked!");
                              } catch (err) {
                                setMessage(err.message || "Failed to create offer.");
                              } finally {
                                setQuickOfferSaving(false);
                              }
                            }}
                            className="rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 disabled:opacity-50 cursor-pointer"
                          >
                            {quickOfferSaving ? "Creating..." : "Create & Link"}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                          Original Price (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={form.originalPrice}
                          onChange={(e) => {
                            const orig = e.target.value;
                            const oNum = Number(orig);
                            const fNum = Number(form.offerPrice);
                            const pct =
                              oNum > 0 && form.offerPrice !== "" && fNum <= oNum
                                ? Math.round(((oNum - fNum) / oNum) * 100)
                                : form.discountPercentage;
                            setForm((prev) => ({ ...prev, originalPrice: orig, discountPercentage: pct }));
                          }}
                          placeholder="e.g., 14999"
                          className="w-full rounded-xl border border-white/10 bg-[#090D16] px-3 py-2 text-xs text-white focus:border-[#F87000] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                          Offer Price (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={form.offerPrice}
                          onChange={(e) => {
                            const offP = e.target.value;
                            const oNum = Number(form.originalPrice);
                            const fNum = Number(offP);
                            const pct =
                              oNum > 0 && offP !== "" && fNum <= oNum
                                ? Math.round(((oNum - fNum) / oNum) * 100)
                                : "";
                            setForm((prev) => ({
                              ...prev,
                              offerPrice: offP,
                              discountPercentage: pct,
                              offerBadgeText: prev.offerBadgeText || (pct ? `${pct}% OFF` : ""),
                              offer: prev.offer || (pct ? `${pct}% OFF` : ""),
                            }));
                          }}
                          placeholder="e.g., 9999"
                          className="w-full rounded-xl border border-white/10 bg-[#090D16] px-3 py-2 text-xs text-white focus:border-[#F87000] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                          Discount % (Auto-Calculated)
                        </label>
                        <input
                          type="number"
                          readOnly
                          value={form.discountPercentage}
                          placeholder="Auto"
                          className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs font-bold text-emerald-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                          Offer Start Date
                        </label>
                        <input
                          type="datetime-local"
                          value={form.offerStartDate}
                          onChange={(e) => setForm((prev) => ({ ...prev, offerStartDate: e.target.value }))}
                          className="w-full rounded-xl border border-white/10 bg-[#090D16] px-3 py-2 text-xs text-white focus:border-[#F87000] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                          Offer End Date
                        </label>
                        <input
                          type="datetime-local"
                          value={form.offerEndDate}
                          onChange={(e) => setForm((prev) => ({ ...prev, offerEndDate: e.target.value }))}
                          className="w-full rounded-xl border border-white/10 bg-[#090D16] px-3 py-2 text-xs text-white focus:border-[#F87000] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Predictable Pricing Packages (Zero Hidden Fees) */}
              <div className="pt-4 border-t border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles size={13} className="text-[#F87000]" />
                      <span>Predictable Pricing. Zero Hidden Fees. (Commercial Packages)</span>
                    </label>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Configure the licensing tiers shown in the pricing section on the product detail page.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        pricingPlans: [
                          ...(prev.pricingPlans || []),
                          {
                            name: "New Package",
                            price: "₹14,999",
                            numericPrice: 14999,
                            popular: false,
                            description: "Custom package description.",
                            features: ["100% Full Source Code Ownership"],
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>Add Package</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {(form.pricingPlans || []).map((plan, pIdx) => (
                    <div
                      key={pIdx}
                      className={`rounded-xl border p-4 space-y-3 ${
                        plan.popular
                          ? "border-[#F87000]/60 bg-[#F87000]/[0.04]"
                          : "border-white/10 bg-[#090D16]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-bold uppercase text-slate-400">
                          Tier #{pIdx + 1}
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 text-[11px] text-amber-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(plan.popular)}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setForm((prev) => ({
                                  ...prev,
                                  pricingPlans: prev.pricingPlans.map((item, idx) =>
                                    idx === pIdx ? { ...item, popular: checked } : item
                                  ),
                                }));
                              }}
                              className="rounded border-white/20 bg-black/40 text-[#F87000] focus:ring-0"
                            />
                            <span>Popular</span>
                          </label>

                          {(form.pricingPlans || []).length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  pricingPlans: prev.pricingPlans.filter((_, idx) => idx !== pIdx),
                                }))
                              }
                              title="Remove Package"
                              className="p-1 rounded text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">
                          Package Name
                        </label>
                        <input
                          type="text"
                          value={plan.name || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((prev) => ({
                              ...prev,
                              pricingPlans: prev.pricingPlans.map((item, idx) =>
                                idx === pIdx ? { ...item, name: val } : item
                              ),
                            }));
                          }}
                          placeholder="e.g., Starter Solution"
                          className="w-full rounded-lg border border-white/10 bg-[#0F172A] px-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">
                            Display Price
                          </label>
                          <input
                            type="text"
                            value={plan.price || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              const digits = Number(val.replace(/[^0-9.]/g, ""));
                              setForm((prev) => ({
                                ...prev,
                                pricingPlans: prev.pricingPlans.map((item, idx) =>
                                  idx === pIdx
                                    ? {
                                        ...item,
                                        price: val,
                                        numericPrice: Number.isFinite(digits) && digits > 0 ? digits : item.numericPrice,
                                      }
                                    : item
                                ),
                              }));
                            }}
                            placeholder="₹9,999"
                            className="w-full rounded-lg border border-white/10 bg-[#0F172A] px-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">
                            Checkout Amount (₹)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={plan.numericPrice ?? ""}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setForm((prev) => ({
                                ...prev,
                                pricingPlans: prev.pricingPlans.map((item, idx) =>
                                  idx === pIdx ? { ...item, numericPrice: val } : item
                                ),
                              }));
                            }}
                            placeholder="9999"
                            className="w-full rounded-lg border border-white/10 bg-[#0F172A] px-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">
                          Short Description
                        </label>
                        <input
                          type="text"
                          value={plan.description || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((prev) => ({
                              ...prev,
                              pricingPlans: prev.pricingPlans.map((item, idx) =>
                                idx === pIdx ? { ...item, description: val } : item
                              ),
                            }));
                          }}
                          placeholder="Core platform package..."
                          className="w-full rounded-lg border border-white/10 bg-[#0F172A] px-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">
                          Included Features (one per line)
                        </label>
                        <textarea
                          rows={4}
                          value={
                            Array.isArray(plan.features)
                              ? plan.features.join("\n")
                              : plan.features || ""
                          }
                          onChange={(e) => {
                            const lines = e.target.value.split("\n");
                            setForm((prev) => ({
                              ...prev,
                              pricingPlans: prev.pricingPlans.map((item, idx) =>
                                idx === pIdx ? { ...item, features: lines } : item
                              ),
                            }));
                          }}
                          placeholder="Complete Customer Web Platform&#10;Core Administrative Control Panel"
                          className="w-full rounded-lg border border-white/10 bg-[#0F172A] px-3 py-1.5 text-[11px] text-slate-200 focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-white/10 px-5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-xs font-semibold text-white shadow-lg hover:from-emerald-500 hover:to-teal-500 transition disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : editingId ? "Update Product" : "Publish Product"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-3 text-slate-500" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search products by title, category, pricing, offer..."
              className="w-full rounded-xl border border-white/10 bg-[#090D16] pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              {["All", "Published", "Draft"].map((status) => (
                <button
                  key={status}
                  onClick={() => {
                    setStatusFilter(status);
                    setCurrentPage(1);
                  }}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    statusFilter === status
                      ? "bg-emerald-600 text-white shadow"
                      : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="flex items-center rounded-lg border border-white/10 bg-[#090D16] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                title="Table View"
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  viewMode === "table"
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <List size={13} />
                <span>Table</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                title="Card View"
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <LayoutGrid size={13} />
                <span>Grid</span>
              </button>
            </div>
          </div>
        </div>

        {/* Products Grid / Table */}
        {isLoading ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading digital products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#090D16] p-12 text-center">
            <Package size={40} className="mx-auto text-slate-600 mb-3" />
            <p className="text-base font-semibold text-white">No products found</p>
            <p className="text-xs text-slate-400 mt-1">Try adjusting your search or add a new product above.</p>
          </div>
        ) : (
          <>
            {viewMode === "table" ? (
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#090D16] shadow-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.03] text-[11px] font-mono uppercase tracking-wider text-slate-400">
                      <th className="py-3.5 px-4">Product</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Price</th>
                      <th className="py-3.5 px-4">Offer</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {paginatedProducts.map((prod) => (
                      <tr key={prod.id} className="hover:bg-white/[0.02] transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-14 shrink-0 rounded-lg bg-[#0F172A] border border-white/10 overflow-hidden flex items-center justify-center">
                              {prod.imageUrl ? (
                                <img
                                  src={resolveMediaUrl(prod.imageUrl)}
                                  alt={prod.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Package size={16} className="text-slate-500" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-white truncate max-w-[240px]">{prod.title}</p>
                              <p className="text-[11px] text-slate-500 truncate max-w-[240px]">{prod.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 whitespace-nowrap">
                            {prod.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-white whitespace-nowrap">
                          {prod.price || "Contact"}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {prod.offer ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F87000]/15 border border-[#F87000]/30 text-[#F87000]">
                              <Tag size={10} />
                              <span>{prod.offer}</span>
                            </span>
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              prod.status === "Published"
                                ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}
                          >
                            {prod.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {prod.liveUrl && (
                              <a
                                href={prod.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Open Live Website"
                                className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10 transition"
                              >
                                <ExternalLink size={14} />
                              </a>
                            )}
                            <button
                              onClick={() => setViewingProduct(prod)}
                              title="View Details"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              onClick={() => handleEdit(prod)}
                              title="Edit Product"
                              className="p-1.5 rounded-lg text-blue-400 hover:bg-blue-500/10 transition cursor-pointer"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(prod.id)}
                              title="Delete Product"
                              className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="rounded-2xl border border-white/10 bg-[#090D16] p-5 shadow-xl flex flex-col justify-between relative group hover:border-emerald-500/30 transition-all"
                  >
                    <div>
                      {prod.imageUrl && (
                        <div className="mb-3 h-36 w-full rounded-xl overflow-hidden border border-white/10 bg-[#0F172A]">
                          <img
                            src={resolveMediaUrl(prod.imageUrl)}
                            alt={prod.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      {/* Top Badges & Status */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                          {prod.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            prod.status === "Published"
                              ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}
                        >
                          {prod.status}
                        </span>
                      </div>

                      {/* Title & Label */}
                      <h3 className="text-lg font-bold text-white group-hover:text-emerald-300 transition-colors">
                        {prod.title}
                      </h3>
                      {prod.label && (
                        <p className="text-[11px] text-[#F87000] font-medium mt-0.5">{prod.label}</p>
                      )}

                      <p className="text-xs text-slate-400 mt-2.5 line-clamp-2 leading-relaxed">
                        {prod.summary}
                      </p>

                      {/* Price & Offer Tags */}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/5 border border-white/5 text-xs font-semibold text-slate-300">
                          <span className="text-[#F87000]">Pricing:</span>
                          <span className="font-mono text-white">{prod.price || "Contact for Quote"}</span>
                        </div>
                        {prod.offer && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F87000]/15 border border-[#F87000]/30 text-xs font-bold text-[#F87000]">
                            <Tag size={11} />
                            <span>{prod.offer}</span>
                          </span>
                        )}
                      </div>

                      {/* Tech stack badges */}
                      <div className="mt-3 flex flex-wrap gap-1">
                        {(prod.technologies || []).slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 text-[10px] font-mono rounded bg-white/[0.03] text-slate-400 border border-white/5"
                          >
                            {tech}
                          </span>
                        ))}
                        {(prod.technologies || []).length > 4 && (
                          <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-white/[0.03] text-slate-500">
                            +{(prod.technologies || []).length - 4}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bottom Links & Actions */}
                    <div className="mt-5 pt-4 border-t border-white/5 space-y-3">
                      {prod.liveUrl ? (
                        <a
                          href={prod.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 hover:text-white text-xs font-semibold transition"
                        >
                          <Globe size={13} />
                          <span>Go to Website (Live Product)</span>
                          <ExternalLink size={12} />
                        </a>
                      ) : (
                        <div className="text-[11px] text-slate-500 text-center py-1.5 italic">
                          No live website URL configured
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs">
                        <button
                          onClick={() => setViewingProduct(prod)}
                          className="text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye size={13} />
                          <span>Details</span>
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(prod)}
                            className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 px-2 py-1 rounded hover:bg-blue-500/10 transition cursor-pointer"
                          >
                            <Edit size={13} />
                            <span>Edit</span>
                          </button>

                          <button
                            onClick={() => handleDelete(prod.id)}
                            className="inline-flex items-center gap-1 text-red-400 hover:text-red-300 px-2 py-1 rounded hover:bg-red-500/10 transition cursor-pointer"
                          >
                            <Trash2 size={13} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Admin Pagination Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-white/10">
              <p className="text-xs text-slate-400">
                Showing <span className="font-semibold text-white">{startIdx + 1}</span>–
                <span className="font-semibold text-white">
                  {Math.min(startIdx + pageSize, filteredProducts.length)}
                </span>{" "}
                of <span className="font-semibold text-white">{filteredProducts.length}</span> products
              </p>

              {totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                  >
                    <ChevronLeft size={14} />
                    <span>Prev</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition cursor-pointer ${
                        pageNum === safePage
                          ? "bg-emerald-600 text-white shadow"
                          : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white border border-white/10"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {/* View Details Modal */}
        {viewingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0F172A] p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-mono uppercase text-emerald-400 font-semibold">
                  {viewingProduct.category}
                </span>
                <button onClick={() => setViewingProduct(null)} className="text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-white">{viewingProduct.title}</h2>
                {viewingProduct.label && (
                  <p className="text-xs text-[#F87000] font-medium mt-0.5">{viewingProduct.label}</p>
                )}
                <p className="text-xs font-mono text-slate-500 mt-1">ID: {viewingProduct.id} | Slug: {viewingProduct.slug}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
                <span className="text-xs font-bold text-white block">Summary:</span>
                <p className="text-xs text-slate-300 leading-relaxed">{viewingProduct.summary}</p>
              </div>

              {viewingProduct.description && (
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
                  <span className="text-xs font-bold text-white block">Full Description:</span>
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{viewingProduct.description}</p>
                </div>
              )}

              {/* Technologies */}
              <div>
                <span className="text-xs font-bold text-slate-300 block mb-2">Technologies:</span>
                <div className="flex flex-wrap gap-1.5">
                  {(viewingProduct.technologies || []).map((t) => (
                    <span key={t} className="px-2.5 py-1 text-xs font-mono rounded bg-white/5 text-slate-300 border border-white/10">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Features */}
              <div>
                <span className="text-xs font-bold text-slate-300 block mb-2">Features:</span>
                <div className="space-y-1">
                  {(viewingProduct.features || []).map((f, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle size={13} className="text-emerald-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Link */}
              {viewingProduct.liveUrl && (
                <div className="pt-2">
                  <a
                    href={viewingProduct.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition shadow"
                  >
                    <span>Visit Live Website</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              )}

              <div className="flex justify-end pt-4 border-t border-white/10">
                <button
                  onClick={() => setViewingProduct(null)}
                  className="px-5 py-2 rounded-xl bg-white/5 text-xs font-semibold text-slate-300 hover:bg-white/10"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
