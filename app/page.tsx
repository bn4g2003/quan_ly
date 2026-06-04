"use client";

import React, { useState } from "react";
import { StoreProvider, useAppStore } from "@/lib/store";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { OverviewTab } from "@/components/dashboard/OverviewTab";
import { InventoryTab } from "@/components/dashboard/InventoryTab";
import { OperationsTab } from "@/components/dashboard/OperationsTab";
import { RecipesTab } from "@/components/dashboard/RecipesTab";
import { StaffTab } from "@/components/dashboard/StaffTab";
import { FinanceTab } from "@/components/dashboard/FinanceTab";
import { SettingsTab } from "@/components/dashboard/SettingsTab";

function DashboardContent() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { activeTab } = useAppStore();

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return <OverviewTab />;
      case "inventory":
        return <InventoryTab />;
      case "operations":
        return <OperationsTab />;
      case "recipes":
        return <RecipesTab />;
      case "staff":
        return <StaffTab />;
      case "finance":
        return <FinanceTab />;
      case "settings":
        return <SettingsTab />;
      default:
        return <OverviewTab />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 font-sans text-slate-900 dark:bg-gray-950 dark:text-slate-100">
      {/* Collapsible Responsive Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Right Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header Control Panel */}
        <Header onOpenSidebar={() => setIsSidebarOpen(true)} />

        {/* Scrollable Tab Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-12 focus:outline-hidden">
          <div className="mx-auto max-w-7xl">
            {renderTabContent()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <StoreProvider>
      <DashboardContent />
    </StoreProvider>
  );
}
