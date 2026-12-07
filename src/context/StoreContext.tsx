import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  AurBhiTab,
  Bill,
  ChatMessage,
  Customer,
  Expense,
  IncomeEntry,
  Language,
  NavTab,
  Product,
  ShopDocument,
  ShopSettings,
  StockFilter,
  StoreState,
  Supplier,
} from "../types";
import { createSeedStoreState } from "../data/seedData";
import { TRANSLATIONS, TranslationBundle } from "../i18n/translations";
import { computeDashboardMetrics } from "../utils/storeLogic";

const STORAGE_KEY = "vyapaar_ai_store_v1";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  text: string;
}

interface StoreContextValue {
  state: StoreState;
  t: TranslationBundle;
  metrics: ReturnType<typeof computeDashboardMetrics>;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  aurBhiTab: AurBhiTab;
  setAurBhiTab: (tab: AurBhiTab) => void;
  stockFilter: StockFilter;
  setStockFilter: (filter: StockFilter) => void;
  showAddProductModal: boolean;
  setShowAddProductModal: (open: boolean) => void;
  showPhotoEntryModal: boolean;
  setShowPhotoEntryModal: (open: boolean) => void;
  showVoiceModal: boolean;
  setShowVoiceModal: (open: boolean) => void;
  preselectedBillProductId: string | null;
  setPreselectedBillProductId: (id: string | null) => void;
  toasts: ToastMessage[];
  notify: (text: string, type?: ToastMessage["type"]) => void;
  setLanguage: (lang: Language) => void;
  updateSettings: (settings: ShopSettings) => void;
  addProduct: (product: Omit<Product, "id" | "createdAt">) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  adjustStock: (id: string, delta: number) => void;
  deleteProduct: (id: string) => void;
  restoreProduct: (id: string) => void;
  createBill: (bill: Omit<Bill, "id" | "billNumber" | "createdAt">) => Bill;
  settleUdhaarBill: (billId: string, amountPaid?: number, method?: "cash" | "upi") => void;
  addExpense: (expense: Omit<Expense, "id" | "createdAt">) => void;
  deleteExpense: (id: string) => void;
  addExtraIncome: (income: Omit<IncomeEntry, "id" | "createdAt">) => void;
  addCustomer: (customer: Omit<Customer, "id" | "createdAt">) => Customer;
  addSupplier: (supplier: Omit<Supplier, "id" | "createdAt">) => Supplier;
  addSupplierPurchase: (supplierId: string, amount: number) => void;
  paySupplierDue: (supplierId: string, amount: number) => void;
  addDocument: (doc: Omit<ShopDocument, "id" | "createdAt">) => void;
  appendChatMessage: (role: "user" | "assistant", text: string) => void;
  clearChatHistory: () => void;
  resetStoreData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadInitialState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoreState;
      if (parsed && Array.isArray(parsed.products) && parsed.settings) {
        return {
          ...createSeedStoreState(),
          ...parsed,
        };
      }
    }
  } catch {
    // Fallback to seed state if storage is unreadable
  }
  return createSeedStoreState();
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(() => loadInitialState());
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [aurBhiTab, setAurBhiTab] = useState<AurBhiTab>("udhaar");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showPhotoEntryModal, setShowPhotoEntryModal] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [preselectedBillProductId, setPreselectedBillProductId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const notify = (text: string, type: ToastMessage["type"] = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2500);
  };

  const t = TRANSLATIONS[state.language] || TRANSLATIONS.hinglish;
  const metrics = useMemo(() => computeDashboardMetrics(state), [state]);

  const setLanguage = (language: Language) => {
    setState((prev) => ({ ...prev, language }));
  };

  const updateSettings = (settings: ShopSettings) => {
    setState((prev) => ({ ...prev, settings }));
  };

  const addProduct = (product: Omit<Product, "id" | "createdAt">): Product => {
    const created: Product = {
      ...product,
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      products: [created, ...prev.products],
    }));
    return created;
  };

  const updateProduct = (id: string, patch: Partial<Product>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const adjustStock = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, quantity: Math.max(0, p.quantity + delta) } : p
      ),
    }));
  };

  const deleteProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, deleted: true } : p
      ),
    }));
  };

  const restoreProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, deleted: false } : p
      ),
    }));
  };

  const createBill = (
    billInput: Omit<Bill, "id" | "billNumber" | "createdAt">
  ): Bill => {
    const nextNum = 101 + state.bills.length;
    const created: Bill = {
      ...billInput,
      id: `b-${Date.now()}`,
      billNumber: `BILL-${nextNum}`,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => {
      // Automatically deduct sold quantities from inventory
      const updatedProducts = prev.products.map((prod) => {
        const soldItem = billInput.items.find((i) => i.productId === prod.id);
        if (!soldItem) return prod;
        return {
          ...prod,
          quantity: Math.max(0, prod.quantity - soldItem.quantity),
        };
      });

      // Add customer if named and not already present
      const cleanName = billInput.customerName.trim();
      const isGeneric =
        !cleanName ||
        cleanName.toLowerCase().includes("aam grahak") ||
        cleanName.toLowerCase().includes("walk-in");
      const exists = prev.customers.some(
        (c) => c.name.toLowerCase() === cleanName.toLowerCase()
      );
      const updatedCustomers =
        !isGeneric && !exists
          ? [
              {
                id: `c-${Date.now()}`,
                name: cleanName,
                phone: billInput.customerPhone?.trim() || undefined,
                createdAt: new Date().toISOString(),
              },
              ...prev.customers,
            ]
          : prev.customers;

      return {
        ...prev,
        products: updatedProducts,
        bills: [created, ...prev.bills],
        customers: updatedCustomers,
      };
    });

    return created;
  };

  const settleUdhaarBill = (
    billId: string,
    amountPaid?: number,
    method: "cash" | "upi" = "cash"
  ) => {
    setState((prev) => {
      const target = prev.bills.find((b) => b.id === billId);
      if (!target || target.dueAmount <= 0) return prev;
      const payAmt = Math.min(
        target.dueAmount,
        amountPaid && amountPaid > 0 ? amountPaid : target.dueAmount
      );
      const newDue = Math.max(0, target.dueAmount - payAmt);
      const newPaid = target.paidAmount + payAmt;

      const updatedBills = prev.bills.map((b) =>
        b.id === billId
          ? {
              ...b,
              paidAmount: newPaid,
              dueAmount: newDue,
              paymentStatus: newDue === 0 ? ("paid" as const) : ("partial" as const),
            }
          : b
      );

      const newVasooli = {
        id: `v-${Date.now()}`,
        billId: target.id,
        customerName: target.customerName,
        amount: payAmt,
        method,
        createdAt: new Date().toISOString(),
      };

      return {
        ...prev,
        bills: updatedBills,
        vasoolis: [newVasooli, ...prev.vasoolis],
      };
    });
  };

  const addExpense = (expense: Omit<Expense, "id" | "createdAt">) => {
    const created: Expense = {
      ...expense,
      id: `e-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, expenses: [created, ...prev.expenses] }));
  };

  const deleteExpense = (id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  };

  const addExtraIncome = (income: Omit<IncomeEntry, "id" | "createdAt">) => {
    const created: IncomeEntry = {
      ...income,
      id: `inc-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      extraIncomes: [created, ...prev.extraIncomes],
    }));
  };

  const addCustomer = (customer: Omit<Customer, "id" | "createdAt">): Customer => {
    const created: Customer = {
      ...customer,
      id: `c-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, customers: [created, ...prev.customers] }));
    return created;
  };

  const addSupplier = (supplier: Omit<Supplier, "id" | "createdAt">): Supplier => {
    const created: Supplier = {
      ...supplier,
      id: `s-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, suppliers: [created, ...prev.suppliers] }));
    return created;
  };

  const addSupplierPurchase = (supplierId: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId
          ? {
              ...s,
              dueAmount: s.dueAmount + Math.max(0, amount),
              billsCount: s.billsCount + 1,
            }
          : s
      ),
    }));
  };

  const paySupplierDue = (supplierId: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId
          ? { ...s, dueAmount: Math.max(0, s.dueAmount - Math.max(0, amount)) }
          : s
      ),
    }));
  };

  const addDocument = (doc: Omit<ShopDocument, "id" | "createdAt">) => {
    const created: ShopDocument = {
      ...doc,
      id: `d-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, documents: [created, ...prev.documents] }));
  };

  const appendChatMessage = (role: "user" | "assistant", text: string) => {
    const msg: ChatMessage = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      role,
      text,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      chatHistory: [...prev.chatHistory, msg],
    }));
  };

  const clearChatHistory = () => {
    setState((prev) => ({ ...prev, chatHistory: [] }));
  };

  const resetStoreData = () => {
    setState((prev) => ({
      ...createSeedStoreState(),
      language: prev.language,
      settings: prev.settings,
      products: [],
      bills: [],
      expenses: [],
      extraIncomes: [],
      vasoolis: [],
      customers: [],
      suppliers: [],
      chatHistory: [],
    }));
  };

  return (
    <StoreContext.Provider
      value={{
        state,
        t,
        metrics,
        activeTab,
        setActiveTab,
        aurBhiTab,
        setAurBhiTab,
        stockFilter,
        setStockFilter,
        showAddProductModal,
        setShowAddProductModal,
        showPhotoEntryModal,
        setShowPhotoEntryModal,
        showVoiceModal,
        setShowVoiceModal,
        preselectedBillProductId,
        setPreselectedBillProductId,
        toasts,
        notify,
        setLanguage,
        updateSettings,
        addProduct,
        updateProduct,
        adjustStock,
        deleteProduct,
        restoreProduct,
        createBill,
        settleUdhaarBill,
        addExpense,
        deleteExpense,
        addExtraIncome,
        addCustomer,
        addSupplier,
        addSupplierPurchase,
        paySupplierDue,
        addDocument,
        appendChatMessage,
        clearChatHistory,
        resetStoreData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return ctx;
}
