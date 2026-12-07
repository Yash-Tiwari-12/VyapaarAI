import React, { useEffect, useMemo, useState } from "react";
import {
  Camera,
  Download,
  History,
  Minus,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { Bill, BillItem, PaymentMethod, PaymentStatus, Product } from "../types";
import { calculateBillTotals, formatINR } from "../utils/storeLogic";

export const BillingView: React.FC = () => {
  const {
    state,
    t,
    preselectedBillProductId,
    setPreselectedBillProductId,
    setShowPhotoEntryModal,
    createBill,
    notify,
  } = useStore();

  const [productQuery, setProductQuery] = useState("");
  const [cart, setCart] = useState<BillItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [discount, setDiscount] = useState("0");
  const [taxPercent, setTaxPercent] = useState(
    String(state.settings.defaultTaxPercent || 0)
  );
  const [payOption, setPayOption] = useState<"full" | "half" | "udhaar" | "custom">(
    "full"
  );
  const [customPaid, setCustomPaid] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");

  const [invoiceBill, setInvoiceBill] = useState<Bill | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const addProductToCart = (prod: Product) => {
    if (prod.quantity <= 0) {
      notify(`${prod.name} stock mein khatam hai!`, "error");
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === prod.id);
      if (existing) {
        if (existing.quantity >= prod.quantity) {
          notify(
            `${prod.name} ka sirf ${prod.quantity} ${prod.unit} stock mein hai.`,
            "error"
          );
          return prev;
        }
        return prev.map((i) =>
          i.productId === prod.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: prod.id,
          name: prod.name,
          emoji: prod.emoji,
          unit: prod.unit,
          quantity: 1,
          purchasePrice: prod.purchasePrice,
          sellingPrice: prod.sellingPrice,
        },
      ];
    });
    setProductQuery("");
  };

  useEffect(() => {
    if (preselectedBillProductId) {
      const prod = state.products.find(
        (p) => p.id === preselectedBillProductId && !p.deleted
      );
      if (prod) {
        addProductToCart(prod);
      }
      setPreselectedBillProductId(null);
    }
  }, [preselectedBillProductId]);

  const searchResults = useMemo(() => {
    const available = state.products.filter((p) => !p.deleted && p.quantity > 0);
    const q = productQuery.trim().toLowerCase();
    if (!q) return [];
    return available
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [productQuery, state.products]);

  const quickPickProducts = useMemo(() => {
    return state.products.filter((p) => !p.deleted && p.quantity > 0).slice(0, 6);
  }, [state.products]);

  const totals = useMemo(
    () =>
      calculateBillTotals(cart, Number(discount) || 0, Number(taxPercent) || 0),
    [cart, discount, taxPercent]
  );

  const updateItemQty = (productId: string, newQty: number) => {
    const prod = state.products.find((p) => p.id === productId);
    const maxQty = prod ? prod.quantity : newQty;
    if (newQty <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    if (newQty > maxQty) {
      notify(`Max stock ${maxQty} hai.`, "error");
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, quantity: newQty } : i
      )
    );
  };

  const handleCreateBill = () => {
    if (cart.length === 0) {
      notify("Bill mein kam se kam ek product jodein.", "error");
      return;
    }

    let paidAmount = totals.finalTotal;
    let paymentStatus: PaymentStatus = "paid";

    if (payOption === "half") {
      paidAmount = Math.round(totals.finalTotal / 2);
      paymentStatus = "partial";
    } else if (payOption === "udhaar") {
      paidAmount = 0;
      paymentStatus = "udhaar";
    } else if (payOption === "custom") {
      const parsed = Math.max(0, Math.min(totals.finalTotal, Number(customPaid) || 0));
      paidAmount = Math.round(parsed);
      paymentStatus =
        paidAmount === 0
          ? "udhaar"
          : paidAmount < totals.finalTotal
          ? "partial"
          : "paid";
    }

    const dueAmount = Math.max(0, totals.finalTotal - paidAmount);

    const created = createBill({
      customerName: customerName.trim() || t.billing.customerPlaceholder,
      customerPhone: customerPhone.trim() || undefined,
      items: cart,
      subtotal: totals.subtotal,
      discount: totals.discountAmount,
      taxPercent: Number(taxPercent) || 0,
      taxAmount: totals.taxAmount,
      total: totals.finalTotal,
      paidAmount,
      dueAmount,
      estimatedProfit: totals.estimatedProfit,
      paymentStatus,
      paymentMethod,
    });

    setInvoiceBill(created);
    setCart([]);
    setCustomerName("");
    setCustomerPhone("");
    setDiscount("0");
    setPayOption("full");
    setCustomPaid("");
    notify(`Bill ${created.billNumber} ban gaya aur stock update ho gaya!`);
  };

  const handleDownloadBill = (bill: Bill) => {
    const lines = [
      `====================================`,
      `       ${state.settings.shopName.toUpperCase()}`,
      `       ${t.brandName} — Digital Bill`,
      `====================================`,
      `Bill No: ${bill.billNumber}`,
      `Date: ${new Date(bill.createdAt).toLocaleString("en-IN")}`,
      `Customer: ${bill.customerName}`,
      bill.customerPhone ? `Phone: ${bill.customerPhone}` : "",
      `------------------------------------`,
      ...bill.items.map(
        (it) =>
          `${it.name} (${it.quantity} ${it.unit} x ₹${it.sellingPrice}) = ₹${Math.round(
            it.quantity * it.sellingPrice
          )}`
      ),
      `------------------------------------`,
      `Subtotal:      ₹${bill.subtotal}`,
      bill.discount > 0 ? `Discount:     -₹${bill.discount}` : "",
      bill.taxAmount > 0 ? `Tax (${bill.taxPercent}%):   ₹${bill.taxAmount}` : "",
      `TOTAL AMOUNT:  ₹${bill.total}`,
      `Paid (${bill.paymentMethod.toUpperCase()}): ₹${bill.paidAmount}`,
      bill.dueAmount > 0 ? `Udhaar Baaki:  ₹${bill.dueAmount}` : `Status: PAID`,
      `====================================`,
      `Dhanyavaad! Phir aayein.`,
    ]
      .filter(Boolean)
      .join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${bill.billNumber}-${bill.customerName.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#322D29]">
            {t.billing.title}
          </h1>
          <p className="text-sm text-[#6C6259] mt-1">{t.billing.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowHistoryModal(true)}
          className="flex items-center gap-2 rounded-2xl border border-[#E2D9CE] bg-white px-4 py-2.5 text-xs font-semibold text-[#322D29] hover:bg-[#F7F3ED] shadow-2xs"
        >
          <History className="h-4 w-4 text-[#72383D]" />
          <span>{t.billing.pastBillsBtn}</span>
        </button>
      </div>

      {/* Main 2-column Billing Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Product search + Cart */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative">
            <div className="flex items-center gap-3 rounded-2xl border border-[#E2D9CE] bg-white px-4 py-3 shadow-2xs focus-within:border-[#72383D]">
              <Search className="h-4 w-4 shrink-0 text-[#6C6259]" />
              <input
                type="text"
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder={t.billing.searchPlaceholder}
                aria-label={t.billing.searchPlaceholder}
                className="w-full bg-transparent text-sm text-[#322D29] placeholder:text-[#8E8378] focus:outline-none"
              />
            </div>

            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 z-20 rounded-2xl border border-[#E2D9CE] bg-white p-2 shadow-xl max-h-72 overflow-y-auto">
                {searchResults.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => addProductToCart(prod)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm hover:bg-[#EFE9E1] transition-colors"
                  >
                    <span className="flex items-center gap-2.5 font-semibold text-[#322D29]">
                      <span className="text-lg">{prod.emoji}</span>
                      <span>{prod.name}</span>
                    </span>
                    <span className="text-xs text-[#6C6259] tabular-nums">
                      Stock: {prod.quantity} {prod.unit} ·{" "}
                      <strong className="text-[#72383D]">
                        {formatINR(prod.sellingPrice)}
                      </strong>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick-add grid for fast tap billing */}
          <div>
            <p className="text-[11px] font-semibold text-[#6C6259] mb-2">
              Jaldi Jodein
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {quickPickProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addProductToCart(p)}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[#E2D9CE] bg-white px-3 py-2 text-left text-xs font-medium text-[#322D29] hover:border-[#72383D] hover:bg-[#FAF7F2] transition-colors"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span className="shrink-0">{p.emoji}</span>
                    <span className="truncate">{p.name}</span>
                  </span>
                  <span className="text-[#72383D] font-bold tabular-nums shrink-0">
                    {formatINR(p.sellingPrice)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Cart Items or Empty Basket */}
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D8CFC3] bg-[#F6F1EA] py-16 px-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DDD5C9] text-3xl">
                🧺
              </div>
              <h2 className="mt-4 text-base font-bold text-[#322D29]">
                {t.billing.emptyCartTitle}
              </h2>
              <p className="mt-1 text-xs text-[#6C6259]">
                {t.billing.emptyCartSub}
              </p>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#E2D9CE] bg-white p-4 space-y-3">
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EFE9E1] bg-[#FAF7F3] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="text-xl">{item.emoji}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#322D29] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#6C6259] tabular-nums">
                        {formatINR(item.sellingPrice)} / {item.unit}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name}`}
                      onClick={() => updateItemQty(item.productId, item.quantity - 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8CFC3] bg-white hover:bg-[#EFE9E1]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${item.name}`}
                      onClick={() => updateItemQty(item.productId, item.quantity + 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8CFC3] bg-white hover:bg-[#EFE9E1]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-20 text-right text-sm font-bold text-[#322D29] tabular-nums">
                      {formatINR(item.sellingPrice * item.quantity)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => updateItemQty(item.productId, 0)}
                      className="p-1.5 text-[#B84534] hover:bg-[#F6E6E2] rounded-lg"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Invoice Summary Card */}
        <div className="lg:col-span-5 rounded-3xl border border-[#E2D9CE] bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-[#322D29]">
            <span>🧾</span>
            <span>{t.billing.billTitle}</span>
          </div>

          <div>
            <label
              htmlFor="bill-customer-name"
              className="block text-xs font-semibold text-[#322D29] mb-1"
            >
              {t.billing.customerName}
            </label>
            <input
              id="bill-customer-name"
              type="text"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                const found = state.customers.find(
                  (c) => c.name.toLowerCase() === e.target.value.toLowerCase()
                );
                if (found?.phone) setCustomerPhone(found.phone);
              }}
              placeholder={t.billing.customerPlaceholder}
              className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2 text-sm text-[#322D29] placeholder:text-[#9A9086] focus:border-[#72383D] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="bill-customer-phone"
              className="block text-xs font-semibold text-[#322D29] mb-1"
            >
              {t.billing.phone}
            </label>
            <input
              id="bill-customer-phone"
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="98765 43210"
              className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2 text-sm text-[#322D29] focus:border-[#72383D] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="bill-discount"
                className="block text-xs font-semibold text-[#322D29] mb-1"
              >
                {t.billing.discount}
              </label>
              <input
                id="bill-discount"
                type="number"
                min="0"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2 text-sm tabular-nums focus:border-[#72383D] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="bill-tax"
                className="block text-xs font-semibold text-[#322D29] mb-1"
              >
                {t.billing.tax}
              </label>
              <input
                id="bill-tax"
                type="number"
                min="0"
                value={taxPercent}
                onChange={(e) => setTaxPercent(e.target.value)}
                className="w-full rounded-xl border border-[#D8CFC3] px-3.5 py-2 text-sm tabular-nums focus:border-[#72383D] focus:outline-none"
              />
            </div>
          </div>

          {/* Totals Box */}
          <div className="rounded-2xl bg-[#EFE9E1] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#6C6259]">
              <span>{t.billing.subtotal}</span>
              <span className="font-semibold text-[#322D29] tabular-nums">
                {formatINR(totals.subtotal)}
              </span>
            </div>
            {totals.discountAmount > 0 && (
              <div className="flex items-center justify-between text-xs text-[#15803D]">
                <span>Discount</span>
                <span className="font-semibold tabular-nums">
                  -{formatINR(totals.discountAmount)}
                </span>
              </div>
            )}
            {totals.taxAmount > 0 && (
              <div className="flex items-center justify-between text-xs text-[#6C6259]">
                <span>Tax ({taxPercent}%)</span>
                <span className="font-semibold tabular-nums">
                  +{formatINR(totals.taxAmount)}
                </span>
              </div>
            )}
            <div className="border-t border-dashed border-[#C9BFAF] pt-2 flex items-center justify-between">
              <span className="text-sm font-bold text-[#322D29]">
                {t.billing.finalTotal}
              </span>
              <span className="text-xl font-bold text-[#72383D] tabular-nums">
                {formatINR(totals.finalTotal)}
              </span>
            </div>
          </div>

          {/* Paid status buttons */}
          <div>
            <p className="text-xs font-semibold text-[#322D29] mb-2">
              {t.billing.howMuchPaid}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: "full", label: t.billing.fullPaid },
                  { id: "half", label: t.billing.halfPaid },
                  { id: "udhaar", label: t.billing.udhaar },
                  { id: "custom", label: t.billing.customPaid },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPayOption(opt.id)}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    payOption === opt.id
                      ? "bg-[#72383D] text-white"
                      : "border border-[#D8CFC3] bg-white text-[#322D29] hover:bg-[#FAF7F2]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {payOption === "custom" && (
              <input
                type="number"
                min="0"
                max={totals.finalTotal}
                value={customPaid}
                onChange={(e) => setCustomPaid(e.target.value)}
                placeholder="Kitna mila ₹?"
                className="mt-2 w-full rounded-xl border border-[#D8CFC3] px-3 py-2 text-sm tabular-nums"
              />
            )}
          </div>

          {/* Payment method */}
          <div>
            <p className="text-xs font-semibold text-[#322D29] mb-2">
              {t.billing.paymentMethod}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("cash")}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  paymentMethod === "cash"
                    ? "bg-[#72383D] text-white"
                    : "border border-[#D8CFC3] bg-white text-[#322D29]"
                }`}
              >
                💵 {t.billing.cash}
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("upi")}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  paymentMethod === "upi"
                    ? "bg-[#72383D] text-white"
                    : "border border-[#D8CFC3] bg-white text-[#322D29]"
                }`}
              >
                📱 {t.billing.upi}
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={cart.length === 0}
            onClick={handleCreateBill}
            className="w-full rounded-2xl bg-[#72383D] py-3 text-sm font-bold text-white transition-colors hover:bg-[#844147] disabled:bg-[#B89B9D] disabled:cursor-not-allowed"
          >
            🧾 {t.billing.createBillBtn}
          </button>

          <button
            type="button"
            onClick={() => setShowPhotoEntryModal(true)}
            className="flex w-full items-center justify-center gap-2 text-xs font-semibold text-[#72383D] hover:underline"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>{t.billing.photoEntryLink}</span>
          </button>
        </div>
      </div>

      {/* Invoice Print / Download Modal */}
      {invoiceBill && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Invoice Preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 overflow-y-auto"
        >
          <div className="print-invoice w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-[#E2D9CE]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CE] no-print">
              <span className="text-sm font-bold text-[#15803D]">
                ✓ Bill Taiyar Hai
              </span>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setInvoiceBill(null)}
                className="rounded-full p-1 hover:bg-[#EFE9E1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 text-center border-b border-dashed border-[#D8CFC3] pb-3">
              <h2 className="text-lg font-bold text-[#322D29]">
                {state.settings.shopName}
              </h2>
              <p className="text-xs text-[#6C6259]">
                {invoiceBill.billNumber} ·{" "}
                {new Date(invoiceBill.createdAt).toLocaleString("en-IN")}
              </p>
              <p className="text-xs font-semibold text-[#322D29] mt-1">
                Grahak: {invoiceBill.customerName}
                {invoiceBill.customerPhone ? ` (${invoiceBill.customerPhone})` : ""}
              </p>
            </div>

            <div className="mt-3 space-y-2 text-xs">
              {invoiceBill.items.map((it, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {it.emoji} {it.name} × {it.quantity}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatINR(it.sellingPrice * it.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-dashed border-[#D8CFC3] pt-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(invoiceBill.subtotal)}</span>
              </div>
              {invoiceBill.discount > 0 && (
                <div className="flex justify-between text-[#15803D]">
                  <span>Discount</span>
                  <span className="tabular-nums">-{formatINR(invoiceBill.discount)}</span>
                </div>
              )}
              {invoiceBill.taxAmount > 0 && (
                <div className="flex justify-between">
                  <span>Tax ({invoiceBill.taxPercent}%)</span>
                  <span className="tabular-nums">+{formatINR(invoiceBill.taxAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#322D29] pt-1">
                <span>Kul Raqm</span>
                <span className="tabular-nums">{formatINR(invoiceBill.total)}</span>
              </div>
              <div className="flex justify-between text-[#15803D]">
                <span>Paid ({invoiceBill.paymentMethod.toUpperCase()})</span>
                <span className="tabular-nums">{formatINR(invoiceBill.paidAmount)}</span>
              </div>
              {invoiceBill.dueAmount > 0 && (
                <div className="flex justify-between font-bold text-[#B84534]">
                  <span>Udhaar Baaki</span>
                  <span className="tabular-nums">{formatINR(invoiceBill.dueAmount)}</span>
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#72383D] py-2.5 text-xs font-semibold text-white hover:bg-[#844147]"
              >
                <Printer className="h-4 w-4" />
                <span>Print Bill</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadBill(invoiceBill)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#322D29] py-2.5 text-xs font-semibold text-white hover:bg-[#453F3A]"
              >
                <Download className="h-4 w-4" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Past Bills History Modal */}
      {showHistoryModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Purane Bill"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl border border-[#E2D9CE] max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CE]">
              <h3 className="text-lg font-bold text-[#322D29]">
                Purane Bill ({state.bills.length})
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowHistoryModal(false)}
                className="rounded-full p-1 hover:bg-[#EFE9E1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 overflow-y-auto space-y-2.5">
              {state.bills.map((bill) => (
                <button
                  key={bill.id}
                  type="button"
                  onClick={() => {
                    setShowHistoryModal(false);
                    setInvoiceBill(bill);
                  }}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#E2D9CE] p-3.5 text-left hover:bg-[#FAF7F2]"
                >
                  <div>
                    <p className="text-sm font-bold text-[#322D29]">
                      {bill.customerName} · {bill.billNumber}
                    </p>
                    <p className="text-xs text-[#6C6259]">
                      {new Date(bill.createdAt).toLocaleString("en-IN")} ·{" "}
                      {bill.dueAmount > 0
                        ? `Udhaar ₹${bill.dueAmount}`
                        : "Chuka Diya ✓"}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#72383D] tabular-nums">
                    {formatINR(bill.total)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
