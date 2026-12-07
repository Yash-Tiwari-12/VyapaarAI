import React, { useMemo, useState } from "react";
import {
  Camera,
  Eye,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { Product, StockFilter } from "../types";
import { formatINR, getProductStatus } from "../utils/storeLogic";
import { ProductModal } from "./ProductModal";

export const StockView: React.FC = () => {
  const {
    state,
    t,
    stockFilter,
    setStockFilter,
    setShowAddProductModal,
    setShowPhotoEntryModal,
    setPreselectedBillProductId,
    setActiveTab,
    adjustStock,
    deleteProduct,
    restoreProduct,
    notify,
  } = useStore();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [qtyModalProduct, setQtyModalProduct] = useState<Product | null>(null);
  const [qtyMode, setQtyMode] = useState<"add" | "set">("add");
  const [qtyInput, setQtyInput] = useState("5");
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [quickRestockOpen, setQuickRestockOpen] = useState(false);
  const [quickRestockId, setQuickRestockId] = useState("");
  const [quickRestockQty, setQuickRestockQty] = useState("10");

  const categories = useMemo(() => {
    const set = new Set<string>();
    state.products.forEach((p) => {
      if (!p.deleted) set.add(p.category);
    });
    return ["all", ...Array.from(set)];
  }, [state.products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.products.filter((p) => {
      if (stockFilter === "deleted") {
        if (!p.deleted) return false;
      } else {
        if (p.deleted) return false;
      }
      if (categoryFilter !== "all" && p.category !== categoryFilter) {
        return false;
      }
      if (q && !p.name.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) {
        return false;
      }
      const st = getProductStatus(p);
      if (stockFilter === "low") return st === "low_stock";
      if (stockFilter === "out") return st === "out_of_stock";
      if (stockFilter === "expiring") return st === "expiring_soon";
      if (stockFilter === "expired") return st === "expired";
      return true;
    });
  }, [state.products, stockFilter, search, categoryFilter]);

  const filterTabs: Array<{ id: StockFilter; label: string }> = [
    { id: "all", label: t.stock.filters.all },
    { id: "low", label: t.stock.filters.low },
    { id: "out", label: t.stock.filters.out },
    { id: "expiring", label: t.stock.filters.expiring },
    { id: "expired", label: t.stock.filters.expired },
    { id: "deleted", label: t.stock.filters.deleted },
  ];

  const handleQtySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qtyModalProduct) return;
    const val = Number(qtyInput);
    if (!Number.isFinite(val) || val < 0) {
      notify("Sahi quantity daalein.", "error");
      return;
    }
    if (qtyMode === "add") {
      adjustStock(qtyModalProduct.id, val);
      notify(`${qtyModalProduct.name} mein +${val} ${qtyModalProduct.unit} joda gaya.`);
    } else {
      const delta = val - qtyModalProduct.quantity;
      adjustStock(qtyModalProduct.id, delta);
      notify(`${qtyModalProduct.name} ki quantity ${val} ${qtyModalProduct.unit} kar di gayi.`);
    }
    setQtyModalProduct(null);
  };

  const handleQuickRestock = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(quickRestockQty);
    const prod = state.products.find((p) => p.id === quickRestockId);
    if (!prod || !Number.isFinite(qty) || qty <= 0) {
      notify("Product aur sahi quantity chunno.", "error");
      return;
    }
    adjustStock(prod.id, qty);
    notify(`${prod.name} mein +${qty} ${prod.unit} jod diya gaya!`);
    setQuickRestockOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#322D29]">
          {t.stock.title}
        </h1>
        <p className="text-sm text-[#6C6259] mt-1">{t.stock.subtitle}</p>
      </div>

      {/* Search + Category select */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex flex-1 items-center gap-3 rounded-2xl border border-[#E2D9CE] bg-white px-4 py-3 shadow-2xs">
          <Search className="h-4 w-4 shrink-0 text-[#6C6259]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.stock.searchPlaceholder}
            aria-label={t.stock.searchPlaceholder}
            className="w-full bg-transparent text-sm text-[#322D29] placeholder:text-[#8E8378] focus:outline-none"
          />
        </div>
        <select
          aria-label="Category filter"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-2xl border border-[#E2D9CE] bg-white px-4 py-3 text-sm font-medium text-[#322D29] focus:outline-none"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === "all" ? "Sab Categories" : c}
            </option>
          ))}
        </select>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {filterTabs.map((tab) => {
          const isActive = stockFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStockFilter(tab.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? "bg-[#72383D] text-white"
                  : "border border-[#E2D9CE] bg-white text-[#322D29] hover:bg-[#F7F3ED]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 3 Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setShowAddProductModal(true)}
          className="flex items-center justify-center gap-2 rounded-2xl bg-[#72383D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#844147] transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>{t.stock.addNewBtn}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowPhotoEntryModal(true)}
          className="flex items-center justify-center gap-2 rounded-2xl bg-[#D8CFC3] px-4 py-3 text-sm font-semibold text-[#322D29] hover:bg-[#CCC2B4] transition-colors"
        >
          <Camera className="h-4 w-4" />
          <span>{t.stock.photoBtn}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            const first = state.products.find((p) => !p.deleted);
            setQuickRestockId(first?.id || "");
            setQuickRestockQty("10");
            setQuickRestockOpen(true);
          }}
          className="flex items-center justify-center gap-2 rounded-2xl bg-[#D8CFC3] px-4 py-3 text-sm font-semibold text-[#322D29] hover:bg-[#CCC2B4] transition-colors"
        >
          <span>📥</span>
          <span>{t.stock.addStockBtn}</span>
        </button>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8CFC3] bg-white p-10 text-center">
          <p className="text-base font-bold text-[#322D29]">{t.stock.emptyTitle}</p>
          <button
            type="button"
            onClick={() => setShowAddProductModal(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#72383D] px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            <span>{t.stock.addNewBtn}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProducts.map((product) => {
            const st = getProductStatus(product);
            const qtyColor =
              st === "expired" || st === "out_of_stock"
                ? "text-[#B84534]"
                : st === "low_stock"
                ? "text-[#B45309]"
                : "text-[#322D29]";

            return (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-3xl border border-[#E2D9CE] bg-white p-4 shadow-2xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F4EFE8] text-2xl">
                        {product.emoji}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#322D29] leading-snug">
                          {product.name}
                        </h3>
                        <p className="text-xs text-[#6C6259] mt-0.5 leading-relaxed">
                          {product.category} · {t.stock.buyPrice}:{" "}
                          <span className="tabular-nums">
                            {formatINR(product.purchasePrice)}
                          </span>{" "}
                          · {t.stock.sellPrice}:{" "}
                          <span className="tabular-nums font-medium text-[#322D29]">
                            {formatINR(product.sellingPrice)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className={`text-xl font-bold tabular-nums leading-none ${qtyColor}`}>
                        {product.quantity}
                      </div>
                      <div className="text-[11px] text-[#6C6259] mt-1">
                        {product.unit}
                      </div>
                    </div>
                  </div>

                  {/* Status indicator */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-semibold">
                    {st === "available" && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E9F4EC] px-2.5 py-1 text-[#15803D]">
                        <span>●</span>
                        <span>{t.stock.statusAvailable}</span>
                      </span>
                    )}
                    {st === "low_stock" && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FBF1DF] px-2.5 py-1 text-[#B45309]">
                        <span>●</span>
                        <span>{t.stock.statusLow}</span>
                      </span>
                    )}
                    {st === "out_of_stock" && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FBEAE7] px-2.5 py-1 text-[#B84534]">
                        <span>●</span>
                        <span>{t.stock.statusOut}</span>
                      </span>
                    )}
                    {st === "expired" && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#B84534] px-2.5 py-1 text-white">
                        <span>●</span>
                        <span>{t.stock.statusExpired}</span>
                      </span>
                    )}
                    {st === "expiring_soon" && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FBF1DF] px-2.5 py-1 text-[#B45309]">
                        <span>●</span>
                        <span>{t.stock.statusExpiring}</span>
                      </span>
                    )}
                  </div>

                  {product.expiryDate && (
                    <div
                      className={`mt-2 rounded-xl px-3 py-1.5 text-[11px] font-medium ${
                        st === "expired"
                          ? "bg-[#F6E6E2] text-[#B84534]"
                          : "bg-[#F4EFE8] text-[#6C6259]"
                      }`}
                    >
                      {t.stock.expiryLabel}:{" "}
                      {new Date(product.expiryDate).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  )}
                </div>

                {/* 2x2 Action Buttons */}
                {product.deleted ? (
                  <div className="mt-4 pt-3 border-t border-[#EFE9E1]">
                    <button
                      type="button"
                      onClick={() => {
                        restoreProduct(product.id);
                        notify(`${product.name} wapas stock mein aa gaya.`);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#72383D] py-2 text-xs font-semibold text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Wapas Jodein (Restore)</span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setQtyModalProduct(product);
                        setQtyMode("add");
                        setQtyInput("5");
                      }}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-[#72383D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#844147] transition-colors"
                    >
                      <span>📥</span>
                      <span>{t.stock.btnAddStock}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreselectedBillProductId(product.id);
                        setActiveTab("billing");
                      }}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-[#D8CFC3] px-3 py-2 text-xs font-semibold text-[#322D29] hover:bg-[#CCC2B4] transition-colors"
                    >
                      <span>💰</span>
                      <span>{t.stock.btnSell}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDetailProduct(product)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E2D9CE] bg-white px-3 py-2 text-xs font-semibold text-[#322D29] hover:bg-[#F7F3ED] transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#6C6259]" />
                      <span>{t.stock.btnDetails}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setQtyModalProduct(product);
                        setQtyMode("set");
                        setQtyInput(String(product.quantity));
                      }}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E2D9CE] bg-white px-3 py-2 text-xs font-semibold text-[#322D29] hover:bg-[#F7F3ED] transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5 text-[#6C6259]" />
                      <span>{t.stock.btnEditQty}</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Edit Modal */}
      <ProductModal
        open={editModalOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setEditModalOpen(false);
          setEditingProduct(null);
        }}
      />

      {/* Quick Restock / Quantity Modal */}
      {qtyModalProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl border border-[#E2D9CE]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CE]">
              <h3 className="text-base font-bold text-[#322D29]">
                {qtyModalProduct.emoji} {qtyModalProduct.name}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setQtyModalProduct(null)}
                className="rounded-full p-1 hover:bg-[#EFE9E1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleQtySubmit} className="mt-4 space-y-4">
              <div className="flex items-center justify-between text-xs text-[#6C6259]">
                <span>Abhi ka Stock:</span>
                <span className="font-bold text-[#322D29] tabular-nums">
                  {qtyModalProduct.quantity} {qtyModalProduct.unit}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() =>
                    setQtyInput((v) => String(Math.max(0, Number(v || 0) - 1)))
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8CFC3] bg-[#F4EFE8]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min="0"
                  value={qtyInput}
                  onChange={(e) => setQtyInput(e.target.value)}
                  className="flex-1 rounded-xl border border-[#D8CFC3] px-3 py-2 text-center text-base font-bold tabular-nums"
                />
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQtyInput((v) => String(Number(v || 0) + 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8CFC3] bg-[#F4EFE8]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#72383D] py-2.5 text-sm font-semibold text-white hover:bg-[#844147]"
              >
                {qtyMode === "add" ? "Stock Mein Jodein" : "Quantity Save Karein"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Product Details / Edit / Delete Modal */}
      {detailProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-[#E2D9CE]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CE]">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{detailProduct.emoji}</span>
                <h3 className="text-lg font-bold text-[#322D29]">
                  {detailProduct.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setDetailProduct(null)}
                className="rounded-full p-1 hover:bg-[#EFE9E1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between py-1.5 border-b border-[#F4EFE8]">
                <span className="text-[#6C6259]">Category</span>
                <span className="font-semibold">{detailProduct.category}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F4EFE8]">
                <span className="text-[#6C6259]">{t.stock.buyPrice}</span>
                <span className="font-semibold tabular-nums">
                  {formatINR(detailProduct.purchasePrice)}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F4EFE8]">
                <span className="text-[#6C6259]">{t.stock.sellPrice}</span>
                <span className="font-semibold tabular-nums">
                  {formatINR(detailProduct.sellingPrice)}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F4EFE8]">
                <span className="text-[#6C6259]">Munafa / {detailProduct.unit}</span>
                <span className="font-semibold text-[#15803D] tabular-nums">
                  {formatINR(
                    detailProduct.sellingPrice - detailProduct.purchasePrice
                  )}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F4EFE8]">
                <span className="text-[#6C6259]">Stock Quantity</span>
                <span className="font-semibold tabular-nums">
                  {detailProduct.quantity} {detailProduct.unit}
                </span>
              </div>
              {detailProduct.expiryDate && (
                <div className="flex justify-between py-1.5 border-b border-[#F4EFE8]">
                  <span className="text-[#6C6259]">Expiry Date</span>
                  <span className="font-semibold">{detailProduct.expiryDate}</span>
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const p = detailProduct;
                  setDetailProduct(null);
                  setEditingProduct(p);
                  setEditModalOpen(true);
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#72383D] py-2.5 text-xs font-semibold text-white hover:bg-[#844147]"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit Karein</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(detailProduct.id);
                  notify(`${detailProduct.name} stock se hata diya gaya.`, "info");
                  setDetailProduct(null);
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E4BFB7] bg-[#F6E6E2] px-4 py-2.5 text-xs font-semibold text-[#B84534] hover:bg-[#F0D5CF]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Hatayein</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Restock Selector Modal */}
      {quickRestockOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl border border-[#E2D9CE]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CE]">
              <h3 className="text-base font-bold text-[#322D29]">
                Maal Jodo (Quick Restock)
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setQuickRestockOpen(false)}
                className="rounded-full p-1 hover:bg-[#EFE9E1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleQuickRestock} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#322D29] mb-1">
                  Product Chunno
                </label>
                <select
                  value={quickRestockId}
                  onChange={(e) => setQuickRestockId(e.target.value)}
                  className="w-full rounded-xl border border-[#D8CFC3] bg-white px-3 py-2.5 text-sm"
                >
                  {state.products
                    .filter((p) => !p.deleted)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.emoji} {p.name} ({p.quantity} {p.unit})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#322D29] mb-1">
                  Kitna jodna hai?
                </label>
                <input
                  type="number"
                  min="1"
                  value={quickRestockQty}
                  onChange={(e) => setQuickRestockQty(e.target.value)}
                  className="w-full rounded-xl border border-[#D8CFC3] px-3 py-2.5 text-sm tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#72383D] py-2.5 text-sm font-semibold text-white hover:bg-[#844147]"
              >
                Stock Update Karein
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
