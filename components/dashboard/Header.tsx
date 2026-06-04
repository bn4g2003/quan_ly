"use client";

import React, { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Menu, RefreshCw, Bell, Shield, ChevronDown, Check, AlertTriangle } from "lucide-react";

interface HeaderProps {
  onOpenSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSidebar }) => {
  const {
    currentBranch,
    setCurrentBranch,
    currentRole,
    currentUser,
    setCurrentUser,
    staffList,
    isLoading,
    items,
    expirationItems,
    setActiveTab,
    setOpenItemLogModalId
  } = useAppStore();

  const [showUserDropdown, setShowUserDropdown] = useState(false);

  // Count items below safety stock
  const lowStockCount = items.filter(
    (item) => item.currentStock <= item.safetyStock
  ).length;

  // Count expired or warning items
  const alertExpCount = expirationItems.filter(
    (exp) => exp.status === "warning" || exp.status === "expired"
  ).length;

  const totalNotifications = lowStockCount + alertExpCount;

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-gray-900/80 px-6 backdrop-blur-md">
      {/* Left: Hamburger menu (tablet/mobile only) & Branch selector */}
      <div className="flex items-center gap-4">
        <button
          onClick={onOpenSidebar}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden dark:text-slate-400 dark:hover:bg-gray-800 dark:hover:text-white"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Branch Selector */}
        <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-gray-800/60 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Chi nhánh:</span>
          <select
            value={currentBranch}
            onChange={(e) => setCurrentBranch(e.target.value)}
            className="text-sm font-bold text-slate-800 dark:text-white bg-transparent border-none outline-none cursor-pointer pr-1"
          >
            <option value="Quận 1" className="dark:bg-gray-900">Quận 1 (Trung tâm)</option>
            <option value="Quận 3" className="dark:bg-gray-900">Quận 3</option>
            <option value="Thủ Đức" className="dark:bg-gray-900">Thủ Đức</option>
          </select>
        </div>
      </div>

      {/* Right: Notification Alerts, API Sync Indicator, User Switcher */}
      <div className="flex items-center gap-3 md:gap-4">
        {/* API Loader Spinner */}
        <div className="flex items-center gap-1">
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              isLoading
                ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                : "bg-slate-50 text-slate-500 dark:bg-gray-800/40 dark:text-slate-400"
            }`}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-amber-600" : ""}`} />
            <span className="hidden sm:inline">{isLoading ? "Đang đồng bộ..." : "Đã đồng bộ"}</span>
          </div>
        </div>

        {/* Notifications Alert Icon */}
        <div className="relative group">
          <button className="relative rounded-xl border border-slate-200 dark:border-slate-800 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-gray-800 dark:hover:text-white transition-colors">
            <Bell className="h-4 w-4" />
            {totalNotifications > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-xs">
                {totalNotifications}
              </span>
            )}
          </button>

          {/* Quick Notifications Popover */}
          <div className="absolute right-0 mt-2 hidden group-hover:block w-72 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-4 shadow-xl text-xs z-50">
            <h4 className="font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 mb-2 flex items-center justify-between">
              <span>Cảnh báo vận hành</span>
              {totalNotifications > 0 && (
                <span className="px-1.5 py-0.5 rounded-sm bg-rose-50 dark:bg-rose-950/40 text-rose-600 font-semibold">{totalNotifications} mục</span>
              )}
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {lowStockCount > 0 && (
                <button
                  onClick={() => {
                    setActiveTab("inventory");
                    const lowItem = items.find((item) => item.currentStock <= item.safetyStock);
                    if (lowItem) setOpenItemLogModalId(lowItem.id);
                  }}
                  className="w-full flex gap-2 p-2 rounded-lg bg-amber-50/50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 text-left hover:bg-amber-100/50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                  <div>
                    <p className="font-bold">Cảnh báo tồn kho</p>
                    <p className="text-slate-500 dark:text-slate-400">Có {lowStockCount} mặt hàng dưới mức an toàn. Nhấn để nhập hàng.</p>
                  </div>
                </button>
              )}
              {alertExpCount > 0 && (
                <button
                  onClick={() => {
                    setActiveTab("inventory");
                  }}
                  className="w-full flex gap-2 p-2 rounded-lg bg-rose-50/50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-300 text-left hover:bg-rose-100/50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500" />
                  <div>
                    <p className="font-bold">Cảnh báo hạn dùng</p>
                    <p className="text-slate-500 dark:text-slate-400">Có {alertExpCount} lô nguyên liệu cận hạn / hết hạn. Nhấn để kiểm tra.</p>
                  </div>
                </button>
              )}
              {totalNotifications === 0 && (
                <p className="text-slate-500 text-center py-4">Tất cả vận hành đều ổn định!</p>
              )}
            </div>
          </div>
        </div>

        {/* User Switcher Dropdown (To test CEO/Staff role changes) */}
        <div className="relative">
          <button
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center gap-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 rounded-xl px-3 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-gray-800 transition-colors"
          >
            <div className="flex h-5 w-5 items-center justify-center rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <Shield className="h-3.5 w-3.5" />
            </div>
            <div className="hidden md:block">
              <p className="text-xs font-bold text-slate-800 dark:text-white leading-tight">
                {currentUser.name}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Quyền: {currentRole}
              </p>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
          </button>

          {/* User selector Dropdown list */}
          {showUserDropdown && (
            <>
              <div
                className="fixed inset-0 z-40 bg-transparent"
                onClick={() => setShowUserDropdown(false)}
              />
              <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-2 shadow-2xl z-50 animate-fade-in">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Giả lập người dùng (Test UI)
                  </p>
                </div>
                <div className="space-y-0.5 py-1">
                  {staffList.map((staff) => {
                    const isSelected = currentUser.id === staff.id;
                    return (
                      <button
                        key={staff.id}
                        onClick={() => {
                          setCurrentUser(staff);
                          setShowUserDropdown(false);
                        }}
                        className={`flex w-full items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs font-semibold transition-all ${
                          isSelected
                            ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-gray-800/60 dark:hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={staff.avatar}
                            alt=""
                            className="h-6 w-6 rounded bg-slate-100"
                          />
                          <div>
                            <p className="font-bold">{staff.name}</p>
                            <p className="text-[10px] text-slate-400 font-normal">
                              {staff.role} • {staff.branch}
                            </p>
                          </div>
                        </div>
                        {isSelected && <Check className="h-4 w-4 text-emerald-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
