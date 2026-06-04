"use client";

import React, { useState } from "react";
import { useAppStore } from "@/lib/store";
import {
  Settings,
  MapPin,
  Plus,
  RefreshCw,
  Info,
  Database,
  CheckCircle,
  Building,
  Sliders,
  Sparkles
} from "lucide-react";

export const SettingsTab: React.FC = () => {
  const {
    branches,
    addBranch,
    resetDatabase,
    currentRole,
    items,
    staffList,
    recipes
  } = useAppStore();

  const [newBranchName, setNewBranchName] = useState("");
  const [storeName, setStoreName] = useState("Juice Time Vietnam");
  const [storeEmail, setStoreEmail] = useState("contact@juicetime.vn");
  const [storeTax, setStoreTax] = useState(10);
  const [showSavedMsg, setShowSavedMsg] = useState(false);

  // Restrict view to CEO
  if (currentRole !== "CEO") {
    return (
      <div className="rounded-2xl border border-dashed border-rose-350 p-12 text-center text-rose-500 font-bold bg-rose-50/20">
        Bạn không có quyền truy cập tab Cài đặt. Chức năng này chỉ thuộc về CEO / Quản trị viên hệ thống.
      </div>
    );
  }

  const handleAddBranchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName) return;
    await addBranch(newBranchName);
    setNewBranchName("");
  };

  const handleSaveConfigs = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSavedMsg(true);
    setTimeout(() => setShowSavedMsg(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs font-semibold">
      {/* Title */}
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Cấu hình Hệ thống</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">Quản lý chi nhánh hoạt động, tham số nghiệp vụ và cơ sở dữ liệu.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Brand configs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 mb-4 flex items-center gap-2">
              <Sliders className="h-4.5 w-4.5 text-emerald-600" />
              Thông số chuỗi cửa hàng
            </h3>

            <form onSubmit={handleSaveConfigs} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tên thương hiệu</label>
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3 py-2 text-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Email tổng đài liên hệ</label>
                  <input
                    type="email"
                    value={storeEmail}
                    onChange={(e) => setStoreEmail(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3 py-2 text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">VAT áp dụng (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={storeTax}
                    onChange={(e) => setStoreTax(Number(e.target.value))}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3 py-2 text-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Độ trễ đồng bộ mạng (Giả lập)</label>
                  <input
                    type="text"
                    disabled
                    value="400 ms (API Mock Lag)"
                    className="w-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-slate-400 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                {showSavedMsg ? (
                  <span className="flex items-center gap-1 text-emerald-600 font-bold animate-fade-in text-[11px]">
                    <CheckCircle className="h-4 w-4" /> Đã lưu thành công!
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-5 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Lưu cấu hình
                </button>
              </div>
            </form>
          </div>

          {/* Branch management */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
              <MapPin className="h-4.5 w-4.5 text-emerald-600" />
              Danh sách chi nhánh hoạt động
            </h3>

            {/* List of active branches */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {branches.map((b, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 border border-slate-150 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-gray-900/40"
                >
                  <Building className="h-4.5 w-4.5 text-slate-400" />
                  <span className="font-bold text-slate-800 dark:text-white">{b}</span>
                </div>
              ))}
            </div>

            {/* Add branch subform */}
            <form onSubmit={handleAddBranchSubmit} className="flex items-end gap-3 pt-2">
              <div className="flex-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tên chi nhánh mới</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Quận 5, Bình Thạnh..."
                  value={newBranchName}
                  onChange={(e) => setNewBranchName(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-slate-800 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-2.5 rounded-xl border border-emerald-600 hover:border-emerald-700 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Thêm chi nhánh
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Database diagnostics & Reset */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-5 shadow-xs flex flex-col justify-between h-full min-h-[300px]">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
                <Database className="h-4.5 w-4.5 text-emerald-600" />
                Chẩn đoán cơ sở dữ liệu
              </h3>

              <div className="space-y-3">
                <div className="flex justify-between border-b border-slate-50 dark:border-slate-850 pb-1.5 text-slate-500">
                  <span>Vật tư trong kho:</span>
                  <strong className="text-slate-800 dark:text-slate-250">{items.length} mặt hàng</strong>
                </div>
                <div className="flex justify-between border-b border-slate-50 dark:border-slate-850 pb-1.5 text-slate-500">
                  <span>Hồ sơ nhân sự:</span>
                  <strong className="text-slate-800 dark:text-slate-250">{staffList.length} nhân sự</strong>
                </div>
                <div className="flex justify-between border-b border-slate-50 dark:border-slate-850 pb-1.5 text-slate-500">
                  <span>Công thức pha chế:</span>
                  <strong className="text-slate-800 dark:text-slate-250">{recipes.length} đồ uống</strong>
                </div>
                <div className="flex justify-between border-b border-slate-50 dark:border-slate-850 pb-1.5 text-slate-500">
                  <span>Bộ nhớ lưu trữ (Local):</span>
                  <strong className="text-emerald-600 dark:text-emerald-450 font-mono">14.5 KB / 5.0 MB</strong>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Cơ chế bảo mật Rules:</span>
                  <span className="font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.5 rounded uppercase text-[9px]">
                    Kích hoạt (RBAC)
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4 mt-auto">
              <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-950/40 text-[10.5px] leading-relaxed text-amber-800 dark:text-amber-300 flex items-start gap-2">
                <Info className="h-4 w-4 shrink-0 text-amber-500" />
                <span>
                  Lưu ý: Nút dưới đây sẽ xóa bỏ hoàn toàn bộ nhớ cache trình duyệt LocalStorage và đặt lại dữ liệu gốc ban đầu của Juice Time.
                </span>
              </div>

              <button
                onClick={resetDatabase}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-bold bg-rose-500 hover:bg-rose-600 text-white text-xs shadow-xs transition-colors cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                Khôi phục dữ liệu mặc định
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
