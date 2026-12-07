import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  Clock,
  IndianRupee,
  Mic,
  Search,
  TrendingUp,
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { formatINR, parseVoiceCommand } from "../utils/storeLogic";

export const HomeView: React.FC = () => {
  const {
    state,
    t,
    metrics,
    setActiveTab,
    setStockFilter,
    setShowAddProductModal,
    setShowPhotoEntryModal,
    setShowVoiceModal,
    setPreselectedBillProductId,
    setAurBhiTab,
    adjustStock,
    notify,
  } = useStore();

  const [query, setQuery] = useState("");
  const [commandBanner, setCommandBanner] = useState<string | null>(null);

  const matchingProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return state.products
      .filter((p) => !p.deleted && p.name.toLowerCase().includes(q))
      .slice(0, 4);
  }, [query, state.products]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    const action = parseVoiceCommand(query, state);
    if (action.type === "open_add_product") {
      setShowAddProductModal(true);
      setQuery("");
      return;
    }
    if (action.type === "open_photo_entry") {
      setShowPhotoEntryModal(true);
      setQuery("");
      return;
    }
    if (action.type === "add_stock" && action.productName && action.qtyDelta) {
      const prod = state.products.find((p) => p.name === action.productName);
      if (prod) {
        adjustStock(prod.id, action.qtyDelta);
        notify(action.message, "success");
        setQuery("");
        return;
      }
    }
    if (action.type === "navigate" && action.targetTab) {
      if (action.targetAurBhiTab) setAurBhiTab(action.targetAurBhiTab);
      setActiveTab(action.targetTab);
      setQuery("");
      return;
    }
    if (action.type === "answer") {
      setCommandBanner(action.message);
      return;
    }
    if (matchingProducts.length > 0) {
      setActiveTab("stock");
      return;
    }
    setActiveTab("ai");
  };

  return (
    <div className="space-y-5">
      {/* Hero Espresso Card */}
      <section className="rounded-3xl bg-[#322D29] p-5 sm:p-7 text-white shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-bold leading-snug">
          {t.home.namaste}, {state.settings.ownerName} 👋
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#D6CDC0] leading-relaxed">
          {t.home.subtitle}
        </p>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          <button
            type="button"
            onClick={() => setShowVoiceModal(true)}
            className="lg:col-span-5 flex items-center gap-3.5 rounded-2xl bg-[#72383D] px-4 py-3.5 text-left transition-all duration-150 hover:bg-[#824147] active:scale-[0.99]"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
              <Mic className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-sm font-bold text-white leading-snug">
                {t.home.voiceCtaTitle}
              </span>
              <span className="block text-xs text-white/80 leading-snug mt-0.5">
                {t.home.voiceCtaSub}
              </span>
            </div>
          </button>

          <form onSubmit={handleSearchSubmit} className="lg:col-span-7 relative">
            <div className="flex h-full items-center gap-3 rounded-2xl border border-white/15 bg-[#453F3A] px-4 py-3.5 focus-within:border-white/40 transition-colors">
              <Search className="h-5 w-5 shrink-0 text-[#BFB5A9]" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (commandBanner) setCommandBanner(null);
                }}
                placeholder={t.home.searchPlaceholder}
                aria-label={t.home.searchPlaceholder}
                className="w-full bg-transparent text-sm text-white placeholder:text-[#BFB5A9] focus:outline-none"
              />
              {query.trim() && (
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-[#72383D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#844147]"
                >
                  Go
                </button>
              )}
            </div>

            {matchingProducts.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 z-20 rounded-2xl border border-[#E2D9CE] bg-white p-2 text-[#322D29] shadow-lg">
                {matchingProducts.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => {
                      setPreselectedBillProductId(prod.id);
                      setActiveTab("billing");
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-[#EFE9E1]"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <span>{prod.emoji}</span>
                      <span>{prod.name}</span>
                    </span>
                    <span className="text-xs text-[#6C6259] tabular-nums">
                      {prod.quantity} {prod.unit} · {formatINR(prod.sellingPrice)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </form>
        </div>

        {commandBanner && (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[#453F3A] border border-white/15 px-4 py-2.5 text-sm text-[#EFE9E1]">
            <span>{commandBanner}</span>
            <button
              type="button"
              onClick={() => setCommandBanner(null)}
              className="text-xs text-[#BFB5A9] hover:text-white"
            >
              Close
            </button>
          </div>
        )}
      </section>

      {/* 4 KPI Summary Cards */}
      <section aria-label={t.home.todaySales}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => setActiveTab("hisaab")}
            className="flex flex-col justify-between rounded-3xl bg-[#72383D] p-5 text-left text-white transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15">
              <IndianRupee className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <div className="text-2xl sm:text-3xl font-bold tabular-nums">
                {formatINR(metrics.todaySales)}
              </div>
              <div className="mt-1 text-sm font-semibold">{t.home.todaySales}</div>
              <div className="text-xs text-white/75 tabular-nums">
                {metrics.todayBillsCount} {t.home.billsUnit}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("hisaab")}
            className="flex flex-col justify-between rounded-3xl border border-[#E2D9CE] bg-white p-5 text-left text-[#322D29] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F4EFE8] text-[#72383D]">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <div className="text-2xl sm:text-3xl font-bold tabular-nums">
                {formatINR(metrics.todayProfit)}
              </div>
              <div className="mt-1 text-sm font-semibold">{t.home.todayProfit}</div>
              <div className="text-xs text-[#6C6259] line-clamp-2 mt-0.5">
                {t.home.profitNote}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setStockFilter("all");
              setActiveTab("stock");
            }}
            className="flex flex-col justify-between rounded-3xl border border-[#E2D9CE] bg-white p-5 text-left text-[#322D29] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F6ECEA] text-[#72383D]">
              <Boxes className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <div className="text-2xl sm:text-3xl font-bold tabular-nums">
                {metrics.totalProducts}
              </div>
              <div className="mt-1 text-sm font-semibold">{t.home.totalProducts}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setStockFilter("low");
              setActiveTab("stock");
            }}
            className="flex flex-col justify-between rounded-3xl bg-[#D8CFC3] p-5 text-left text-[#322D29] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/80 text-[#72383D]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <div className="text-2xl sm:text-3xl font-bold tabular-nums">
                {metrics.lowStockProducts.length}
              </div>
              <div className="mt-1 text-sm font-semibold">
                {t.home.lowStockTitle}
              </div>
              <div className="text-xs text-[#5E554D]">{t.home.lowStockSub}</div>
            </div>
          </button>
        </div>
      </section>

      {/* 6 Main Action Cards */}
      <section aria-label="Quick actions">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => setShowAddProductModal(true)}
            className="group flex min-h-[132px] flex-col justify-between rounded-3xl border border-[#E2D9CE] bg-white p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4EFE8] text-2xl">
              📦
            </div>
            <div className="mt-3">
              <div className="text-base font-bold text-[#322D29]">
                {t.home.actions.addStock}
              </div>
              <div className="text-xs text-[#6C6259] mt-0.5">
                {t.home.actions.addStockSub}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("billing")}
            className="group flex min-h-[132px] flex-col justify-between rounded-3xl border border-[#E2D9CE] bg-white p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEF4F9] text-2xl">
              🧾
            </div>
            <div className="mt-3">
              <div className="text-base font-bold text-[#322D29]">
                {t.home.actions.makeBill}
              </div>
              <div className="text-xs text-[#6C6259] mt-0.5">
                {t.home.actions.makeBillSub}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setShowPhotoEntryModal(true)}
            className="group flex min-h-[132px] flex-col justify-between rounded-3xl border border-[#E2D9CE] bg-white p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4EFE8] text-2xl">
              📸
            </div>
            <div className="mt-3">
              <div className="text-base font-bold text-[#322D29]">
                {t.home.actions.photoEntry}
              </div>
              <div className="text-xs text-[#6C6259] mt-0.5">
                {t.home.actions.photoEntrySub}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setShowVoiceModal(true)}
            className="group flex min-h-[132px] flex-col justify-between rounded-3xl bg-[#72383D] p-5 text-left text-white transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-2xl">
              🎙️
            </div>
            <div className="mt-3">
              <div className="text-base font-bold text-white">
                {t.home.actions.voiceWork}
              </div>
              <div className="text-xs text-white/80 mt-0.5">
                {t.home.actions.voiceWorkSub}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("hisaab")}
            className="group flex min-h-[132px] flex-col justify-between rounded-3xl border border-[#E2D9CE] bg-white p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4EFE8] text-2xl">
              📊
            </div>
            <div className="mt-3">
              <div className="text-base font-bold text-[#322D29]">
                {t.home.actions.todayHisaab}
              </div>
              <div className="text-xs text-[#6C6259] mt-0.5">
                {t.home.actions.todayHisaabSub}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("ai")}
            className="group flex min-h-[132px] flex-col justify-between rounded-3xl bg-[#322D29] p-5 text-left text-white transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-2xl">
              🤖
            </div>
            <div className="mt-3">
              <div className="text-base font-bold text-white">
                {t.home.actions.askAi}
              </div>
              <div className="text-xs text-[#BFB5A9] mt-0.5">
                {t.home.actions.askAiSub}
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Low Stock Alert Banner */}
      {metrics.lowStockProducts.length > 0 && (
        <section className="rounded-3xl border border-[#E6CFA5] bg-[#F5ECDB] p-5">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EAD6B0] text-[#9A5B13]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold text-[#322D29]">
                {t.home.lowStockBannerTitle}
              </h2>
              <p className="text-xs text-[#6C6259] mt-0.5">
                {t.home.lowStockBannerSub}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {metrics.lowStockProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setStockFilter("low");
                      setActiveTab("stock");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC89E] bg-white px-3 py-1.5 text-xs font-semibold text-[#322D29] hover:bg-[#FFFDF9] transition-colors"
                  >
                    <span>{p.emoji}</span>
                    <span>
                      {p.name} · {p.quantity} {p.unit}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Expiry Alert Banner */}
      {metrics.expiredProducts.length > 0 && (
        <section className="rounded-3xl border border-[#E4BFB7] bg-[#F6E6E2] p-5">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EED1CB] text-[#B84534]">
              <Clock className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold text-[#322D29]">
                {t.home.expiryBannerTitle} · {metrics.expiredProducts.length}
              </h2>
              <p className="text-xs text-[#6C6259] mt-0.5">
                {t.home.expiryBannerSub}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {metrics.expiredProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setStockFilter("expired");
                      setActiveTab("stock");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#B84534] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#A1392A] transition-colors"
                  >
                    <span>{p.emoji}</span>
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
