import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateBillTotals,
  computeDashboardMetrics,
  filterLedgerRecords,
  getLast7DaysChart,
  getProductStatus,
  parseVoiceCommand,
} from "./storeLogic";
import { createSeedStoreState } from "../data/seedData";
import { BillItem } from "../types";

test("calculateBillTotals computes subtotal, discount, tax, finalTotal, and profit", () => {
  const items: BillItem[] = [
    {
      productId: "p1",
      name: "Parle-G Biscuit",
      emoji: "🍪",
      unit: "packet",
      quantity: 5,
      purchasePrice: 5,
      sellingPrice: 8,
    },
    {
      productId: "p2",
      name: "Tata Salt",
      emoji: "🧂",
      unit: "packet",
      quantity: 2,
      purchasePrice: 20,
      sellingPrice: 26,
    },
  ];
  // Subtotal = 5*8 + 2*26 = 40 + 52 = 92
  // Cost = 5*5 + 2*20 = 25 + 40 = 65
  // Discount = 2 -> taxable = 90
  // Tax = 10% -> 9 -> finalTotal = 99
  // Profit = 90 - 65 = 25
  const res = calculateBillTotals(items, 2, 10);
  assert.equal(res.subtotal, 92);
  assert.equal(res.discountAmount, 2);
  assert.equal(res.taxableAmount, 90);
  assert.equal(res.taxAmount, 9);
  assert.equal(res.finalTotal, 99);
  assert.equal(res.estimatedProfit, 25);
});

test("getProductStatus identifies expired, low stock, out of stock, and available", () => {
  const now = new Date("2026-12-06T12:00:00");
  const state = createSeedStoreState(now);

  const expired = state.products.find((p) => p.name === "Parle-G Biscuit")!;
  assert.equal(getProductStatus(expired, now), "expired");

  const lowStock = state.products.find((p) => p.name === "Cotton Shirt")!;
  assert.equal(getProductStatus(lowStock, now), "low_stock");

  const available = state.products.find((p) => p.name === "Tata Salt")!;
  assert.equal(getProductStatus(available, now), "available");

  const out = { ...available, quantity: 0 };
  assert.equal(getProductStatus(out, now), "out_of_stock");
});

test("computeDashboardMetrics reflects today's bills and profit accurately", () => {
  const now = new Date("2026-12-06T12:00:00");
  const state = createSeedStoreState(now);

  const initial = computeDashboardMetrics(state, now);
  assert.equal(initial.todaySales, 0);
  assert.equal(initial.totalProducts, 12);
  assert.equal(initial.lowStockProducts.length, 3);
  assert.equal(initial.expiredProducts.length, 2);
  assert.equal(initial.totalLenaHai, 2000);
  assert.equal(initial.totalDenaHai, 1400);

  // Add a bill created today
  state.bills.unshift({
    id: "b-today",
    billNumber: "BILL-109",
    customerName: "Kiran",
    items: [
      {
        productId: "p2",
        name: "Tata Salt",
        emoji: "🧂",
        unit: "packet",
        quantity: 10,
        purchasePrice: 20,
        sellingPrice: 26,
      },
    ],
    subtotal: 260,
    discount: 0,
    taxPercent: 0,
    taxAmount: 0,
    total: 260,
    paidAmount: 260,
    dueAmount: 0,
    estimatedProfit: 60,
    paymentStatus: "paid",
    paymentMethod: "cash",
    createdAt: now.toISOString(),
  });

  const updated = computeDashboardMetrics(state, now);
  assert.equal(updated.todaySales, 260);
  assert.equal(updated.todayBillsCount, 1);
  assert.equal(updated.todayProfit, 60);
});

test("filterLedgerRecords and getLast7DaysChart work across time periods", () => {
  const now = new Date("2026-12-06T12:00:00");
  const state = createSeedStoreState(now);

  const sevenDaysLedger = filterLedgerRecords(state, "7days", "all", now);
  assert.ok(sevenDaysLedger.length >= 6);

  const chart = getLast7DaysChart(state.bills, state.expenses, now);
  assert.equal(chart.length, 7);
});

test("parseVoiceCommand recognizes sales, profit, low stock, navigation, and stock add commands", () => {
  const now = new Date("2026-12-06T12:00:00");
  const state = createSeedStoreState(now);

  const cmd1 = parseVoiceCommand("Naya product add karo", state, now);
  assert.equal(cmd1.type, "open_add_product");

  const cmd2 = parseVoiceCommand("Mujhe bill banana hai", state, now);
  assert.equal(cmd2.type, "navigate");
  assert.equal(cmd2.targetTab, "billing");

  const cmd3 = parseVoiceCommand("Kaunsa maal khatam hone wala hai?", state, now);
  assert.equal(cmd3.type, "answer");
  assert.ok(cmd3.message.includes("Cotton Shirt"));

  const cmd4 = parseVoiceCommand("10 packet biscuit stock mein jodo", state, now);
  assert.equal(cmd4.type, "add_stock");
  assert.equal(cmd4.qtyDelta, 10);
});
