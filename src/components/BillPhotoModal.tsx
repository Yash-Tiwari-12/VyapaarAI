import React, { useRef, useState } from "react";
import { Camera, Check, Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { ExtractedBillItem } from "../types";

export const BillPhotoModal: React.FC = () => {
  const {
    state,
    showPhotoEntryModal,
    setShowPhotoEntryModal,
    setShowAddProductModal,
    addProduct,
    adjustStock,
    notify,
  } = useStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [loadingOcr, setLoadingOcr] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [supplierName, setSupplierName] = useState("");
  const [items, setItems] = useState<ExtractedBillItem[]>([]);

  if (!showPhotoEntryModal) return null;

  const resetAndClose = () => {
    setStep(1);
    setPreviewUrl(null);
    setOcrError(null);
    setItems([]);
    setSupplierName("");
    setShowPhotoEntryModal(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMimeType(file.type || "image/jpeg");
    setOcrError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const runOcr = async () => {
    if (!previewUrl) return;
    setLoadingOcr(true);
    setOcrError(null);
    try {
      const res = await fetch("/api/ai/ocr-bill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: previewUrl, mimeType }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOcrError(data.error || "OCR fail ho gaya. Dobara koshish karein.");
        setLoadingOcr(false);
        return;
      }
      const extracted: ExtractedBillItem[] = (data.items || []).map(
        (it: Partial<ExtractedBillItem>) => ({
          name: it.name || "Unknown Item",
          category: it.category || "Kirana",
          unit: it.unit || "pcs",
          quantity: Number(it.quantity) || 1,
          purchasePrice: Number(it.purchasePrice) || 0,
          sellingPrice:
            Number(it.sellingPrice) ||
            Math.round((Number(it.purchasePrice) || 0) * 1.15),
        })
      );
      setSupplierName(data.supplierName || "");
      setItems(extracted);
      setStep(2);
    } catch {
      setOcrError("Network error: Bill photo server tak nahi pahunch saki.");
    } finally {
      setLoadingOcr(false);
    }
  };

  const updateItem = (
    idx: number,
    patch: Partial<ExtractedBillItem>
  ) => {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const handleConfirmImport = () => {
    if (items.length === 0) {
      notify("Kam se kam ek product hona chahiye.", "error");
      return;
    }
    let addedCount = 0;
    let updatedCount = 0;

    for (const item of items) {
      if (!item.name.trim() || item.quantity <= 0) continue;
      const existing = state.products.find(
        (p) => !p.deleted && p.name.toLowerCase() === item.name.trim().toLowerCase()
      );
      if (existing) {
        adjustStock(existing.id, item.quantity);
        updatedCount++;
      } else {
        addProduct({
          name: item.name.trim(),
          emoji: "📦",
          category: item.category || "Kirana",
          unit: item.unit || "pcs",
          purchasePrice: item.purchasePrice || 0,
          sellingPrice:
            item.sellingPrice || Math.round((item.purchasePrice || 10) * 1.15),
          quantity: item.quantity,
          minStock: 5,
        });
        addedCount++;
      }
    }

    notify(
      `${addedCount} naye product jode aur ${updatedCount} ka stock update hua!`
    );
    resetAndClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bill Ki Photo Se Entry"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl border border-[#E2D9CE] max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#322D29]">
              Bill Ki Photo Se Entry
            </h2>
            <p className="text-xs text-[#6C6259] mt-0.5">
              Supplier ka bill photo kheecho ya upload karo — hum padh lenge
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={resetAndClose}
            className="rounded-full p-1.5 hover:bg-[#EFE9E1]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3 Stepper */}
        <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
          {[
            { num: 1, label: "Photo Upload Karein" },
            { num: 2, label: "Details Check Karein" },
            { num: 3, label: "Sahi Hai Toh Confirm Karein" },
          ].map((s) => (
            <div key={s.num} className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  step === s.num
                    ? "bg-[#72383D] text-white"
                    : step > s.num
                    ? "bg-[#15803D] text-white"
                    : "bg-[#EFE9E1] text-[#6C6259]"
                }`}
              >
                {step > s.num ? "✓" : s.num}
              </span>
              <span
                className={`leading-tight ${
                  step === s.num ? "font-bold text-[#322D29]" : "text-[#8E8378]"
                }`}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Step 1: Upload & OCR */}
        {step === 1 && (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl bg-[#F4EFE8] px-4 py-3 text-xs text-[#6C6259]">
              💡 Supplier ke bill ki photo saaf honi chahiye. Hum bill mein se
              naam, kitna maal aur rate apne aap padh lenge.
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            {!previewUrl ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#D8CFC3] bg-[#FAF7F2] py-10 px-4 hover:border-[#72383D] transition-colors"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#72383D] text-white">
                  <Camera className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-bold text-[#322D29]">
                  Bill Ki Photo Khinchein Ya Upload Karein
                </p>
                <p className="mt-1 text-xs text-[#6C6259]">
                  Camera Se Khinchein / Gallery Se Chunno
                </p>
              </button>
            ) : (
              <div className="space-y-3">
                <div className="relative overflow-hidden rounded-2xl border border-[#E2D9CE] bg-[#FAF7F2]">
                  <img
                    src={previewUrl}
                    alt="Uploaded supplier bill preview"
                    className="max-h-64 w-full object-contain mx-auto"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewUrl(null);
                      setOcrError(null);
                    }}
                    className="absolute top-2 right-2 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    Badlein
                  </button>
                </div>

                {ocrError && (
                  <div className="rounded-2xl border border-[#E4BFB7] bg-[#F6E6E2] p-3.5 text-xs font-medium text-[#B84534]">
                    {ocrError}
                  </div>
                )}

                <button
                  type="button"
                  disabled={loadingOcr}
                  onClick={runOcr}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#72383D] py-3 text-sm font-bold text-white hover:bg-[#844147] disabled:opacity-60"
                >
                  {loadingOcr ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Bill Padh Rahe Hain...</span>
                    </>
                  ) : (
                    <span>🔍 Bill Se Maal Padhein (AI OCR)</span>
                  )}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#E2D9CE] py-2.5 text-xs font-semibold text-[#322D29] hover:bg-[#FAF7F2]"
            >
              <Upload className="h-4 w-4" />
              <span>Gallery Se Chunno</span>
            </button>

            <button
              type="button"
              onClick={() => {
                resetAndClose();
                setShowAddProductModal(true);
              }}
              className="w-full text-center text-xs font-semibold text-[#72383D] hover:underline"
            >
              ✍️ Haath Se Likho (Manual Entry)
            </button>
          </div>
        )}

        {/* Step 2: Review & Edit Extracted Items */}
        {step === 2 && (
          <div className="mt-4 space-y-4">
            {supplierName && (
              <p className="text-xs font-semibold text-[#6C6259]">
                Supplier: <strong className="text-[#322D29]">{supplierName}</strong>
              </p>
            )}

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#E2D9CE] bg-[#FAF7F2] p-3 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateItem(idx, { name: e.target.value })}
                      className="flex-1 rounded-lg border border-[#D8CFC3] bg-white px-2.5 py-1.5 text-xs font-semibold"
                    />
                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() =>
                        setItems((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-[#B84534] p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <label className="text-[10px] text-[#6C6259]">Qty ({item.unit})</label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(idx, { quantity: Number(e.target.value) || 0 })
                        }
                        className="w-full rounded-lg border border-[#D8CFC3] bg-white px-2 py-1 tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[#6C6259]">Kharid ₹</label>
                      <input
                        type="number"
                        min="0"
                        value={item.purchasePrice}
                        onChange={(e) =>
                          updateItem(idx, {
                            purchasePrice: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full rounded-lg border border-[#D8CFC3] bg-white px-2 py-1 tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[#6C6259]">Bikri ₹</label>
                      <input
                        type="number"
                        min="0"
                        value={item.sellingPrice}
                        onChange={(e) =>
                          updateItem(idx, {
                            sellingPrice: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full rounded-lg border border-[#D8CFC3] bg-white px-2 py-1 tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setItems((prev) => [
                  ...prev,
                  {
                    name: "Naya Item",
                    category: "Kirana",
                    unit: "pcs",
                    quantity: 1,
                    purchasePrice: 50,
                    sellingPrice: 60,
                  },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#72383D]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Ek Aur Item Jodein</span>
            </button>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 rounded-xl border border-[#D8CFC3] py-2.5 text-xs font-semibold text-[#322D29]"
              >
                Peeche Jayein
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 rounded-xl bg-[#72383D] py-2.5 text-xs font-semibold text-white"
              >
                Aage Badhein
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Final Confirm */}
        {step === 3 && (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl bg-[#E9F4EC] p-4 text-xs text-[#15803D] font-semibold">
              {items.length} products stock mein jodne ke liye taiyar hain.
            </div>
            <div className="space-y-1.5 text-xs max-h-56 overflow-y-auto">
              {items.map((it, idx) => (
                <div
                  key={idx}
                  className="flex justify-between rounded-xl bg-[#FAF7F2] px-3 py-2"
                >
                  <span className="font-semibold">{it.name}</span>
                  <span className="tabular-nums text-[#6C6259]">
                    +{it.quantity} {it.unit} · Kharid ₹{it.purchasePrice} / Bikri ₹
                    {it.sellingPrice}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex-1 rounded-xl border border-[#D8CFC3] py-2.5 text-xs font-semibold text-[#322D29]"
              >
                Edit Karein
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#15803D] py-2.5 text-xs font-bold text-white"
              >
                <Check className="h-4 w-4" />
                <span>Stock Mein Jodein</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
