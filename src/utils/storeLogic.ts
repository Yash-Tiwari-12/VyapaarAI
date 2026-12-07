import {
  Bill,
  BillItem,
  Expense,
  LedgerTypeFilter,
  Product,
  StoreState,
  TimePeriod,
  VoiceCommandAction,
} from "../types";

export type ProductStatus =
  | "expired"
  | "expiring_soon"
  | "out_of_stock"
  | "low_stock"
  | "available";

export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const formatted = abs.toLocaleString("en-IN");
  return rounded < 0 ? `-₹${formatted}` : `₹${formatted}`;
}

export function isSameDay(isoA: string, dateB: Date): boolean {
  const d = new Date(isoA);
  return (
    d.getFullYear() === dateB.getFullYear() &&
    d.getMonth() === dateB.getMonth() &&
    d.getDate() === dateB.getDate()
  );
}

export function isWithinPeriod(
  isoDate: string,
  period: TimePeriod,
  now: Date = new Date()
): boolean {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return false;

  if (period === "today") {
    return isSameDay(isoDate, now);
  }
  if (period === "month") {
    return (
      d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    );
  }
  const days = period === "7days" ? 7 : 30;
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  return d.getTime() >= start.getTime() && d.getTime() <= now.getTime() + 86400000;
}

export function getProductStatus(
  product: Product,
  now: Date = new Date()
): ProductStatus {
  if (product.expiryDate) {
    const exp = new Date(`${product.expiryDate}T23:59:59`);
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    if (exp.getTime() < todayStart.getTime()) {
      return "expired";
    }
    const diffDays = Math.ceil(
      (exp.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays <= 14) {
      return "expiring_soon";
    }
  }
  if (product.quantity <= 0) {
    return "out_of_stock";
  }
  if (product.quantity <= product.minStock) {
    return "low_stock";
  }
  return "available";
}

export function calculateBillTotals(
  items: BillItem[],
  discountInput: number,
  taxPercentInput: number
) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.sellingPrice * item.quantity,
    0
  );
  const costTotal = items.reduce(
    (sum, item) => sum + item.purchasePrice * item.quantity,
    0
  );
  const discountAmount = Math.max(0, Math.min(subtotal, Number(discountInput) || 0));
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxPercent = Math.max(0, Number(taxPercentInput) || 0);
  const taxAmount = Math.round((taxableAmount * taxPercent) / 100);
  const finalTotal = Math.round(taxableAmount + taxAmount);
  const estimatedProfit = Math.round(taxableAmount - costTotal);

  return {
    subtotal: Math.round(subtotal),
    discountAmount: Math.round(discountAmount),
    taxableAmount: Math.round(taxableAmount),
    taxAmount,
    finalTotal,
    estimatedProfit,
  };
}

export function computeDashboardMetrics(
  state: StoreState,
  now: Date = new Date()
) {
  const activeProducts = state.products.filter((p) => !p.deleted);
  const todayBills = state.bills.filter((b) => isSameDay(b.createdAt, now));
  const todayExpensesList = state.expenses.filter((e) =>
    isSameDay(e.createdAt, now)
  );
  const todayExtraIncomes = state.extraIncomes.filter((inc) =>
    isSameDay(inc.createdAt, now)
  );
  const todayVasoolis = state.vasoolis.filter((v) =>
    isSameDay(v.createdAt, now)
  );

  const todaySales =
    todayBills.reduce((sum, b) => sum + b.total, 0) +
    todayExtraIncomes.reduce((sum, inc) => sum + inc.amount, 0);

  const todayProfit =
    todayBills.reduce((sum, b) => sum + b.estimatedProfit, 0) +
    todayExtraIncomes.reduce((sum, inc) => sum + inc.amount, 0);

  const todayExpense = todayExpensesList.reduce((sum, e) => sum + e.amount, 0);
  const todayVasooli = todayVasoolis.reduce((sum, v) => sum + v.amount, 0);

  const lowStockProducts = activeProducts.filter(
    (p) => p.quantity > 0 && p.quantity <= p.minStock
  );
  const outOfStockProducts = activeProducts.filter((p) => p.quantity <= 0);
  const expiredProducts = activeProducts.filter(
    (p) => getProductStatus(p, now) === "expired"
  );
  const expiringSoonProducts = activeProducts.filter(
    (p) => getProductStatus(p, now) === "expiring_soon"
  );

  const udhaarBills = state.bills.filter((b) => b.dueAmount > 0);
  const totalLenaHai = udhaarBills.reduce((sum, b) => sum + b.dueAmount, 0);
  const totalDenaHai = state.suppliers.reduce((sum, s) => sum + s.dueAmount, 0);

  const monthExpense = state.expenses
    .filter((e) => isWithinPeriod(e.createdAt, "month", now))
    .reduce((sum, e) => sum + e.amount, 0);

  return {
    todaySales,
    todayBillsCount: todayBills.length,
    todayProfit,
    todayExpense,
    monthExpense,
    todayVasooli,
    totalProducts: activeProducts.length,
    lowStockProducts,
    outOfStockProducts,
    expiredProducts,
    expiringSoonProducts,
    udhaarBills,
    totalLenaHai,
    totalDenaHai,
  };
}

