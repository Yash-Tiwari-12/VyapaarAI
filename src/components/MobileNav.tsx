import React, { useState } from "react";
import {
  Bot,
  Boxes,
  Calculator,
  Home,
  Languages,
  Mic,
  MoreHorizontal,
  ReceiptText,
  Store,
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { Language, NavTab } from "../types";

const LANG_OPTIONS: Array<{ value: Language; label: string }> = [
  { value: "hinglish", label: "Hinglish (Roman)" },
  { value: "hindi", label: "हिन्दी (देवनागरी)" },
  { value: "english", label: "English" },
];

export const MobileNav: React.FC = () => {
  const { state, t, activeTab, setActiveTab, setShowVoiceModal, setLanguage } =
    useStore();
  const [langOpen, setLangOpen] = useState(false);

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: "home", label: t.nav.home, icon: <Home className="h-5 w-5" /> },
    { id: "stock", label: t.nav.stock, icon: <Boxes className="h-5 w-5" /> },
    {
      id: "billing",
      label: t.nav.billing,
      icon: <ReceiptText className="h-5 w-5" />,
    },
    {
      id: "hisaab",
      label: t.nav.hisaab,
      icon: <Calculator className="h-5 w-5" />,
    },
    { id: "ai", label: t.nav.ai, icon: <Bot className="h-5 w-5" /> },
    {
      id: "aurbhi",
      label: t.nav.aurbhi,
      icon: <MoreHorizontal className="h-5 w-5" />,
    },
  ];

  const activeLangLabel =
    LANG_OPTIONS.find((l) => l.value === state.language)?.label ||
    "Hinglish (Roman)";

  return (
    <>
      {/* Mobile Top Header */}
      <header className="mobile-header md:hidden sticky top-0 z-30 flex items-center justify-between gap-2 bg-[#EFE9E1]/95 backdrop-blur border-b border-[#E2D9CE] px-3 py-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#72383D] text-white">
            <Store className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#322D29] leading-tight truncate">
              {t.brandName}
            </p>
            <p className="text-[11px] text-[#6C6259] leading-tight truncate">
              {state.settings.shopName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 relative">
          <button
            type="button"
            aria-label={t.nav.voice}
            onClick={() => setShowVoiceModal(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#72383D] text-white shadow-sm active:scale-95"
          >
            <Mic className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label="Language"
            onClick={() => setLangOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-full border border-[#D8CFC3] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#322D29] shadow-xs"
          >
            <Languages className="h-3.5 w-3.5 text-[#72383D] shrink-0" />
            <span className="max-w-[92px] truncate">{activeLangLabel}</span>
          </button>

          {langOpen && (
            <div className="absolute right-0 top-11 z-50 w-44 rounded-2xl border border-[#E2D9CE] bg-white p-1.5 shadow-xl">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setLanguage(opt.value);
                    setLangOpen(false);
                  }}
                  className={`flex w-full rounded-xl px-3 py-2 text-left text-xs font-medium ${
                    state.language === opt.value
                      ? "bg-[#72383D] text-white"
                      : "text-[#322D29] hover:bg-[#EFE9E1]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="mobile-bottom-nav md:hidden fixed bottom-0 inset-x-0 z-30 grid grid-cols-6 border-t border-[#E2D9CE] bg-white/95 backdrop-blur px-1 py-1.5"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-center transition-colors ${
                isActive ? "text-[#72383D]" : "text-[#6C6259]"
              }`}
            >
              <span
                className={`flex h-7 w-10 items-center justify-center rounded-full ${
                  isActive ? "bg-[#72383D]/12" : ""
                }`}
              >
                {item.icon}
              </span>
              <span className="text-[10px] font-semibold leading-tight truncate max-w-[58px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
