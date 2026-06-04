"use client";

import React from "react";
import { useAppStore } from "@/lib/store";
import {
  LayoutDashboard,
  Package,
  ClipboardCheck,
  BookOpen,
  Users,
  Landmark,
  X,
  Sparkles,
  Settings
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { activeTab, setActiveTab, currentRole, currentUser } = useAppStore();

  const menuItems = [
    { id: "overview", label: "Tổng quan", icon: LayoutDashboard, roles: ["CEO", "Staff"] },
    { id: "inventory", label: "Quản lý Kho", icon: Package, roles: ["CEO", "Staff"] },
    { id: "operations", label: "Vận hành & Máy móc", icon: ClipboardCheck, roles: ["CEO", "Staff"] },
    { id: "recipes", label: "Công thức pha chế", icon: BookOpen, roles: ["CEO", "Staff"] },
    { id: "staff", label: "Nhân sự & QR", icon: Users, roles: ["CEO", "Staff"] },
    { id: "finance", label: "Tài chính", icon: Landmark, roles: ["CEO"] }, // CEO only
    { id: "settings", label: "Cài đặt", icon: Settings, roles: ["CEO"] } // CEO only
  ];

  const filteredMenuItems = menuItems.filter((item) => item.roles.includes(currentRole));

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-gray-900 transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand/Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white dark:bg-emerald-500 shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-tight text-slate-800 dark:text-white">
                Juice Time
              </h1>
              <p className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">
                Operations
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 lg:hidden text-slate-500 dark:text-slate-400"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  onClose(); // Close sidebar on mobile after clicking
                }}
                className={`flex w-full items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 shadow-xs"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-gray-800/60 dark:hover:text-white"
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400 dark:text-slate-500"}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User profile footer info */}
        <div className="border-t border-slate-100 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-gray-900/40">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="h-10 w-10 rounded-xl bg-slate-200 border border-slate-200 dark:border-slate-700"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">
                {currentUser.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {currentUser.role === "CEO" ? "👑 CEO / Quản trị" : `☕ ${currentUser.role} (${currentUser.branch})`}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