export interface LedgerEntry {
  id: string;
  type: "sale" | "expense" | "vasooli";
  title: string;
  subtitle: string;
  amount: number;
  isPositive: boolean;
  createdAt: string;
}

export function filterLedgerRecords(
  state: StoreState,
  period: TimePeriod,
  typeFilter: LedgerTypeFilter,
  now: Date = new Date()
): LedgerEntry[] {
  const entries: LedgerEntry[] = [];

  if (typeFilter === "all" || typeFilter === "sale") {
    for (const b of state.bills) {
      if (isWithinPeriod(b.createdAt, period, now)) {
        entries.push({
          id: `bill-${b.id}`,
          type: "sale",
          title: b.customerName,
          subtitle: `${b.billNumber} · ${b.items.length} items`,
          amount: b.total,
          isPositive: true,
          createdAt: b.createdAt,
        });
      }
    }
    for (const inc of state.extraIncomes) {
      if (isWithinPeriod(inc.createdAt, period, now)) {
        entries.push({
          id: `inc-${inc.id}`,
          type: "sale",
          title: inc.title,
          subtitle: inc.notes || "Extra Kamai",
          amount: inc.amount,
          isPositive: true,
          createdAt: inc.createdAt,
        });
      }
    }
  }

  if (typeFilter === "all" || typeFilter === "expense") {
    for (const e of state.expenses) {
      if (isWithinPeriod(e.createdAt, period, now)) {
        entries.push({
          id: `exp-${e.id}`,
          type: "expense",
          title: e.title,
          subtitle: e.category,
          amount: e.amount,
          isPositive: false,
          createdAt: e.createdAt,
        });
      }
    }
  }

  if (typeFilter === "all" || typeFilter === "vasooli") {
    for (const v of state.vasoolis) {
      if (isWithinPeriod(v.createdAt, period, now)) {
        entries.push({
          id: `vas-${v.id}`,
          type: "vasooli",
          title: `${v.customerName} (Vasooli)`,
          subtitle: v.method.toUpperCase(),
          amount: v.amount,
          isPositive: true,
          createdAt: v.createdAt,
        });
      }
    }
  }

  return entries.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getLast7DaysChart(
  bills: Bill[],
  expenses: Expense[],
  now: Date = new Date()
) {
  const days: Array<{
    dateKey: string;
    label: string;
    sales: number;
    profit: number;
    expense: number;
  }> = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const label = d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
    const dayBills = bills.filter((b) => isSameDay(b.createdAt, d));
    const dayExpenses = expenses.filter((e) => isSameDay(e.createdAt, d));

    days.push({
      dateKey: d.toISOString().slice(0, 10),
      label,
      sales: dayBills.reduce((s, b) => s + b.total, 0),
      profit: dayBills.reduce((s, b) => s + b.estimatedProfit, 0),
      expense: dayExpenses.reduce((s, e) => s + e.amount, 0),
    });
  }

  return days;
}

