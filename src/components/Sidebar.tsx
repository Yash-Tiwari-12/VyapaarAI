import React, { useState, useRef, useEffect } from "react";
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

export const Sidebar: React.FC = () => {
  const { state, t, activeTab, setActiveTab, setShowVoiceModal, setLanguage } =
    useStore();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const navItems: Array<{
    id: NavTab;
    label: string;
    sub: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "home",
      label: t.nav.home,
      sub: t.nav.homeSub,
      icon: <Home className="w-5 h-5 shrink-0" />,
    },
    {
      id: "stock",
      label: t.nav.stock,
      sub: t.nav.stockSub,
      icon: <Boxes className="w-5 h-5 shrink-0" />,
    },
    {
      id: "billing",
      label: t.nav.billing,
      sub: t.nav.billingSub,
      icon: <ReceiptText className="w-5 h-5 shrink-0" />,
    },
    {
      id: "hisaab",
      label: t.nav.hisaab,
      sub: t.nav.hisaabSub,
      icon: <Calculator className="w-5 h-5 shrink-0" />,
    },
    {
      id: "ai",
      label: t.nav.ai,
      sub: t.nav.aiSub,
      icon: <Bot className="w-5 h-5 shrink-0" />,
    },
    {
      id: "aurbhi",
      label: t.nav.aurbhi,
      sub: t.nav.aurbhiSub,
      icon: <MoreHorizontal className="w-5 h-5 shrink-0" />,
    },
  ];

  const activeLangLabel =
    LANG_OPTIONS.find((l) => l.value === state.language)?.label ||
    "Hinglish (Roman)";

  const ownerInitial = (state.settings.ownerName || "R").charAt(0).toUpperCase();

  return (
    <aside className="hidden md:flex fixed inset-y-0 left-0 z-30 w-64 flex-col bg-[#322D29] text-[#EFE9E1] border-r border-white/10">
      {/* Brand */}
      <div className="flex items-center gap-3 px-4 pt-5 pb-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#72383D] text-white shadow-sm">
          <Store className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-base font-bold leading-tight text-white truncate">
            {t.brandName}
          </p>
          <p className="text-xs text-[#BFB5A9] truncate">{t.tagline}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Primary Navigation"
        className="flex-1 overflow-y-auto px-3 py-2 space-y-1.5"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-all duration-150 ${
                isActive
                  ? "bg-[#72383D] text-white shadow-sm"
                  : "text-[#EFE9E1]/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.icon}
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold leading-tight truncate">
                  {item.label}
                </span>
                <span
                  className={`block text-[11px] leading-tight mt-0.5 truncate ${
                    isActive ? "text-white/80" : "text-[#BFB5A9]"
                  }`}
                >
                  {item.sub}
                </span>
              </span>
            </button>
          );
        })}

        {/* Highlighted Voice Action Card inside Sidebar */}
        <div className="pt-3">
          <button
            type="button"
            onClick={() => setShowVoiceModal(true)}
            className="flex w-full items-center gap-3 rounded-2xl bg-[#E2DBD1] p-3 text-left text-[#322D29] shadow-sm transition-transform duration-150 hover:bg-[#EAE4DC] active:scale-[0.98]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#72383D] text-white">
              <Mic className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-xs font-bold leading-snug text-[#322D29]">
                {t.nav.voice}
              </span>
              <span className="block text-[11px] leading-tight text-[#6C6259] mt-0.5 line-clamp-2">
                {t.nav.voiceSub}
              </span>
            </div>
          </button>
        </div>
      </nav>

      {/* Footer Profile & Language Switcher */}
      <div
        ref={langRef}
        className="relative border-t border-white/10 px-4 py-3.5 space-y-3"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#A5988B] text-sm font-bold text-[#322D29]">
            {ownerInitial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">
              {state.settings.ownerName}
            </p>
            <p className="text-xs text-[#BFB5A9] truncate">
              {state.settings.shopName}
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Bhasha Chunno"
          onClick={() => setLangMenuOpen((v) => !v)}
          className="flex w-full items-center gap-2 rounded-xl bg-[#453F3A] px-3 py-2 text-xs font-medium text-[#EFE9E1] hover:bg-[#524B45] transition-colors"
        >
          <Languages className="h-4 w-4 shrink-0 text-[#D8CFC3]" />
          <span className="truncate">{activeLangLabel}</span>
        </button>

        {langMenuOpen && (
          <div className="absolute bottom-14 left-4 right-4 z-50 rounded-2xl border border-white/15 bg-[#2A2521] p-1.5 shadow-xl">
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setLanguage(opt.value);
                  setLangMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                  state.language === opt.value
                    ? "bg-[#72383D] text-white"
                    : "text-[#EFE9E1]/85 hover:bg-white/10"
                }`}
              >
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
