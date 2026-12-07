import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { Product } from "../types";

const EMOJI_OPTIONS = [
  "📦", "🍪", "🧂", "🌾", "🛢️", "🧈", "🍚", "👕",
  "🥻", "📓", "🧼", "🪥", "🧴", "🍫", "🥛", "☕",
  "🧃", "🍞", "🥔", "🍅", "🔌", "🔋", "💡", "🪑",
];

const CATEGORY_OPTIONS = [
  "Kirana",
  "Dairy",
  "Kapde",
  "Stationery",
  "Ghar",
  "Personal Care",
  "Snacks",
  "Electronics",
  "Other",
];

const UNIT_OPTIONS = [
  "pcs",
  "kg",
  "packet",
  "bottle",
  "bag",
  "box",
  "dozen",
  "meter",
  "litre",
];

interface ProductModalProps {
  open: boolean;
  editingProduct?: Product | null;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  open,
  editingProduct,
  onClose,
}) => {
  const { addProduct, updateProduct, notify } = useStore();

  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("📦");
  const [category, setCategory] = useState("Kirana");
  const [unit, setUnit] = useState("pcs");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [minStock, setMinStock] = useState("5");
  const [expiryDate, setExpiryDate] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setEmoji(editingProduct.emoji);
      setCategory(editingProduct.category);
      setUnit(editingProduct.unit);
      setPurchasePrice(String(editingProduct.purchasePrice));
      setSellingPrice(String(editingProduct.sellingPrice));
      setQuantity(String(editingProduct.quantity));
      setMinStock(String(editingProduct.minStock));
      setExpiryDate(editingProduct.expiryDate || "");
    } else {
      setName("");
      setEmoji("📦");
      setCategory("Kirana");
      setUnit("pcs");
      setPurchasePrice("");
      setSellingPrice("");
      setQuantity("");
      setMinStock("5");
      setExpiryDate("");
    }
    setError(null);
  }, [editingProduct, open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const buy = Number(purchasePrice);
    const sell = Number(sellingPrice);
    const qty = Number(quantity);
    const min = Number(minStock) || 5;

    if (!cleanName) {
      setError("Product ka naam zaroori hai.");
      return;
    }
    if (!Number.isFinite(buy) || buy < 0 || purchasePrice.trim() === "") {
      setError("Sahi Kharid Price daalein.");
      return;
    }
    if (!Number.isFinite(sell) || sell <= 0) {
      setError("Bikri Price 0 se zyada hona chahiye.");
      return;
    }
    if (!Number.isFinite(qty) || qty < 0 || quantity.trim() === "") {
      setError("Sahi Quantity daalein.");
      return;
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: cleanName,
        emoji,
        category,
        unit,
        purchasePrice: buy,
        sellingPrice: sell,
        quantity: qty,
        minStock: min,
        expiryDate: expiryDate || undefined,
      });
      notify(`${cleanName} update ho gaya.`);
    } else {
      addProduct({
        name: cleanName,
        emoji,
        category,
        unit,
        purchasePrice: buy,
        sellingPrice: sell,
        quantity: qty,
        minStock: min,
        expiryDate: expiryDate || undefined,
      });
      notify(`${cleanName} stock mein jod diya gaya!`);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingProduct ? "Product Edit Karein" : "Naya Product Jodein"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl border border-[#E2D9CE] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CE]">
          <h2 className="text-lg font-bold text-[#322D29]">
            {editingProduct ? "Product Edit Karein" : "Naya Product Jodein"}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#EFE9E1] text-[#6C6259]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl border border-[#E4BFB7] bg-[#F6E6E2] px-3.5 py-2.5 text-xs font-semibold text-[#B84534]">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="product-name-input"
              className="block text-xs font-semibold text-[#322D29] mb-1.5"
            >
              Product ka Naam
            </label>
            <input
              id="product-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jaise: Tata Tea 250g"
              className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm text-[#322D29] focus:border-[#72383D] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#322D29] mb-1.5">
              Icon Chunno
            </span>
            <div className="flex flex-wrap gap-1.5">
              {EMOJI_OPTIONS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmoji(em)}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border text-lg transition-colors ${
                    emoji === em
                      ? "border-[#72383D] bg-[#72383D]/10"
                      : "border-[#E2D9CE] hover:bg-[#EFE9E1]"
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="product-category-select"
                className="block text-xs font-semibold text-[#322D29] mb-1.5"
              >
                Kaunsi cheez hai? (Category)
              </label>
              <select
                id="product-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[#D8CFC3] bg-white px-3.5 py-2.5 text-sm text-[#322D29] focus:border-[#72383D] focus:outline-none"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="product-unit-select"
                className="block text-xs font-semibold text-[#322D29] mb-1.5"
              >
                Naap (unit)
              </label>
              <select
                id="product-unit-select"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full rounded-xl border border-[#D8CFC3] bg-white px-3.5 py-2.5 text-sm text-[#322D29] focus:border-[#72383D] focus:outline-none"
              >
                {UNIT_OPTIONS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="product-buy-price"
                className="block text-xs font-semibold text-[#322D29] mb-1.5"
              >
                Kharid Price (₹)
              </label>
              <input
                id="product-buy-price"
                type="number"
                min="0"
                step="any"
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(e.target.value)}
                placeholder="110"
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm text-[#322D29] tabular-nums focus:border-[#72383D] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="product-sell-price"
                className="block text-xs font-semibold text-[#322D29] mb-1.5"
              >
                Bikri Price (₹)
              </label>
              <input
                id="product-sell-price"
                type="number"
                min="0"
                step="any"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                placeholder="140"
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm text-[#322D29] tabular-nums focus:border-[#72383D] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="product-quantity"
                className="block text-xs font-semibold text-[#322D29] mb-1.5"
              >
                Kitna hai? (Quantity)
              </label>
              <input
                id="product-quantity"
                type="number"
                min="0"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="10"
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm text-[#322D29] tabular-nums focus:border-[#72383D] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="product-min-stock"
                className="block text-xs font-semibold text-[#322D29] mb-1.5"
              >
                Kam hone ki warning
              </label>
              <input
                id="product-min-stock"
                type="number"
                min="0"
                value={minStock}
                onChange={(e) => setMinStock(e.target.value)}
                placeholder="5"
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm text-[#322D29] tabular-nums focus:border-[#72383D] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="product-expiry"
              className="block text-xs font-semibold text-[#322D29] mb-1"
            >
              Expiry Date (kharab hone ki tareekh)
            </label>
            <input
              id="product-expiry"
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm text-[#322D29] focus:border-[#72383D] focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[#6C6259]">
              Khaane-peene wali cheezon mein likho — waqt pe warn milega
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#D8CFC3] bg-white px-4 py-2.5 text-sm font-semibold text-[#322D29] hover:bg-[#EFE9E1]"
            >
              Nahi, Rokko
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#72383D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#844147]"
            >
              Save Karein
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