export function getExpenseBreakdown(
  expenses: Expense[],
  period: TimePeriod,
  now: Date = new Date()
) {
  const map = new Map<string, number>();
  for (const e of expenses) {
    if (!isWithinPeriod(e.createdAt, period, now)) continue;
    map.set(e.category, (map.get(e.category) || 0) + e.amount);
  }
  return Array.from(map.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function getTopSellingProducts(bills: Bill[], period?: TimePeriod, now: Date = new Date()) {
  const map = new Map<
    string,
    { name: string; emoji: string; qty: number; revenue: number }
  >();
  for (const b of bills) {
    if (period && !isWithinPeriod(b.createdAt, period, now)) continue;
    for (const item of b.items) {
      const existing = map.get(item.name) || {
        name: item.name,
        emoji: item.emoji || "📦",
        qty: 0,
        revenue: 0,
      };
      existing.qty += item.quantity;
      existing.revenue += item.sellingPrice * item.quantity;
      map.set(item.name, existing);
    }
  }
  return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
}

export function parseVoiceCommand(
  rawText: string,
  state: StoreState,
  now: Date = new Date()
): VoiceCommandAction {
  const text = rawText.trim().toLowerCase();
  const metrics = computeDashboardMetrics(state, now);

  if (!text) {
    return {
      type: "answer",
      message: "Kuch boliye ya likhiye — jaise 'Aaj kitni bikri hui?'",
    };
  }

  // Stock addition with quantity e.g. "10 packet biscuit stock mein jodo"
  const qtyMatch = text.match(/(\d+)\s*(packet|pcs|kg|litre|bottle|bag|box)?\s*(.+?)\s*(stock|maal|jodo|add)/i);
  if (qtyMatch && (text.includes("jodo") || text.includes("add")) && !text.includes("naya product")) {
    const qty = Number(qtyMatch[1]);
    const keyword = qtyMatch[3]
      .replace(/stock mein|mein|ka|ki|ke/gi, "")
      .trim();
    const matched = state.products.find(
      (p) => !p.deleted && p.name.toLowerCase().includes(keyword)
    );
    if (matched && qty > 0) {
      return {
        type: "add_stock",
        productName: matched.name,
        qtyDelta: qty,
        message: `${matched.name} mein +${qty} ${matched.unit} jod diya gaya (Naya stock: ${matched.quantity + qty}).`,
      };
    }
  }

  // New product command
  if (
    text.includes("naya product") ||
    text.includes("maal jodo") ||
    text.includes("add product") ||
    text.includes("new product")
  ) {
    return {
      type: "open_add_product",
      targetTab: "stock",
      message: "Naya product jodne ka form khol raha hoon...",
    };
  }

  // Bill photo entry
  if (text.includes("photo") || text.includes("scan") || text.includes("ocr")) {
    return {
      type: "open_photo_entry",
      message: "Bill ki photo se entry khol raha hoon...",
    };
  }

  // Create bill command
  if (
    text.includes("bill bana") ||
    text.includes("naya bill") ||
    text.includes("billing") ||
    text.includes("create bill") ||
    text.includes("invoice")
  ) {
    return {
      type: "navigate",
      targetTab: "billing",
      message: "Billing screen khol raha hoon — aap grahak ka bill bana sakte hain.",
    };
  }

  // Today's sales query
  if (
    text.includes("bikri") ||
    text.includes("sale") ||
    text.includes("becha")
  ) {
    return {
      type: "answer",
      message: `Aaj ki kul bikri ${formatINR(metrics.todaySales)} hai (${metrics.todayBillsCount} bills).`,
    };
  }

  // Today's profit query
  if (
    text.includes("munafa") ||
    text.includes("profit") ||
    text.includes("kamai") ||
    text.includes("fayda")
  ) {
    return {
      type: "answer",
      message: `Aaj ka anumanit munafa ${formatINR(metrics.todayProfit)} hai (bikri aur kharid price ke farak se).`,
    };
  }

  // Low stock query
  if (
    text.includes("khatam") ||
    text.includes("kam") ||
    text.includes("low stock") ||
    text.includes("stock")
  ) {
    if (metrics.lowStockProducts.length === 0) {
      return {
        type: "answer",
        message: "Abhi koi bhi product kam nahi hai — sab maal paryapt hai.",
      };
    }
    const list = metrics.lowStockProducts
      .map((p) => `${p.name} (${p.quantity} ${p.unit})`)
      .join(", ");
    return {
      type: "answer",
      message: `${metrics.lowStockProducts.length} products khatam hone wale hain: ${list}.`,
    };
  }

  // Hisaab / Udhaar / Kharcha navigation
  if (text.includes("udhaar") || text.includes("baaki") || text.includes("lena")) {
    return {
      type: "navigate",
      targetTab: "aurbhi",
      targetAurBhiTab: "udhaar",
      message: `Kul ${formatINR(metrics.totalLenaHai)} udhaar baaki hai. Udhaar list khol raha hoon.`,
    };
  }

  if (text.includes("hisaab") || text.includes("kharcha") || text.includes("report")) {
    return {
      type: "navigate",
      targetTab: "hisaab",
      message: "Hisaab Kitaab page khol raha hoon.",
    };
  }

  // Fallback to AI Sahayak
  return {
    type: "ask_ai",
    targetTab: "ai",
    message: rawText,
  };
}
