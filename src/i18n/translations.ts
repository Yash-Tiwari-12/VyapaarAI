import { Language } from "../types";

export interface TranslationBundle {
  brandName: string;
  tagline: string;
  nav: {
    home: string;
    homeSub: string;
    stock: string;
    stockSub: string;
    billing: string;
    billingSub: string;
    hisaab: string;
    hisaabSub: string;
    ai: string;
    aiSub: string;
    aurbhi: string;
    aurbhiSub: string;
    voice: string;
    voiceSub: string;
  };
  home: {
    namaste: string;
    subtitle: string;
    voiceCtaTitle: string;
    voiceCtaSub: string;
    searchPlaceholder: string;
    todaySales: string;
    billsUnit: string;
    todayProfit: string;
    profitNote: string;
    totalProducts: string;
    lowStockTitle: string;
    lowStockSub: string;
    actions: {
      addStock: string;
      addStockSub: string;
      makeBill: string;
      makeBillSub: string;
      photoEntry: string;
      photoEntrySub: string;
      voiceWork: string;
      voiceWorkSub: string;
      todayHisaab: string;
      todayHisaabSub: string;
      askAi: string;
      askAiSub: string;
    };
    lowStockBannerTitle: string;
    lowStockBannerSub: string;
    expiryBannerTitle: string;
    expiryBannerSub: string;
  };
  stock: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filters: {
      all: string;
      low: string;
      out: string;
      expiring: string;
      expired: string;
      deleted: string;
    };
    addNewBtn: string;
    photoBtn: string;
    addStockBtn: string;
    buyPrice: string;
    sellPrice: string;
    statusAvailable: string;
    statusLow: string;
    statusOut: string;
    statusExpired: string;
    statusExpiring: string;
    expiryLabel: string;
    btnAddStock: string;
    btnSell: string;
    btnDetails: string;
    btnEditQty: string;
    emptyTitle: string;
  };
  billing: {
    title: string;
    subtitle: string;
    pastBillsBtn: string;
    searchPlaceholder: string;
    emptyCartTitle: string;
    emptyCartSub: string;
    billTitle: string;
    customerName: string;
    customerPlaceholder: string;
    phone: string;
    discount: string;
    tax: string;
    subtotal: string;
    finalTotal: string;
    howMuchPaid: string;
    fullPaid: string;
    halfPaid: string;
    udhaar: string;
    customPaid: string;
    paymentMethod: string;
    cash: string;
    upi: string;
    createBillBtn: string;
    photoEntryLink: string;
  };
  hisaab: {
    title: string;
    subtitle: string;
    todaySales: string;
    todayExpense: string;
    lenaHai: string;
    lenaHaiSub: string;
    denaHai: string;
    denaHaiSub: string;
    todayProfit: string;
    todayVasooli: string;
    addIncomeBtn: string;
    addExpenseBtn: string;
    ledgerTitle: string;
    periods: {
      today: string;
      days7: string;
      days30: string;
      month: string;
    };
    types: {
      all: string;
      sale: string;
      expense: string;
      vasooli: string;
    };
    emptyLedger: string;
    chart7DaysTitle: string;
    topSellingTitle: string;
    expenseSplitTitle: string;
    udhaarSectionTitle: string;
    recentBillsTitle: string;
    profitFootnote: string;
  };
  ai: {
    title: string;
    subtitle: string;
    voiceOff: string;
    voiceOn: string;
    welcomeTitle: string;
    inputPlaceholder: string;
    prompts: string[];
  };
  aurbhi: {
    title: string;
    subtitle: string;
    tabs: {
      udhaar: string;
      kharcha: string;
      grahak: string;
      supplier: string;
      kanooni: string;
      setting: string;
    };
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  hinglish: {
    brandName: "VyapaarAI",
    tagline: "Aapka Digital Sahayak",
    nav: {
      home: "Home",
      homeSub: "Shuruwat yahan se",
      stock: "Stock",
      stockSub: "Dukaan ka maal",
      billing: "Billing",
      billingSub: "Bill banao",
      hisaab: "Hisaab",
      hisaabSub: "Kamai-kharcha",
      ai: "AI Sahayak",
      aiSub: "Saval puchho",
      aurbhi: "Aur Bhi",
      aurbhiSub: "Baaki sab kuch",
      voice: "Bolkar Kaam Karein",
      voiceSub: "Mic dabao aur bolo — hum samajh jayenge",
    },
    home: {
      namaste: "Namaste",
      subtitle:
        "Aapki dukaan ka pura hisaab ab aapki jeb mein. Neeche ke bade button daba kar shuru karo.",
      voiceCtaTitle: "Bolkar Apni Dukaan Chalayein",
      voiceCtaSub: "Mic dabao aur bolo — hum samajh jayenge",
      searchPlaceholder: "Aapko kya chahiye?",
      todaySales: "Aaj Ki Bikri",
      billsUnit: "bills",
      todayProfit: "Aaj Ka Anumanit Munafa",
      profitNote: "Munafa anumanit hai — kharid price aur bikri price ke farak se",
      totalProducts: "Kul Products",
      lowStockTitle: "Maal Khatam Hone Wala Hai",
      lowStockSub: "Products kam hain",
      actions: {
        addStock: "Maal Jodo",
        addStockSub: "Naya maal stock mein daalo",
        makeBill: "Bill Banao",
        makeBillSub: "Grahak ka bill banao",
        photoEntry: "Bill Ki Photo Se Entry",
        photoEntrySub: "Supplier bill ki photo kheecho",
        voiceWork: "Bolkar Kaam Karein",
        voiceWorkSub: "Bolo aur kaam karwao",
        todayHisaab: "Aaj Ka Hisaab",
        todayHisaabSub: "Aaj ki puri jankari",
        askAi: "AI Se Madad Lein",
        askAiSub: "Apne Digital Sahayak se puchho",
      },
      lowStockBannerTitle: "Maal Khatam Hone Wala Hai",
      lowStockBannerSub: "Yeh maal jaldi jodna — dukaan mein khatam hone wala hai",
      expiryBannerTitle: "Expiry Nikal Gayi",
      expiryBannerSub: "Yeh maal jaldi bech do ya hata do",
    },
    stock: {
      title: "Dukaan Ka Maal",
      subtitle: "Kitna maal bacha hai, ek nazar mein",
      searchPlaceholder: "Product dhundo...",
      filters: {
        all: "Sab Maal",
        low: "Kam Maal",
        out: "Khatam Maal",
        expiring: "Expiry Paas",
        expired: "Expired",
        deleted: "Hataaye Products",
      },
      addNewBtn: "Naya Product Jodein",
      photoBtn: "Bill Ki Photo Se Jodein",
      addStockBtn: "Maal Jodo",
      buyPrice: "Kharid Price",
      sellPrice: "Bikri Price",
      statusAvailable: "Stock Available",
      statusLow: "Stock Kam Hai",
      statusOut: "Maal Khatam Hai",
      statusExpired: "Expiry Nikal Gayi",
      statusExpiring: "Expiry Paas Hai",
      expiryLabel: "Expiry Date (kharab hone ki tareekh)",
      btnAddStock: "Maal Jodo",
      btnSell: "Maal Becho",
      btnDetails: "Details Dekhein",
      btnEditQty: "Quantity Badlein",
      emptyTitle: "Koi product nahi mila",
    },
    billing: {
      title: "Naya Bill",
      subtitle: "Purane kagaz ke bill jaisa — par aasaan",
      pastBillsBtn: "Purane Bill",
      searchPlaceholder: "Product dhundo aur jodo...",
      emptyCartTitle: "Bill khali hai",
      emptyCartSub: "Upar se product dhundo aur jodo",
      billTitle: "Bill",
      customerName: "Grahak ka Naam",
      customerPlaceholder: "Aam Grahak (bina naam)",
      phone: "Phone Number",
      discount: "Discount ₹",
      tax: "Tax %",
      subtotal: "Kul Jod",
      finalTotal: "Kul Raqm",
      howMuchPaid: "Kitna Paisa Mila?",
      fullPaid: "Poore Paise",
      halfPaid: "Chuka Diya ½",
      udhaar: "Udhaar (Baaki)",
      customPaid: "Aadha / Jitna",
      paymentMethod: "Payment kaise mila?",
      cash: "Cash",
      upi: "UPI / PhonePe",
      createBillBtn: "Bill Banayein",
      photoEntryLink: "Bill Ki Photo Se Jodein",
    },
    hisaab: {
      title: "Hisaab Kitaab",
      subtitle: "Dukaan ka pura hisaab, aasaan bhasha mein",
      todaySales: "Aaj Ki Bikri",
      todayExpense: "Aaj Ka Kharcha",
      lenaHai: "Lena Hai",
      lenaHaiSub: "Grahak se lena hai",
      denaHai: "Dena Hai",
      denaHaiSub: "Supplier ko dena hai",
      todayProfit: "Aaj Ka Anumanit Munafa",
      todayVasooli: "Aaj Paisa Mila",
      addIncomeBtn: "Kamai Jodein",
      addExpenseBtn: "Kharcha Jodein",
      ledgerTitle: "Paise ka Record",
      periods: {
        today: "Aaj",
        days7: "7 Din",
        days30: "30 Din",
        month: "Is Mahine",
      },
      types: {
        all: "Sab",
        sale: "Bikri",
        expense: "Kharcha",
        vasooli: "Vasooli",
      },
      emptyLedger: "Is daur mein kuch nahi hua",
      chart7DaysTitle: "Pichle 7 Din Ki Bikri",
      topSellingTitle: "Sabse Zyada Bikne Wale",
      expenseSplitTitle: "Kharche Ka Bantwara",
      udhaarSectionTitle: "Udhaar / Baaki Payment",
      recentBillsTitle: "Abhi Ke Bill",
      profitFootnote: "Munafa anumanit hai — kharid price aur bikri price ke farak se",
    },
    ai: {
      title: "Aapka Digital Sahayak",
      subtitle: "Main sirf aapke dukaan ke asli record se batata hoon. Koi andaza nahi lagata.",
      voiceOff: "Awaaz Band",
      voiceOn: "Awaaz Chalu",
      welcomeTitle: "Namaste! Main aapka sahayak hoon. Aap puchh sakte ho:",
      inputPlaceholder: "Saval likho... jaise 'kaunsa maal kam hai?'",
      prompts: [
        "Sabse zyada kya bikta hai?",
        "Kaunsa maal jodna chahiye?",
        "Is hafte kitna kharcha hua?",
        "Kis grahak ka paisa baaki hai?",
        "Is mahine ki bikri pichle mahine se kaisi hai?",
      ],
    },
    aurbhi: {
      title: "Aur Bhi Zaroori Cheezein",
      subtitle: "Udhaar, kharcha, kagaz-patra aur setting",
      tabs: {
        udhaar: "Udhaar",
        kharcha: "Kharcha",
        grahak: "Grahak",
        supplier: "Supplier",
        kanooni: "Kanooni Sahayata",
        setting: "Setting",
      },
    },
  },
  hindi: {
    brandName: "व्यापारAI",
    tagline: "आपका डिजिटल सहायक",
    nav: {
      home: "होम",
      homeSub: "शुरुआत यहाँ से",
      stock: "स्टॉक",
      stockSub: "दुकान का माल",
      billing: "बिलिंग",
      billingSub: "बिल बनाओ",
      hisaab: "हिसाब",
      hisaabSub: "कमाई-खर्चा",
      ai: "AI सहायक",
      aiSub: "सवाल पूछो",
      aurbhi: "और भी",
      aurbhiSub: "बाकी सब कुछ",
      voice: "बोलकर काम करें",
      voiceSub: "माइक दबाओ और बोलो — हम समझ जाएंगे",
    },
    home: {
      namaste: "नमस्ते",
      subtitle:
        "आपकी दुकान का पूरा हिसाब अब आपकी जेब में। नीचे के बड़े बटन दबा कर शुरू करें।",
      voiceCtaTitle: "बोलकर अपनी दुकान चलाएं",
      voiceCtaSub: "माइक दबाओ और बोलो — हम समझ जाएंगे",
      searchPlaceholder: "आपको क्या चाहिए?",
      todaySales: "आज की बिक्री",
      billsUnit: "बिल",
      todayProfit: "आज का अनुमानित मुनाफा",
      profitNote: "मुनाफा अनुमानित है — खरीद और बिक्री कीमत के अंतर से",
      totalProducts: "कुल उत्पाद",
      lowStockTitle: "माल खत्म होने वाला है",
      lowStockSub: "उत्पाद कम हैं",
      actions: {
        addStock: "माल जोड़ो",
        addStockSub: "नया माल स्टॉक में डालें",
        makeBill: "बिल बनाओ",
        makeBillSub: "ग्राहक का बिल बनाएं",
        photoEntry: "बिल की फोटो से एंट्री",
        photoEntrySub: "सप्लायर बिल की फोटो खींचें",
        voiceWork: "बोलकर काम करें",
        voiceWorkSub: "बोलें और काम करवाएं",
        todayHisaab: "आज का हिसाब",
        todayHisaabSub: "आज की पूरी जानकारी",
        askAi: "AI से मदद लें",
        askAiSub: "अपने डिजिटल सहायक से पूछें",
      },
      lowStockBannerTitle: "माल खत्म होने वाला है",
      lowStockBannerSub: "यह माल जल्दी जोड़ें — दुकान में खत्म होने वाला है",
      expiryBannerTitle: "एक्सपायरी निकल गई",
      expiryBannerSub: "यह माल जल्दी बेच दें या हटा दें",
    },
    stock: {
      title: "दुकान का माल",
      subtitle: "कितना माल बचा है, एक नज़र में",
      searchPlaceholder: "प्रोडक्ट ढूंढो...",
      filters: {
        all: "सब माल",
        low: "कम माल",
        out: "खत्म माल",
        expiring: "एक्सपायरी पास",
        expired: "एक्सपायर्ड",
        deleted: "हटाए प्रोडक्ट",
      },
      addNewBtn: "नया प्रोडक्ट जोड़ें",
      photoBtn: "बिल की फोटो से जोड़ें",
      addStockBtn: "माल जोड़ो",
      buyPrice: "खरीद कीमत",
      sellPrice: "बिक्री कीमत",
      statusAvailable: "स्टॉक उपलब्ध",
      statusLow: "स्टॉक कम है",
      statusOut: "माल खत्म है",
      statusExpired: "एक्सपायरी निकल गई",
      statusExpiring: "एक्सपायरी पास है",
      expiryLabel: "एक्सपायरी तारीख",
      btnAddStock: "माल जोड़ो",
      btnSell: "माल बेचो",
      btnDetails: "विवरण देखें",
      btnEditQty: "मात्रा बदलें",
      emptyTitle: "कोई प्रोडक्ट नहीं मिला",
    },
    billing: {
      title: "नया बिल",
      subtitle: "पुराने कागज़ के बिल जैसा — पर आसान",
      pastBillsBtn: "पुराने बिल",
      searchPlaceholder: "प्रोडक्ट ढूंढो और जोड़ो...",
      emptyCartTitle: "बिल खाली है",
      emptyCartSub: "ऊपर से प्रोडक्ट ढूंढो और जोड़ो",
      billTitle: "बिल",
      customerName: "ग्राहक का नाम",
      customerPlaceholder: "आम ग्राहक (बिना नाम)",
      phone: "फोन नंबर",
      discount: "छूट ₹",
      tax: "टैक्स %",
      subtotal: "कुल जोड़",
      finalTotal: "कुल रकम",
      howMuchPaid: "कितना पैसा मिला?",
      fullPaid: "पूरे पैसे",
      halfPaid: "आधा दिया ½",
      udhaar: "उधार (बाकी)",
      customPaid: "जितना मिला",
      paymentMethod: "पेमेंट कैसे मिला?",
      cash: "नकद (Cash)",
      upi: "UPI / PhonePe",
      createBillBtn: "बिल बनाएं",
      photoEntryLink: "बिल की फोटो से जोड़ें",
    },
    hisaab: {
      title: "हिसाब किताब",
      subtitle: "दुकान का पूरा हिसाब, आसान भाषा में",
      todaySales: "आज की बिक्री",
      todayExpense: "आज का खर्चा",
      lenaHai: "लेना है",
      lenaHaiSub: "ग्राहक से लेना है",
      denaHai: "देना है",
      denaHaiSub: "सप्लायर को देना है",
      todayProfit: "आज का अनुमानित मुनाफा",
      todayVasooli: "आज पैसा मिला",
      addIncomeBtn: "कमाई जोड़ें",
      addExpenseBtn: "खर्चा जोड़ें",
      ledgerTitle: "पैसे का रिकॉर्ड",
      periods: {
        today: "आज",
        days7: "7 दिन",
        days30: "30 दिन",
        month: "इस महीने",
      },
      types: {
        all: "सब",
        sale: "बिक्री",
        expense: "खर्चा",
        vasooli: "वसूली",
      },
      emptyLedger: "इस दौर में कुछ नहीं हुआ",
      chart7DaysTitle: "पिछले 7 दिन की बिक्री",
      topSellingTitle: "सबसे ज़्यादा बिकने वाले",
      expenseSplitTitle: "खर्चे का बंटवारा",
      udhaarSectionTitle: "उधार / बाकी पेमेंट",
      recentBillsTitle: "अभी के बिल",
      profitFootnote: "मुनाफा अनुमानित है — खरीद और बिक्री कीमत के अंतर से",
    },
    ai: {
      title: "आपका डिजिटल सहायक",
      subtitle: "मैं सिर्फ आपकी दुकान के असली रिकॉर्ड से बताता हूँ। कोई अंदाज़ा नहीं लगाता।",
      voiceOff: "आवाज़ बंद",
      voiceOn: "आवाज़ चालू",
      welcomeTitle: "नमस्ते! मैं आपका सहायक हूँ। आप पूछ सकते हैं:",
      inputPlaceholder: "सवाल लिखें... जैसे 'कौनसा माल कम है?'",
      prompts: [
        "सबसे ज़्यादा क्या बिकता है?",
        "कौनसा माल जोड़ना चाहिए?",
        "इस हफ्ते कितना खर्चा हुआ?",
        "किस ग्राहक का पैसा बाकी है?",
        "इस महीने की बिक्री पिछले महीने से कैसी है?",
      ],
    },
    aurbhi: {
      title: "और भी ज़रूरी चीज़ें",
      subtitle: "उधार, खर्चा, कागज़-पत्र और सेटिंग",
      tabs: {
        udhaar: "उधार",
        kharcha: "खर्चा",
        grahak: "ग्राहक",
        supplier: "सप्लायर",
        kanooni: "कानूनी सहायता",
        setting: "सेटिंग",
      },
    },
  },
  english: {
    brandName: "VyapaarAI",
    tagline: "Your Digital Assistant",
    nav: {
      home: "Home",
      homeSub: "Start here",
      stock: "Stock",
      stockSub: "Shop inventory",
      billing: "Billing",
      billingSub: "Create invoice",
      hisaab: "Ledger",
      hisaabSub: "Income & expense",
      ai: "AI Assistant",
      aiSub: "Ask questions",
      aurbhi: "More",
      aurbhiSub: "Everything else",
      voice: "Voice Commands",
      voiceSub: "Tap mic & speak — we'll handle it",
    },
    home: {
      namaste: "Namaste",
      subtitle:
        "Your entire shop ledger is now in your pocket. Tap the quick actions below to get started.",
      voiceCtaTitle: "Run Your Shop By Voice",
      voiceCtaSub: "Tap mic and speak — we'll understand",
      searchPlaceholder: "What do you need?",
      todaySales: "Today's Sales",
      billsUnit: "bills",
      todayProfit: "Today's Est. Profit",
      profitNote: "Estimated from purchase price and selling price margin",
      totalProducts: "Total Products",
      lowStockTitle: "Low Stock Alerts",
      lowStockSub: "Items running low",
      actions: {
        addStock: "Add Stock",
        addStockSub: "Add new items to inventory",
        makeBill: "Create Bill",
        makeBillSub: "Generate customer invoice",
        photoEntry: "Bill Photo Entry",
        photoEntrySub: "Scan supplier bill photo",
        voiceWork: "Voice Commands",
        voiceWorkSub: "Speak to get tasks done",
        todayHisaab: "Today's Ledger",
        todayHisaabSub: "Full summary of today",
        askAi: "Ask AI Sahayak",
        askAiSub: "Consult your digital assistant",
      },
      lowStockBannerTitle: "Low Stock Alerts",
      lowStockBannerSub: "Restock these items soon — running low in shop",
      expiryBannerTitle: "Expired Items",
      expiryBannerSub: "Clear or remove these expired products quickly",
    },
    stock: {
      title: "Shop Inventory",
      subtitle: "Track remaining stock at a glance",
      searchPlaceholder: "Search products...",
      filters: {
        all: "All Stock",
        low: "Low Stock",
        out: "Out of Stock",
        expiring: "Expiring Soon",
        expired: "Expired",
        deleted: "Deleted Items",
      },
      addNewBtn: "Add New Product",
      photoBtn: "Add From Bill Photo",
      addStockBtn: "Add Stock",
      buyPrice: "Purchase Price",
      sellPrice: "Selling Price",
      statusAvailable: "In Stock",
      statusLow: "Low Stock",
      statusOut: "Out of Stock",
      statusExpired: "Expired",
      statusExpiring: "Expiring Soon",
      expiryLabel: "Expiry Date",
      btnAddStock: "Add Stock",
      btnSell: "Sell Item",
      btnDetails: "View Details",
      btnEditQty: "Edit Qty",
      emptyTitle: "No products found",
    },
    billing: {
      title: "New Bill",
      subtitle: "Simple like paper bills — fast & digital",
      pastBillsBtn: "Past Bills",
      searchPlaceholder: "Search and add product...",
      emptyCartTitle: "Bill is empty",
      emptyCartSub: "Search and add products from above",
      billTitle: "Invoice",
      customerName: "Customer Name",
      customerPlaceholder: "Walk-in Customer",
      phone: "Phone Number",
      discount: "Discount ₹",
      tax: "Tax %",
      subtotal: "Subtotal",
      finalTotal: "Final Amount",
      howMuchPaid: "Amount Received?",
      fullPaid: "Full Paid",
      halfPaid: "Half Paid ½",
      udhaar: "Credit (Udhaar)",
      customPaid: "Custom Paid",
      paymentMethod: "Payment Mode?",
      cash: "Cash",
      upi: "UPI / PhonePe",
      createBillBtn: "Generate Bill",
      photoEntryLink: "Add From Bill Photo",
    },
    hisaab: {
      title: "Hisaab Ledger",
      subtitle: "Complete shop finances in simple terms",
      todaySales: "Today's Sales",
      todayExpense: "Today's Expenses",
      lenaHai: "Receivable",
      lenaHaiSub: "To collect from customers",
      denaHai: "Payable",
      denaHaiSub: "To pay suppliers",
      todayProfit: "Today's Est. Profit",
      todayVasooli: "Collected Today",
      addIncomeBtn: "Add Income",
      addExpenseBtn: "Add Expense",
      ledgerTitle: "Money Ledger",
      periods: {
        today: "Today",
        days7: "7 Days",
        days30: "30 Days",
        month: "This Month",
      },
      types: {
        all: "All",
        sale: "Sales",
        expense: "Expenses",
        vasooli: "Collections",
      },
      emptyLedger: "No transactions in this period",
      chart7DaysTitle: "Last 7 Days Sales",
      topSellingTitle: "Top Selling Products",
      expenseSplitTitle: "Expense Breakdown",
      udhaarSectionTitle: "Pending Credit (Udhaar)",
      recentBillsTitle: "Recent Bills",
      profitFootnote: "Profit is estimated from purchase and selling price margin",
    },
    ai: {
      title: "Your Digital Sahayak",
      subtitle: "I answer strictly from your actual shop records — no guesswork.",
      voiceOff: "Voice Off",
      voiceOn: "Voice On",
      welcomeTitle: "Namaste! I'm your shop assistant. You can ask:",
      inputPlaceholder: "Type a question... e.g. 'which items are low?'",
      prompts: [
        "What are my top selling items?",
        "Which products should I restock?",
        "How much did I spend this week?",
        "Which customers have pending credit?",
        "How are sales this month?",
      ],
    },
    aurbhi: {
      title: "More Business Tools",
      subtitle: "Credit book, expenses, compliance & settings",
      tabs: {
        udhaar: "Udhaar",
        kharcha: "Expenses",
        grahak: "Customers",
        supplier: "Suppliers",
        kanooni: "Legal Help",
        setting: "Settings",
      },
    },
  },
};
