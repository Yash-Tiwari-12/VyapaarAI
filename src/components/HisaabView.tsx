import React, { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  IndianRupee,
  Plus,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useStore } from "../context/StoreContext";
import { ExpenseCategory, LedgerTypeFilter, TimePeriod } from "../types";
import {
  filterLedgerRecords,
  formatINR,
  getExpenseBreakdown,
  getLast7DaysChart,
  getTopSellingProducts,
} from "../utils/storeLogic";

const EXPENSE_CATEGORIES: Array<{
  value: ExpenseCategory;
  emoji: string;
}> = [
  { value: "Gaadi Kiraya", emoji: "🛺" },
  { value: "Bijli", emoji: "💡" },
  { value: "Dukaan Rent", emoji: "🏪" },
  { value: "Tan khwah", emoji: "👷" },
  { value: "Maal Kharid", emoji: "📦" },
  { value: "Aur Kharcha", emoji: "🧾" },
];

const PIE_COLORS = [
  "#72383D",
  "#322D29",
  "#B45309",
  "#15803D",
  "#8E7B6B",
  "#B84534",
];

export const HisaabView: React.FC = () => {
  const {
    state,
    t,
    metrics,
    setActiveTab,
    setAurBhiTab,
    addExpense,
    addExtraIncome,
    notify,
  } = useStore();

  const [period, setPeriod] = useState<TimePeriod>("today");
  const [typeFilter, setTypeFilter] = useState<LedgerTypeFilter>("all");
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showIncomeModal, setShowIncomeModal] = useState(false);

  const [expTitle, setExpTitle] = useState("");
  const [expCategory, setExpCategory] =
    useState<ExpenseCategory>("Gaadi Kiraya");
  const [expAmount, setExpAmount] = useState("");

  const [incTitle, setIncTitle] = useState("");
  const [incAmount, setIncAmount] = useState("");
  const [incNotes, setIncNotes] = useState("");

  const ledgerEntries = useMemo(
    () => filterLedgerRecords(state, period, typeFilter),
    [state, period, typeFilter]
  );

  const chart7Days = useMemo(
    () => getLast7DaysChart(state.bills, state.expenses),
    [state.bills, state.expenses]
  );

  const last7DaysTotal = useMemo(
    () => chart7Days.reduce((s, d) => s + d.sales, 0),
    [chart7Days]
  );

  const expenseBreakdown = useMemo(
    () => getExpenseBreakdown(state.expenses, period),
    [state.expenses, period]
  );

  const periodExpenseTotal = useMemo(
    () => expenseBreakdown.reduce((s, e) => s + e.amount, 0),
    [expenseBreakdown]
  );

  const topProducts = useMemo(
    () => getTopSellingProducts(state.bills, period).slice(0, 5),
    [state.bills, period]
  );

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expTitle.trim() || !Number.isFinite(amt) || amt <= 0) {
      notify("Kharcha ka naam aur sahi raqm daalein.", "error");
      return;
    }
    const catMeta = EXPENSE_CATEGORIES.find((c) => c.value === expCategory);
    addExpense({
      title: expTitle.trim(),
      category: expCategory,
      emoji: catMeta?.emoji || "🧾",
      amount: amt,
    });
    notify(`Kharcha ${formatINR(amt)} record ho gaya.`);
    setExpTitle("");
    setExpAmount("");
    setShowExpenseModal(false);
  };

  const handleAddIncome = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(incAmount);
    if (!incTitle.trim() || !Number.isFinite(amt) || amt <= 0) {
      notify("Kamai ka vivaran aur sahi raqm daalein.", "error");
      return;
    }
    addExtraIncome({
      title: incTitle.trim(),
      amount: amt,
      notes: incNotes.trim() || undefined,
    });
    notify(`Kamai ${formatINR(amt)} hisaab mein jud gayi!`);
    setIncTitle("");
    setIncAmount("");
    setIncNotes("");
    setShowIncomeModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#322D29]">
            {t.hisaab.title}
          </h1>
          <p className="text-sm text-[#6C6259] mt-1">{t.hisaab.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowIncomeModal(true)}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#15803D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#166534] transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>{t.hisaab.addIncomeBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowExpenseModal(true)}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#72383D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#844147] transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>{t.hisaab.addExpenseBtn}</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-[#72383D] p-5 text-white">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
            <IndianRupee className="h-4 w-4" />
          </div>
          <div className="mt-4 text-2xl sm:text-3xl font-bold tabular-nums">
            {formatINR(metrics.todaySales)}
          </div>
          <div className="mt-1 text-xs font-semibold">{t.hisaab.todaySales}</div>
          <div className="text-[11px] text-white/75 tabular-nums">
            {metrics.todayBillsCount} bills
          </div>
        </div>

        <div className="rounded-3xl border border-[#E2D9CE] bg-white p-5 text-[#322D29]">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4EFE8] text-[#72383D]">
            <Wallet className="h-4 w-4" />
          </div>
          <div className="mt-4 text-2xl sm:text-3xl font-bold tabular-nums">
            {formatINR(metrics.todayExpense)}
          </div>
          <div className="mt-1 text-xs font-semibold">{t.hisaab.todayExpense}</div>
        </div>

        <button
          type="button"
          onClick={() => {
            setAurBhiTab("udhaar");
            setActiveTab("aurbhi");
          }}
          className="rounded-3xl bg-[#D8CFC3] p-5 text-left text-[#322D29] hover:bg-[#CFC4B5] transition-colors"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/75 text-[#322D29]">
            <ArrowDownLeft className="h-4 w-4" />
          </div>
          <div className="mt-4 text-2xl sm:text-3xl font-bold tabular-nums">
            {formatINR(metrics.totalLenaHai)}
          </div>
          <div className="mt-1 text-xs font-semibold">{t.hisaab.lenaHai}</div>
          <div className="text-[11px] text-[#5E554D]">{t.hisaab.lenaHaiSub}</div>
        </button>

        <button
          type="button"
          onClick={() => {
            setAurBhiTab("supplier");
            setActiveTab("aurbhi");
          }}
          className="rounded-3xl border border-[#E2D9CE] bg-white p-5 text-left text-[#322D29] hover:bg-[#FAF7F2] transition-colors"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4EFE8] text-[#322D29]">
            <ArrowUpRight className="h-4 w-4" />
          </div>
          <div className="mt-4 text-2xl sm:text-3xl font-bold tabular-nums">
            {formatINR(metrics.totalDenaHai)}
          </div>
          <div className="mt-1 text-xs font-semibold">{t.hisaab.denaHai}</div>
          <div className="text-[11px] text-[#6C6259]">{t.hisaab.denaHaiSub}</div>
        </button>
      </div>

      {/* 2 Horizontal Metric Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#E2D9CE] bg-white px-5 py-4">
          <div className="flex items-center gap-1.5 text-xs text-[#6C6259]">
            <TrendingUp className="h-3.5 w-3.5 text-[#72383D]" />
            <span>{t.hisaab.todayProfit}</span>
          </div>
          <div className="mt-1.5 text-xl font-bold text-[#322D29] tabular-nums">
            {formatINR(metrics.todayProfit)}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2D9CE] bg-white px-5 py-4">
          <div className="text-xs text-[#6C6259]">{t.hisaab.todayVasooli}</div>
          <div className="mt-1.5 text-xl font-bold text-[#15803D] tabular-nums">
            {formatINR(metrics.todayVasooli)}
          </div>
        </div>
      </div>

      {/* Paise ka Record (Ledger with Period + Type Filters) */}
      <section className="rounded-3xl border border-[#E2D9CE] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#322D29]">
            📒 {t.hisaab.ledgerTitle}
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "today", label: t.hisaab.periods.today },
                { id: "7days", label: t.hisaab.periods.days7 },
                { id: "30days", label: t.hisaab.periods.days30 },
                { id: "month", label: t.hisaab.periods.month },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  period === p.id
                    ? "bg-[#72383D] text-white"
                    : "border border-[#E2D9CE] bg-white text-[#322D29] hover:bg-[#FAF7F2]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: t.hisaab.types.all },
              { id: "sale", label: t.hisaab.types.sale },
              { id: "expense", label: t.hisaab.types.expense },
              { id: "vasooli", label: t.hisaab.types.vasooli },
            ] as const
          ).map((tf) => (
            <button
              key={tf.id}
              type="button"
              onClick={() => setTypeFilter(tf.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                typeFilter === tf.id
                  ? "bg-[#322D29] text-white"
                  : "bg-[#EFE9E1] text-[#322D29] hover:bg-[#E2D9CE]"
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>

        {ledgerEntries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8CFC3] py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFE9E1] text-2xl">
              🗒️
            </div>
            <p className="mt-3 text-sm font-bold text-[#322D29]">
              {t.hisaab.emptyLedger}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EFE9E1]">
            {ledgerEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#322D29] truncate">
                    {entry.title}
                  </p>
                  <p className="text-xs text-[#6C6259] truncate">
                    {entry.subtitle} ·{" "}
                    {new Date(entry.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <span
                  className={`text-sm font-bold tabular-nums shrink-0 ${
                    entry.isPositive ? "text-[#15803D]" : "text-[#B84534]"
                  }`}
                >
                  {entry.isPositive ? "+" : "−"}
                  {formatINR(entry.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Last 7 Days Sales Chart (Recharts) */}
      <section className="rounded-3xl border border-[#E2D9CE] bg-white p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-[#322D29]">
            📈 {t.hisaab.chart7DaysTitle}
          </h2>
          <span className="text-xs font-bold text-[#72383D] tabular-nums">
            {formatINR(last7DaysTotal)}
          </span>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chart7Days}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EFE9E1" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#6C6259" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#6C6259" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip
                formatter={(val) => formatINR(Number(val ?? 0))}
                contentStyle={{
                  borderRadius: "12px",
                  borderColor: "#E2D9CE",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="sales" name="Bikri" fill="#72383D" radius={[8, 8, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="profit" name="Munafa" fill="#15803D" radius={[8, 8, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Top Selling & Expense Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-3xl border border-[#E2D9CE] bg-white p-5">
          <h2 className="text-sm font-bold text-[#322D29] mb-4">
            🏆 {t.hisaab.topSellingTitle}
          </h2>
          {topProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8CFC3] py-8 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#EFE9E1] text-xl">
                🛒
              </div>
              <p className="mt-2 text-xs font-semibold text-[#6C6259]">
                Is daur mein koi bikri nahi hui
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {topProducts.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between rounded-2xl bg-[#FAF7F2] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg">{item.emoji}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#322D29] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#6C6259] tabular-nums">
                        {item.qty} bik chuka
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#72383D] tabular-nums">
                    {formatINR(item.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-[#E2D9CE] bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#322D29]">
              🧾 {t.hisaab.expenseSplitTitle}
            </h2>
            <span className="text-xs font-bold text-[#322D29] tabular-nums">
              {formatINR(periodExpenseTotal)}
            </span>
          </div>

          {expenseBreakdown.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8CFC3] py-8 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#EFE9E1] text-xl">
                🧾
              </div>
              <p className="mt-2 text-xs font-semibold text-[#6C6259]">
                Koi kharcha nahi hua
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius={38}
                      outerRadius={66}
                      paddingAngle={3}
                      isAnimationActive={false}
                    >
                      {expenseBreakdown.map((_, index) => (
                        <Cell
                          key={index}
                          fill={PIE_COLORS[index % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => formatINR(Number(val ?? 0))}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 text-xs">
                {expenseBreakdown.map((item, idx) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: PIE_COLORS[idx % PIE_COLORS.length],
                        }}
                      />
                      <span className="truncate text-[#322D29]">
                        {item.category}
                      </span>
                    </span>
                    <span className="font-bold tabular-nums text-[#322D29]">
                      {formatINR(item.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Udhaar / Baaki Payment */}
      <section className="rounded-3xl border border-[#E2D9CE] bg-white p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-[#322D29]">
            🤝 {t.hisaab.udhaarSectionTitle}
          </h2>
          <span className="text-xs font-bold text-[#B84534] tabular-nums">
            {formatINR(metrics.totalLenaHai)}
          </span>
        </div>

        {metrics.udhaarBills.length === 0 ? (
          <p className="text-xs text-[#6C6259]">Koi udhaar baaki nahi hai.</p>
        ) : (
          <div className="space-y-2">
            {metrics.udhaarBills.map((bill) => (
              <button
                key={bill.id}
                type="button"
                onClick={() => {
                  setAurBhiTab("udhaar");
                  setActiveTab("aurbhi");
                }}
                className="flex w-full items-center justify-between rounded-2xl bg-[#EFE9E1] px-4 py-3 text-left hover:bg-[#E7DFD3] transition-colors"
              >
                <div>
                  <p className="text-sm font-bold text-[#322D29]">
                    {bill.customerName}
                  </p>
                  <p className="text-xs text-[#6C6259] tabular-nums">
                    {new Date(bill.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    · Bill {formatINR(bill.total)}
                  </p>
                </div>
                <span className="text-sm font-bold text-[#B84534] tabular-nums">
                  {formatINR(bill.dueAmount)}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Abhi Ke Bill */}
      <section className="rounded-3xl border border-[#E2D9CE] bg-white p-5">
        <h2 className="text-sm font-bold text-[#322D29] mb-3">
          🧾 {t.hisaab.recentBillsTitle}
        </h2>
        <div className="space-y-2">
          {state.bills.slice(0, 10).map((bill) => (
            <div
              key={bill.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#EFE9E1] px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#322D29] truncate">
                  {bill.customerName} ·{" "}
                  <span className="font-normal text-[#6C6259]">
                    {bill.items
                      .slice(0, 2)
                      .map((i) => `${i.emoji}${i.name}×${i.quantity}`)
                      .join(" ")}
                    {bill.items.length > 2 ? ` +${bill.items.length - 2}` : ""}
                  </span>
                </p>
                <p className="text-[11px] text-[#6C6259] mt-0.5">
                  {new Date(bill.createdAt).toLocaleTimeString("en-IN", {
                    hour: "numeric",
                    minute: "2-digit",
                  })}{" "}
                  ·{" "}
                  {bill.dueAmount > 0 ? (
                    <span className="text-[#B84534] font-semibold">
                      Udhaar / Baaki {formatINR(bill.dueAmount)}
                    </span>
                  ) : (
                    <span className="text-[#15803D] font-semibold">
                      Chuka Diya ✓
                    </span>
                  )}
                </p>
              </div>
              <span className="text-sm font-bold text-[#322D29] tabular-nums shrink-0">
                {formatINR(bill.total)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <p className="text-xs text-[#6C6259] text-center pb-2">
        ⓘ {t.hisaab.profitFootnote}
      </p>

      {/* Add Expense Modal */}
      {showExpenseModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-[#E2D9CE]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CE]">
              <h3 className="text-lg font-bold text-[#322D29]">
                Naya Kharcha Jodein
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowExpenseModal(false)}
                className="rounded-full p-1 hover:bg-[#EFE9E1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddExpense} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#322D29] mb-1">
                  Kis cheez ka kharcha?
                </label>
                <input
                  type="text"
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="Jaise: Chai-nashta, Bijli bill"
                  className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#322D29] mb-1">
                  Category
                </label>
                <select
                  value={expCategory}
                  onChange={(e) =>
                    setExpCategory(e.target.value as ExpenseCategory)
                  }
                  className="w-full rounded-xl border border-[#D8CFC3] bg-white px-3.5 py-2.5 text-sm"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.emoji} {c.value}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#322D29] mb-1">
                  Raqm (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="150"
                  className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#72383D] py-2.5 text-sm font-semibold text-white hover:bg-[#844147]"
              >
                Kharcha Save Karein
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Income Modal */}
      {showIncomeModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-[#E2D9CE]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CE]">
              <h3 className="text-lg font-bold text-[#322D29]">
                Aaj Ki Kamai Jodein
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowIncomeModal(false)}
                className="rounded-full p-1 hover:bg-[#EFE9E1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddIncome} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#322D29] mb-1">
                  Kamai kis se hui?
                </label>
                <input
                  type="text"
                  value={incTitle}
                  onChange={(e) => setIncTitle(e.target.value)}
                  placeholder="Jaise: Cash counter bikri / Raddi bikri"
                  className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#322D29] mb-1">
                  Raqm (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  value={incAmount}
                  onChange={(e) => setIncAmount(e.target.value)}
                  placeholder="500"
                  className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#322D29] mb-1">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={incNotes}
                  onChange={(e) => setIncNotes(e.target.value)}
                  placeholder="Subah ki bikri"
                  className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#15803D] py-2.5 text-sm font-semibold text-white hover:bg-[#166534]"
              >
                Kamai Save Karein
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
