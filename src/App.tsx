import React from "react";
import { StoreProvider, useStore } from "./context/StoreContext";
import { Sidebar } from "./components/Sidebar";
import { MobileNav } from "./components/MobileNav";
import { HomeView } from "./components/HomeView";
import { StockView } from "./components/StockView";
import { BillingView } from "./components/BillingView";
import { HisaabView } from "./components/HisaabView";
import { AiSahayakView } from "./components/AiSahayakView";
import { AurBhiView } from "./components/AurBhiView";
import { ProductModal } from "./components/ProductModal";
import { BillPhotoModal } from "./components/BillPhotoModal";
import { VoiceAssistantModal } from "./components/VoiceAssistantModal";
import { ToastContainer } from "./components/ToastContainer";

function VyapaarShell() {
  const { activeTab, showAddProductModal, setShowAddProductModal } = useStore();

  return (
    <div className="min-h-screen bg-[#EFE9E1] text-[#322D29]">
      <Sidebar />
      <MobileNav />

      <div className="md:pl-64 pb-24 md:pb-8">
        <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          {activeTab === "home" && <HomeView />}
          {activeTab === "stock" && <StockView />}
          {activeTab === "billing" && <BillingView />}
          {activeTab === "hisaab" && <HisaabView />}
          {activeTab === "ai" && <AiSahayakView />}
          {activeTab === "aurbhi" && <AurBhiView />}
        </main>
      </div>

      <ProductModal
        open={showAddProductModal}
        onClose={() => setShowAddProductModal(false)}
      />
      <BillPhotoModal />
      <VoiceAssistantModal />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <VyapaarShell />
    </StoreProvider>
  );
}
