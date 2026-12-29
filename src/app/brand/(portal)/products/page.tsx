"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Package, Plus, Search, Trash2, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListLoadingState } from "@/components/ui/ListStates";
import { InputField } from "@/components/ui/InputField";
import { useSession } from "@/context/SessionContext";
import { productService } from "@/services/productService";
import { ProductCategory } from "@/types";
import { formatINR } from "@/utils/currency";
import { validatePositiveNumber, validateRequired } from "@/utils/validation";

const CATEGORIES: (ProductCategory | "All")[] = ["All", "Gear", "Apparel", "Nutrition", "Recovery"];

export default function BrandProductsPage() {
  const { products, addProduct, deleteProduct, isHydrated } = useSession();

  const [categoryFilter, setCategoryFilter] = useState<ProductCategory | "All">("All");
  const [query, setQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState<ProductCategory>("Gear");
  const [priceInr, setPriceInr] = useState("");
  const [stock, setStock] = useState("10");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");
  const [highlightsInput, setHighlightsInput] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(
    () => productService.filterProducts(products, categoryFilter, query),
    [products, categoryFilter, query]
  );

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const nameErr = validateRequired(name, "Product name");
    const priceErr = validatePositiveNumber(priceInr, "Price (INR)");
    const skuErr = validateRequired(sku, "SKU");

    if (nameErr) nextErrors.name = nameErr;
    if (priceErr) nextErrors.priceInr = priceErr;
    if (skuErr) nextErrors.sku = skuErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const res = await addProduct({
      name,
      subtitle: subtitle || `${category} collection`,
      category,
      priceInr: Number(priceInr),
      stock: Math.max(0, Number(stock) || 0),
      sku,
      description:
        description || "Built for daily strength and recovery routines across FITQORA.",
      highlights: highlightsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setSubmitting(false);

    if (res.ok) {
      setName("");
      setSubtitle("");
      setPriceInr("");
      setStock("10");
      setSku("");
      setDescription("");
      setHighlightsInput("");
      setShowAddForm(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
            YOUR STOREFRONT
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Products &amp; listings
          </h1>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            Manage the gear your community loves in INR (₹).
          </p>
        </div>
        <Button onClick={() => setShowAddForm((prev) => !prev)}>
          {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showAddForm ? "Close form" : "Add product"}
        </Button>
      </div>

      {/* Interactive Add Product Form */}
      {showAddForm && (
        <Card className="border-[#FF8A00]/50">
          <h2 className="text-base font-bold text-white">New product listing</h2>
          <p className="mt-0.5 text-xs text-[#B8B0A8]">
            Enter product details and Indian Rupee (₹) pricing. Saved in current browser session.
          </p>

          <form onSubmit={handleCreateProduct} className="mt-4 space-y-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField
                label="Product name"
                placeholder="e.g., Insulated Training Bottle"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
              />
              <InputField
                label="Short subtitle"
                placeholder="e.g., Double-wall stainless steel"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#FFF5E8]">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory)}
                  className="w-full rounded-lg border border-[#4A3E44] bg-[#392F30] px-3 py-2.5 text-sm text-white outline-none focus:border-[#FF8A00]"
                >
                  <option value="Gear">Gear</option>
                  <option value="Apparel">Apparel</option>
                  <option value="Nutrition">Nutrition</option>
                  <option value="Recovery">Recovery</option>
                </select>
              </div>
              <InputField
                label="Price (INR ₹)"
                type="number"
                min="1"
                placeholder="1499"
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
                error={errors.priceInr}
              />
              <InputField
                label="Stock quantity"
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
              <InputField
                label="SKU"
                placeholder="FQ-BTL-01"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                error={errors.sku}
              />
            </div>

            <InputField
              label="Description"
              placeholder="Describe materials, sizing, and workout benefits..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <InputField
              label="Highlights (comma-separated)"
              placeholder="e.g., Leak-resistant lid, BPA-free steel, Sweat-proof finish"
              value={highlightsInput}
              onChange={(e) => setHighlightsInput(e.target.value)}
            />

            <div className="flex justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Publish to session
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Filter Bar */}
      <Card className="flex flex-wrap items-center justify-between gap-3 p-3 sm:p-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                categoryFilter === cat
                  ? "bg-[#FF8A00] font-semibold text-[#080B16]"
                  : "text-[#B8B0A8] hover:bg-[#392F30] hover:text-white"
              }`}
            >
              {cat === "All" ? "All products" : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#B8B0A8]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-lg border border-[#4A3E44] bg-[#392F30] py-1.5 pl-8 pr-3 text-xs text-white placeholder-[#B8B0A8] outline-none focus:border-[#FF8A00]"
          />
        </div>
      </Card>

      {/* Product Grid or Empty State */}
      {!isHydrated ? (
        <ListLoadingState label="Loading products..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products listed yet."
          description="Click Add product above to list your first item with Indian Rupee (₹) pricing."
          action={
            <Button onClick={() => setShowAddForm(true)}>
              <Plus className="h-4 w-4" />
              Add product
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {filtered.map((product) => (
            <Card key={product.id} className="flex flex-col justify-between p-4">
              <div>
                <div className="relative flex h-44 items-center justify-center rounded-xl border border-[#3B3238] bg-[#29232A]">
                  <Package className="h-10 w-10 text-[#FF8A00]" />
                  <button
                    type="button"
                    onClick={() => deleteProduct(product.id)}
                    aria-label={`Delete ${product.name}`}
                    className="absolute right-2.5 top-2.5 rounded-lg bg-[#101522]/90 p-1.5 text-[#B8B0A8] hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h2 className="mt-4 text-sm font-bold text-white">{product.name}</h2>
                <p className="mt-1 text-xs text-[#B8B0A8]">
                  {product.category} • {product.sku}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-bold text-white">
                    {formatINR(product.priceInr)}
                  </span>
                  <span className="text-[11px] text-[#B8B0A8]">{product.stock} in stock</span>
                </div>
              </div>
              <Link
                href={`/brand/products/${product.id}`}
                className="mt-4 flex w-full items-center justify-center rounded-lg border border-[#4A3E44] bg-[#29232A] py-2 text-xs font-semibold text-[#FFF5E8] transition hover:border-[#FF8A00]/60"
              >
                View product
              </Link>
            </Card>
          ))}
        </div>
      )}

      {/* Bottom Storefront Status */}
      <Card className="p-4">
        <p className="text-xs font-bold text-white">Your storefront status</p>
        <p className="mt-1 text-xs text-[#B8B0A8]">
          {products.length === 0
            ? "No active listings in this session yet. Add a product to preview your storefront."
            : `${products.length} listing(s) active in temporary browser state.`}
        </p>
      </Card>
    </div>
  );
}
