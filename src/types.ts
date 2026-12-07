export type Language = "hinglish" | "hindi" | "english";

export type NavTab =
  | "home"
  | "stock"
  | "billing"
  | "hisaab"
  | "ai"
  | "aurbhi";

export type AurBhiTab =
  | "udhaar"
  | "kharcha"
  | "grahak"
  | "supplier"
  | "kanooni"
  | "setting";

export type StockFilter =
  | "all"
  | "low"
  | "out"
  | "expiring"
  | "expired"
  | "deleted";

export type TimePeriod = "today" | "7days" | "30days" | "month";
export type LedgerTypeFilter = "all" | "sale" | "expense" | "vasooli";

export interface Product {
  id: string;
  name: string;
  emoji: string;
  category: string;
  unit: string;
  purchasePrice: number;
  sellingPrice: number;
  quantity: number;
  minStock: number;
  expiryDate?: string; // YYYY-MM-DD
  deleted?: boolean;
  createdAt: string;
}

export interface BillItem {
  productId: string;
  name: string;
  emoji: string;
  unit: string;
  quantity: number;
  purchasePrice: number;
  sellingPrice: number;
}

export type PaymentStatus = "paid" | "partial" | "udhaar";
export type PaymentMethod = "cash" | "upi";

export interface Bill {
  id: string;
  billNumber: string;
  customerName: string;
  customerPhone?: string;
  items: BillItem[];
  subtotal: number;
  discount: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
  paidAmount: number;
  dueAmount: number;
  estimatedProfit: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  createdAt: string; // ISO string
}

export type ExpenseCategory =
  | "Gaadi Kiraya"
  | "Bijli"
  | "Dukaan Rent"
  | "Tan khwah"
  | "Maal Kharid"
  | "Aur Kharcha";

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  emoji: string;
  amount: number;
  notes?: string;
  createdAt: string;
}

export interface IncomeEntry {
  id: string;
  title: string;
  amount: number;
  notes?: string;
  createdAt: string;
}

export interface VasooliRecord {
  id: string;
  billId: string;
  customerName: string;
  amount: number;
  method: PaymentMethod;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  notes?: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone?: string;
  category?: string;
  dueAmount: number;
  billsCount: number;
  createdAt: string;
}

export interface ShopDocument {
  id: string;
  title: string;
  shortLabel: string;
  emoji: string;
  expiryDate?: string;
  feeText?: string;
  summary: string;
  createdAt: string;
}

export interface ShopSettings {
  shopName: string;
  ownerName: string;
  defaultTaxPercent: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: string;
}

export interface StoreState {
  language: Language;
  settings: ShopSettings;
  products: Product[];
  bills: Bill[];
  expenses: Expense[];
  extraIncomes: IncomeEntry[];
  vasoolis: VasooliRecord[];
  customers: Customer[];
  suppliers: Supplier[];
  documents: ShopDocument[];
  chatHistory: ChatMessage[];
}

export interface ExtractedBillItem {
  name: string;
  category: string;
  unit: string;
  quantity: number;
  purchasePrice: number;
  sellingPrice: number;
}

export interface VoiceCommandAction {
  type:
    | "navigate"
    | "open_add_product"
    | "open_photo_entry"
    | "add_stock"
    | "answer"
    | "ask_ai";
  targetTab?: NavTab;
  targetAurBhiTab?: AurBhiTab;
  productName?: string;
  qtyDelta?: number;
  message: string;
}
