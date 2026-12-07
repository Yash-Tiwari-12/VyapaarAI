import React, { useMemo, useState } from "react";
import {
  ChevronDown,
  Copy,
  HandCoins,
  Plus,
  Scale,
  Settings,
  Trash2,
  Truck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { AurBhiTab, ExpenseCategory, Language } from "../types";
import { formatINR } from "../utils/storeLogic";

const FAQ_LIST = [
  {
    q: "Grahak bola 'baad mein de dunga' — udhaar kaise likhun?",
    a: "Billing page par jayein, grahak ka naam aur phone daalein, aur 'Kitna Paisa Mila?' mein 'Udhaar (Baaki)' ya 'Aadha / Jitna' chunno. Udhaar apne aap is list mein jud jayega.",
  },
  {
    q: "Bill galat ban gaya — kya karun?",
    a: "Stock page par 'Maal Jodo' se wapas quantity theek kar sakte hain aur naya sahi bill bana sakte hain.",
  },
  {
    q: "Customer pooche: kya aap UPI lete ho?",
    a: "Billing screen par 'UPI / PhonePe' select karein. Har payment record mein Cash aur UPI alag dikhta hai.",
  },
  {
    q: "Maal ka rate badal gaya — kya karun?",
    a: "Stock page mein product card par 'Details Dekhein' dabakar 'Edit Karein' chunno aur naya Kharid ya Bikri price save kar dein.",
  },
];

const KNOWLEDGE_CARDS = [
  {
    emoji: "🧾",
    title: "GST — kab zaroori hai?",
    body: "Agar saal ki bikri 40 lakh se zyada hai toh GST number lena zaroori hai. Har mahine 11 tareekh tak bill bhejna hota hai (GSTR-1). Chhoti dukaan ke liye abhi registration ki zaroorat nahi.",
  },
  {
    emoji: "🍽️",
    title: "FSSAI — khaane-peene ke liye",
    body: "Khaane ki cheezein bechte ho toh FSSAI basic registration lo. Yeh sasta hai (₹100/saal) aur online ban jata hai. Bina license ke fine lag sakta hai.",
  },
  {
    emoji: "🏪",
    title: "Dukaan ka License",
    body: "Har dukaan ke liye Shop & Establishment license zaroori hai. Nagar nigam ya labour office se banta hai. Har 1-5 saal mein renew karwao.",
  },
  {
    emoji: "💼",
    title: "Udyam (MSME) Registration",
    body: "Chhote dhandhe ke liye free hai. Isse bank loan aasaan milta hai aur sarkari yojnaon ka fayda milta hai. Udyam portal pe online banta hai.",
  },
  {
    emoji: "📱",
    title: "UPI / Digital Payment",
    body: "QR code dukaan pe lagao — paisa seedha bank mein. Cash se zyada surakshit hai. PhonePe, GPay, Paytm sab free hain.",
  },
  {
    emoji: "📒",
    title: "Roz ka Hisaab likho",
    body: "Har din ki bikri aur kharcha VyapaarAI mein likho. Saal ke ant mein income tax bharana aasaan ho jata hai.",
  },
];

export const AurBhiView: React.FC = () => {
  const {
    state,
    t,
    metrics,
    aurBhiTab,
    setAurBhiTab,
    settleUdhaarBill,
    addExpense,
    deleteExpense,
    addCustomer,
    addSupplier,
    addSupplierPurchase,
    paySupplierDue,
    addDocument,
    setLanguage,
    updateSettings,
    resetStoreData,
    notify,
  } = useStore();

  // Forms / modals state
  const [showExpModal, setShowExpModal] = useState(false);
  const [expTitle, setExpTitle] = useState("");
  const [expCat, setExpCat] = useState<ExpenseCategory>("Gaadi Kiraya");
  const [expAmt, setExpAmt] = useState("");

  const [showCustModal, setShowCustModal] = useState(false);
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");

  const [showSupModal, setShowSupModal] = useState(false);
  const [supName, setSupName] = useState("");
  const [supPhone, setSupPhone] = useState("");
  const [supDue, setSupDue] = useState("0");

  const [showSupPurchaseModal, setShowSupPurchaseModal] = useState(false);
  const [purchaseSupId, setPurchaseSupId] = useState("");
  const [purchaseAmt, setPurchaseAmt] = useState("");

  const [showDocModal, setShowDocModal] = useState(false);
  const [docTitle, setDocTitle] = useState("");
  const [docText, setDocText] = useState("");
  const [docLoading, setDocLoading] = useState(false);

  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [shopNameInput, setShopNameInput] = useState(state.settings.shopName);
  const [ownerNameInput, setOwnerNameInput] = useState(state.settings.ownerName);
  const [taxInput, setTaxInput] = useState(
    String(state.settings.defaultTaxPercent)
  );

  const tabs: Array<{ id: AurBhiTab; label: string; icon: React.ReactNode }> = [
    {
      id: "udhaar",
      label: t.aurbhi.tabs.udhaar,
      icon: <HandCoins className="h-4 w-4" />,
    },
    {
      id: "kharcha",
      label: t.aurbhi.tabs.kharcha,
      icon: <Wallet className="h-4 w-4" />,
    },
    {
      id: "grahak",
      label: t.aurbhi.tabs.grahak,
      icon: <Users className="h-4 w-4" />,
    },
    {
      id: "supplier",
      label: t.aurbhi.tabs.supplier,
      icon: <Truck className="h-4 w-4" />,
    },
    {
      id: "kanooni",
      label: t.aurbhi.tabs.kanooni,
      icon: <Scale className="h-4 w-4" />,
    },
    {
      id: "setting",
      label: t.aurbhi.tabs.setting,
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  const sortedCustomers = useMemo(
    () =>
      [...state.customers].sort((a, b) => a.name.localeCompare(b.name)),
    [state.customers]
  );

  const copyMessage = async (msg: string) => {
    try {
      await navigator.clipboard.writeText(msg);
      notify("Message copy ho gaya — WhatsApp/SMS mein paste karein!");
    } catch {
      notify("Copy karne mein dikkat aayi.", "error");
    }
  };

  const handleAddDocumentWithAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docText.trim()) {
      notify("Document ka naam aur text daalein.", "error");
      return;
    }
    setDocLoading(true);
    let summary = docText.trim();
    try {
      const res = await fetch("/api/ai/explain-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: docTitle.trim(),
          text: docText.trim(),
          language: state.language,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.explanation) summary = data.explanation;
      }
    } catch {
      // Keep user text as summary if offline
    } finally {
      setDocLoading(false);
    }

    addDocument({
      title: docTitle.trim(),
      shortLabel: docTitle.trim().slice(0, 18),
      emoji: "📜",
      summary,
    });
    notify("Document jod diya gaya!");
    setDocTitle("");
    setDocText("");
    setShowDocModal(false);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#322D29]">
          {t.aurbhi.title}
        </h1>
        <p className="text-sm text-[#6C6259] mt-1">{t.aurbhi.subtitle}</p>
      </div>

      {/* 6 Sub-tabs */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {tabs.map((tab) => {
          const active = aurBhiTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAurBhiTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-3 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[#72383D] text-white shadow-sm"
                  : "border border-[#E2D9CE] bg-white text-[#322D29] hover:bg-[#FAF7F2]"
              }`}
            >
              {tab.icon}
              <span className="truncate max-w-full">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: UDHAAR */}
      {aurBhiTab === "udhaar" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-[#72383D] p-5 text-white">
              <p className="text-xs text-white/80">Lena Hai</p>
              <p className="mt-1 text-3xl font-bold tabular-nums">
                {formatINR(metrics.totalLenaHai)}
              </p>
              <p className="mt-1 text-xs text-white/80 tabular-nums">
                {metrics.udhaarBills.length} bills ·{" "}
                {new Set(metrics.udhaarBills.map((b) => b.customerName)).size}{" "}
                Grahak
              </p>
            </div>

            <div className="rounded-3xl border border-[#E2D9CE] bg-white p-5">
              <p className="text-xs text-[#6C6259]">Aaj Paisa Mila</p>
              <p className="mt-1 text-3xl font-bold text-[#15803D] tabular-nums">
                {formatINR(metrics.todayVasooli)}
              </p>
            </div>
          </div>

          {metrics.udhaarBills.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#D8CFC3] bg-white p-10 text-center">
              <p className="text-sm font-bold text-[#322D29]">
                Sab udhaar chuka diya gaya hai ✓
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {metrics.udhaarBills.map((bill) => (
                <div
                  key={bill.id}
                  className="rounded-3xl border border-[#E2D9CE] bg-white p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#D8CFC3] text-sm font-bold text-[#322D29]">
                        {bill.customerName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#322D29]">
                          {bill.customerName}
                        </p>
                        {bill.customerPhone && (
                          <p className="text-xs text-[#6C6259]">
                            📞 {bill.customerPhone}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-base font-bold text-[#B84534] tabular-nums">
                      {formatINR(bill.dueAmount)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F4EFE8] px-4 py-2.5">
                    <div className="text-xs">
                      <p className="text-[#6C6259]">
                        {new Date(bill.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        · Bill {formatINR(bill.total)}
                      </p>
                      <p className="font-bold text-[#B84534] mt-0.5 tabular-nums">
                        Udhaar / Baaki: {formatINR(bill.dueAmount)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        settleUdhaarBill(bill.id);
                        notify(
                          `${bill.customerName} ka ${formatINR(
                            bill.dueAmount
                          )} udhaar vasool ho gaya!`
                        );
                      }}
                      className="rounded-xl bg-[#2E7D32] px-4 py-2 text-xs font-bold text-white hover:bg-[#256628] transition-colors"
                    >
                      ✅ Paisa Mil Gaya
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: KHARCHA */}
      {aurBhiTab === "kharcha" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-3xl border border-[#E2D9CE] bg-white p-5">
              <p className="text-xs text-[#6C6259]">Aaj Ka Kharcha</p>
              <p className="mt-1 text-2xl font-bold text-[#322D29] tabular-nums">
                {formatINR(metrics.todayExpense)}
              </p>
            </div>
            <div className="rounded-3xl border border-[#E2D9CE] bg-white p-5">
              <p className="text-xs text-[#6C6259]">Is Mahine Ka Kharcha</p>
              <p className="mt-1 text-2xl font-bold text-[#322D29] tabular-nums">
                {formatINR(metrics.monthExpense)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowExpModal(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#72383D] py-3 text-sm font-bold text-white hover:bg-[#844147]"
          >
            <Plus className="h-4 w-4" />
            <span>Kharcha Jodein</span>
          </button>

          <div className="space-y-2.5">
            {state.expenses.map((exp) => (
              <div
                key={exp.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2D9CE] bg-white px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F4EFE8] text-xl">
                    {exp.emoji}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#322D29] truncate">
                      {exp.title}
                    </p>
                    <p className="text-xs text-[#6C6259]">
                      {exp.category} ·{" "}
                      {new Date(exp.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-bold text-[#B84534] tabular-nums">
                    −{formatINR(exp.amount)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Delete ${exp.title}`}
                    onClick={() => {
                      deleteExpense(exp.id);
                      notify("Kharcha hata diya gaya.", "info");
                    }}
                    className="p-1.5 text-[#8E8378] hover:text-[#B84534]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: GRAHAK */}
      {aurBhiTab === "grahak" && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setShowCustModal(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#72383D] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#844147]"
          >
            <Plus className="h-4 w-4" />
            <span>Naya Grahak</span>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sortedCustomers.map((c) => {
              const due = state.bills
                .filter(
                  (b) => b.customerName.toLowerCase() === c.name.toLowerCase()
                )
                .reduce((s, b) => s + b.dueAmount, 0);
              return (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-2xl border border-[#E2D9CE] bg-white px-4 py-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D8CFC3] text-sm font-bold text-[#322D29]">
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#322D29] truncate">
                        {c.name}
                      </p>
                      <p className="text-xs text-[#6C6259]">
                        {c.phone || "Phone nahi likha"}
                      </p>
                    </div>
                  </div>
                  {due > 0 && (
                    <span className="text-xs font-bold text-[#B84534] tabular-nums">
                      Baaki {formatINR(due)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: SUPPLIER */}
      {aurBhiTab === "supplier" && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#322D29] p-5 text-white">
            <p className="text-xs text-[#BFB5A9]">Dena Hai — Supplier</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">
              {formatINR(metrics.totalDenaHai)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                setPurchaseSupId(state.suppliers[0]?.id || "");
                setShowSupPurchaseModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#72383D] px-4 py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>Naya Purchase</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSupModal(true)}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[#E2D9CE] bg-white px-4 py-2.5 text-xs font-bold text-[#322D29]"
            >
              <Plus className="h-4 w-4" />
              <span>Naya Supplier</span>
            </button>
          </div>

          <div className="space-y-3">
            {state.suppliers.map((sup) => (
              <div
                key={sup.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2D9CE] bg-white p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D8CFC3] text-sm font-bold text-[#322D29]">
                    {sup.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#322D29]">{sup.name}</p>
                    <p className="text-xs text-[#6C6259]">
                      {sup.billsCount} bill {sup.phone ? `· ${sup.phone}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[#B84534] tabular-nums">
                    {formatINR(sup.dueAmount)}
                  </span>
                  {sup.dueAmount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        paySupplierDue(sup.id, sup.dueAmount);
                        notify(`${sup.name} ko payment chuka diya gaya!`);
                      }}
                      className="rounded-xl bg-[#2E7D32] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Chuka Diya
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: KANOONI SAHAYATA */}
      {aurBhiTab === "kanooni" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#E6CFA5] bg-[#F5ECDB] px-4 py-3 text-xs text-[#6C5226]">
            Yeh sirf aam jaankari hai, kanooni salah nahi. Zaroori mamle mein
            vakeel se zaroor milo.
          </div>

          <section className="rounded-3xl border border-[#E2D9CE] bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#322D29]">
                📜 Aapke Documents
              </h2>
              <button
                type="button"
                onClick={() => setShowDocModal(true)}
                className="inline-flex items-center gap-1 rounded-xl bg-[#72383D] px-3.5 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Document Jodein</span>
              </button>
            </div>

            <div className="space-y-3">
              {state.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-2xl border border-[#EFE9E1] bg-[#FAF7F2] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-sm text-[#322D29]">
                      <span>{doc.emoji}</span>
                      <span>{doc.title}</span>
                    </div>
                    <div className="text-xs font-semibold text-[#6C6259]">
                      {doc.expiryDate && <span>{doc.expiryDate}</span>}
                      {doc.feeText && <span className="ml-2">{doc.feeText}</span>}
                    </div>
                  </div>
                  <p className="text-xs text-[#5E554D] leading-relaxed">
                    {doc.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-[#E2D9CE] bg-white p-5 space-y-3">
            <h2 className="text-base font-bold text-[#322D29]">
              📚 Dhandhe Ki Zaroori Jaankari
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {KNOWLEDGE_CARDS.map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-[#EFE9E1] bg-[#FAF7F2] p-4"
                >
                  <p className="text-sm font-bold text-[#322D29]">
                    {card.emoji} {card.title}
                  </p>
                  <p className="mt-1.5 text-xs text-[#6C6259] leading-relaxed">
                    {card.body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-[#E2D9CE] bg-white p-5 space-y-3">
            <h2 className="text-base font-bold text-[#322D29]">
              💬 Reminder ke Message (Ready-Made)
            </h2>
            {[
              {
                label: "Paisa mangne ka message (udhaar)",
                msg: `Namaste 🙏 Aapka udhaar ₹[amount] [date] se baaki hai. Kripya jald payment kar dein. Dhanyavaad — ${state.settings.shopName}`,
              },
              {
                label: "Bill bhejne ka message",
                msg: `Namaste 🙏 Aapka bill #[number] — ₹[amount]. Payment UPI/cash ho sakta hai. Dhanyavaad — ${state.settings.shopName}`,
              },
              {
                label: "Order ready hone ka message",
                msg: `Namaste 🙏 Aapka order taiyar hai! Dukaan se le ja sakte ho ya home delivery bhi hai. — ${state.settings.shopName}`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[#EFE9E1] bg-[#FAF7F2] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#322D29]">
                    {item.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyMessage(item.msg)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#72383D] px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    <Copy className="h-3 w-3" />
                    <span>Copy Karein</span>
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-[#6C6259]">{item.msg}</p>
              </div>
            ))}
          </section>

          <section className="rounded-3xl border border-[#E2D9CE] bg-white p-5 space-y-2">
            <h2 className="text-base font-bold text-[#322D29] mb-2">
              ❓ Aam Saval - Grahak
            </h2>
            {FAQ_LIST.map((faq, idx) => (
              <div
                key={faq.q}
                className="rounded-2xl border border-[#EFE9E1] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenFaqIdx(openFaqIdx === idx ? null : idx)
                  }
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold text-[#322D29] hover:bg-[#FAF7F2]"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      openFaqIdx === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaqIdx === idx && (
                  <div className="bg-[#FAF7F2] px-4 py-3 text-xs text-[#6C6259]">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </section>
        </div>
      )}

      {/* TAB 6: SETTING */}
      {aurBhiTab === "setting" && (
        <div className="space-y-5">
          {/* Language Picker */}
          <section className="rounded-3xl border border-[#E2D9CE] bg-white p-5 space-y-3">
            <div>
              <h2 className="text-base font-bold text-[#322D29]">
                🌐 Bhasha Chunno
              </h2>
              <p className="text-xs text-[#6C6259]">
                Kabhi bhi badal sakte ho — sab jagah turant badal jayega
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  {
                    id: "hinglish",
                    title: "Hinglish (Roman)",
                    example: "Maal Jodo, Bill Banao",
                  },
                  {
                    id: "hindi",
                    title: "Hindi (देवनागरी)",
                    example: "माल जोड़ो, बिल बनाओ",
                  },
                  {
                    id: "english",
                    title: "English",
                    example: "Add Stock, Create Bill",
                  },
                ] as const
              ).map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => {
                    setLanguage(lang.id as Language);
                    notify(`Bhasha ${lang.title} par set ho gayi!`);
                  }}
                  className={`rounded-2xl border p-4 text-left transition-colors ${
                    state.language === lang.id
                      ? "border-[#72383D] bg-[#72383D] text-white"
                      : "border-[#E2D9CE] bg-[#FAF7F2] text-[#322D29] hover:bg-[#EFE9E1]"
                  }`}
                >
                  <p className="text-sm font-bold">{lang.title}</p>
                  <p
                    className={`text-xs mt-1 ${
                      state.language === lang.id
                        ? "text-white/80"
                        : "text-[#6C6259]"
                    }`}
                  >
                    {lang.example}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* Shop Details */}
          <section className="rounded-3xl border border-[#E2D9CE] bg-white p-5 space-y-4">
            <h2 className="text-base font-bold text-[#322D29]">
              🏪 Dukaan ka Naam
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!shopNameInput.trim() || !ownerNameInput.trim()) {
                  notify("Dukaan aur maalik ka naam zaroori hai.", "error");
                  return;
                }
                updateSettings({
                  shopName: shopNameInput.trim(),
                  ownerName: ownerNameInput.trim(),
                  defaultTaxPercent: Math.max(0, Number(taxInput) || 0),
                });
                notify("Dukaan ki setting save ho gayi!");
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-[#322D29] mb-1">
                  Dukaan ka Naam
                </label>
                <input
                  type="text"
                  value={shopNameInput}
                  onChange={(e) => setShopNameInput(e.target.value)}
                  className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#322D29] mb-1">
                  Maalik ka Naam
                </label>
                <input
                  type="text"
                  value={ownerNameInput}
                  onChange={(e) => setOwnerNameInput(e.target.value)}
                  className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#322D29] mb-1">
                  Tax (%)
                </label>
                <input
                  type="number"
                  min="0"
                  value={taxInput}
                  onChange={(e) => setTaxInput(e.target.value)}
                  className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm tabular-nums"
                />
                <p className="mt-1 text-[11px] text-[#6C6259]">
                  Bill mein tax lagana ho toh % likho (0 = nahi)
                </p>
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#72383D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#844147]"
              >
                Save Karein
              </button>
            </form>
          </section>

          {/* Data Reset */}
          <section className="rounded-3xl border border-[#E4BFB7] bg-[#F6E6E2] p-5 space-y-3">
            <h2 className="text-base font-bold text-[#B84534]">
              ⚠️ Data Reset
            </h2>
            <p className="text-xs text-[#6C524E]">
              Sab mit jayega: maal, bill, grahak, supplier, kharcha, udhaar.
              Wapas NAHI aayega. Shop ka naam aur bhasha safe rahegi.
            </p>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="rounded-xl bg-[#B84534] px-4 py-2 text-xs font-bold text-white"
              >
                Sara Data Mitao
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    resetStoreData();
                    setConfirmReset(false);
                    notify("Sara data reset ho gaya.", "info");
                  }}
                  className="rounded-xl bg-[#B84534] px-4 py-2 text-xs font-bold text-white"
                >
                  Haan, Sab Mitao
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-xl border border-[#D8CFC3] bg-white px-4 py-2 text-xs font-semibold text-[#322D29]"
                >
                  Nahi, Rokko
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Modals for Kharcha / Grahak / Supplier / Document */}
      {showExpModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CE]">
              <h3 className="text-base font-bold">Kharcha Jodein</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowExpModal(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const amt = Number(expAmt);
                if (!expTitle.trim() || amt <= 0) {
                  notify("Sahi naam aur raqm daalein.", "error");
                  return;
                }
                addExpense({
                  title: expTitle.trim(),
                  category: expCat,
                  emoji: "🧾",
                  amount: amt,
                });
                notify("Kharcha save ho gaya!");
                setExpTitle("");
                setExpAmt("");
                setShowExpModal(false);
              }}
              className="mt-4 space-y-3"
            >
              <input
                type="text"
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                placeholder="Kharcha ka vivaran"
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm"
              />
              <select
                value={expCat}
                onChange={(e) => setExpCat(e.target.value as ExpenseCategory)}
                className="w-full rounded-xl border border-[#D8CFC3] bg-white px-3.5 py-2.5 text-sm"
              >
                <option value="Gaadi Kiraya">Gaadi Kiraya</option>
                <option value="Bijli">Bijli</option>
                <option value="Dukaan Rent">Dukaan Rent</option>
                <option value="Tan khwah">Tan khwah</option>
                <option value="Maal Kharid">Maal Kharid</option>
                <option value="Aur Kharcha">Aur Kharcha</option>
              </select>
              <input
                type="number"
                min="1"
                value={expAmt}
                onChange={(e) => setExpAmt(e.target.value)}
                placeholder="Raqm ₹"
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm tabular-nums"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#72383D] py-2.5 text-sm font-bold text-white"
              >
                Save Karein
              </button>
            </form>
          </div>
        </div>
      )}

      {showCustModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CE]">
              <h3 className="text-base font-bold">Naya Grahak Jodein</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowCustModal(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!custName.trim()) {
                  notify("Grahak ka naam likhein.", "error");
                  return;
                }
                addCustomer({
                  name: custName.trim(),
                  phone: custPhone.trim() || undefined,
                });
                notify(`${custName} grahak list mein jud gaye!`);
                setCustName("");
                setCustPhone("");
                setShowCustModal(false);
              }}
              className="mt-4 space-y-3"
            >
              <input
                type="text"
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                placeholder="Grahak ka Naam"
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm"
              />
              <input
                type="tel"
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                placeholder="Phone Number (Optional)"
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#72383D] py-2.5 text-sm font-bold text-white"
              >
                Save Karein
              </button>
            </form>
          </div>
        </div>
      )}

      {showSupModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CE]">
              <h3 className="text-base font-bold">Naya Supplier Jodein</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowSupModal(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!supName.trim()) {
                  notify("Supplier ka naam likhein.", "error");
                  return;
                }
                addSupplier({
                  name: supName.trim(),
                  phone: supPhone.trim() || undefined,
                  dueAmount: Math.max(0, Number(supDue) || 0),
                  billsCount: Number(supDue) > 0 ? 1 : 0,
                });
                notify(`${supName} supplier list mein jud gaye!`);
                setSupName("");
                setSupPhone("");
                setSupDue("0");
                setShowSupModal(false);
              }}
              className="mt-4 space-y-3"
            >
              <input
                type="text"
                value={supName}
                onChange={(e) => setSupName(e.target.value)}
                placeholder="Supplier / Agency ka Naam"
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm"
              />
              <input
                type="tel"
                value={supPhone}
                onChange={(e) => setSupPhone(e.target.value)}
                placeholder="Phone Number"
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm"
              />
              <input
                type="number"
                min="0"
                value={supDue}
                onChange={(e) => setSupDue(e.target.value)}
                placeholder="Baaki Dena Hai ₹"
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm tabular-nums"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#72383D] py-2.5 text-sm font-bold text-white"
              >
                Save Karein
              </button>
            </form>
          </div>
        </div>
      )}

      {showSupPurchaseModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CE]">
              <h3 className="text-base font-bold">Naya Supplier Purchase</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowSupPurchaseModal(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const amt = Number(purchaseAmt);
                if (!purchaseSupId || amt <= 0) {
                  notify("Supplier aur sahi raqm chunno.", "error");
                  return;
                }
                addSupplierPurchase(purchaseSupId, amt);
                notify("Supplier purchase record ho gaya!");
                setPurchaseAmt("");
                setShowSupPurchaseModal(false);
              }}
              className="mt-4 space-y-3"
            >
              <select
                value={purchaseSupId}
                onChange={(e) => setPurchaseSupId(e.target.value)}
                className="w-full rounded-xl border border-[#D8CFC3] bg-white px-3.5 py-2.5 text-sm"
              >
                {state.suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                value={purchaseAmt}
                onChange={(e) => setPurchaseAmt(e.target.value)}
                placeholder="Udhaar Bill Raqm ₹"
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm tabular-nums"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#72383D] py-2.5 text-sm font-bold text-white"
              >
                Save Karein
              </button>
            </form>
          </div>
        </div>
      )}

      {showDocModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CE]">
              <h3 className="text-base font-bold">Document Jodein</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowDocModal(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddDocumentWithAI} className="mt-4 space-y-3">
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="Document ka Naam (Jaise: Trade License)"
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={4}
                value={docText}
                onChange={(e) => setDocText(e.target.value)}
                placeholder="Document ki jaankari ya notice text likhein..."
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={docLoading}
                className="w-full rounded-xl bg-[#72383D] py-2.5 text-sm font-bold text-white disabled:opacity-60"
              >
                {docLoading ? "Samjha rahe hain..." : "Save & Aasaan Bhasha Mein Samjhein"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
