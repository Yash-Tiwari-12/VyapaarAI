import React, { useMemo, useRef, useState } from "react";
import {
  Bot,
  Loader2,
  Mic,
  Send,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { getTopSellingProducts } from "../utils/storeLogic";

export const AiSahayakView: React.FC = () => {
  const {
    state,
    t,
    metrics,
    appendChatMessage,
    clearChatHistory,
    setShowVoiceModal,
  } = useStore();

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const storeContext = useMemo(() => {
    const activeProducts = state.products.filter((p) => !p.deleted);
    return {
      shopName: state.settings.shopName,
      ownerName: state.settings.ownerName,
      todaySales: metrics.todaySales,
      todayBillsCount: metrics.todayBillsCount,
      todayEstimatedProfit: metrics.todayProfit,
      todayExpense: metrics.todayExpense,
      monthExpense: metrics.monthExpense,
      totalLenaHai: metrics.totalLenaHai,
      totalDenaHai: metrics.totalDenaHai,
      totalProducts: activeProducts.length,
      lowStockItems: metrics.lowStockProducts.map((p) => ({
        name: p.name,
        qty: p.quantity,
        unit: p.unit,
        minStock: p.minStock,
      })),
      expiredItems: metrics.expiredProducts.map((p) => ({
        name: p.name,
        expiryDate: p.expiryDate,
        qty: p.quantity,
      })),
      topSellingProducts: getTopSellingProducts(state.bills).slice(0, 5),
      pendingUdhaarCustomers: metrics.udhaarBills.map((b) => ({
        customer: b.customerName,
        dueAmount: b.dueAmount,
        billNumber: b.billNumber,
      })),
      recentExpenses: state.expenses.slice(0, 6).map((e) => ({
        title: e.title,
        category: e.category,
        amount: e.amount,
      })),
    };
  }, [state, metrics]);

  const speakText = (text: string) => {
    if (!voiceEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = state.language === "english" ? "en-IN" : "hi-IN";
    window.speechSynthesis.speak(utter);
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    appendChatMessage("user", trimmed);
    setInput("");
    setLoading(true);

    setTimeout(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 50);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: state.chatHistory.slice(-8).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          storeContext,
          language: state.language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error || "AI jawab nahi de paya. Dobara koshish karein."
        );
        return;
      }
      appendChatMessage("assistant", data.reply);
      speakText(data.reply);
    } catch {
      setErrorMsg("Network error: AI Sahayak se sampark nahi ho paya.");
    } finally {
      setLoading(false);
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 80);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#322D29]">
            {t.ai.title}
          </h1>
          <p className="text-sm text-[#6C6259] mt-1">{t.ai.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          {state.chatHistory.length > 0 && (
            <button
              type="button"
              onClick={clearChatHistory}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[#E2D9CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#6C6259] hover:text-[#B84534]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Saaf Karein</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              voiceEnabled
                ? "border-[#72383D] bg-[#72383D] text-white"
                : "border-[#E2D9CE] bg-white text-[#322D29]"
            }`}
          >
            {voiceEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
            <span>{voiceEnabled ? t.ai.voiceOn : t.ai.voiceOff}</span>
          </button>
        </div>
      </div>

      {/* Main Chat Container */}
      <div className="flex flex-col rounded-3xl border border-[#E2D9CE] bg-white shadow-2xs overflow-hidden min-h-[540px] max-h-[72vh]">
        {/* Top Shop Subheader */}
        <div className="flex items-center justify-between border-b border-[#EFE9E1] px-5 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#322D29] text-white">
              <Bot className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#322D29] truncate">
                {state.settings.shopName}
              </p>
              <p className="text-[11px] text-[#6C6259] truncate">
                {t.ai.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Bolkar Puchhein"
            onClick={() => setShowVoiceModal(true)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#72383D] text-white hover:bg-[#844147]"
          >
            <Mic className="h-4 w-4" />
          </button>
        </div>

        {/* Messages / Empty Welcome */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-5 space-y-4"
        >
          {state.chatHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center max-w-md mx-auto">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DDD5C9] text-3xl">
                🤖
              </div>
              <h2 className="mt-4 text-base font-bold text-[#322D29]">
                {t.ai.welcomeTitle}
              </h2>
              <div className="mt-4 w-full space-y-2">
                {t.ai.prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="flex w-full items-center gap-2.5 rounded-2xl bg-[#EFE9E1] px-4 py-3 text-left text-xs font-semibold text-[#322D29] hover:bg-[#E5DDD2] transition-colors"
                  >
                    <span>💬</span>
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            state.chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-[#72383D] text-white"
                      : "bg-[#EFE9E1] text-[#322D29]"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-[#EFE9E1] px-4 py-3 text-xs font-semibold text-[#6C6259]">
                <Loader2 className="h-4 w-4 animate-spin text-[#72383D]" />
                <span>Soch raha hoon...</span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-2xl border border-[#E4BFB7] bg-[#F6E6E2] px-4 py-3 text-xs font-medium text-[#B84534]">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Input Footer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-[#EFE9E1] p-3.5 flex items-center gap-2.5 bg-[#FAF7F2]"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.ai.inputPlaceholder}
            aria-label={t.ai.inputPlaceholder}
            className="flex-1 rounded-2xl border border-[#D8CFC3] bg-white px-4 py-3 text-sm text-[#322D29] placeholder:text-[#8E8378] focus:border-[#72383D] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!input.trim() || loading}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#72383D] text-white hover:bg-[#844147] disabled:bg-[#C6AFB1] disabled:cursor-not-allowed transition-colors"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
