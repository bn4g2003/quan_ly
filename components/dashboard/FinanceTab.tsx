"use client";

import React, { useState } from "react";
import { useAppStore } from "@/lib/store";
import { CashflowRecord } from "@/lib/types";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Plus,
  Landmark,
  FileSpreadsheet,
  Coins,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Search,
  Calendar
} from "lucide-react";

export const FinanceTab: React.FC = () => {
  const { cashflow, currentBranch, currentRole, addCashflowRecord } = useAppStore();

  // Filters State
  const [categoryFilter, setCategoryFilter] = useState("Tất cả");
  const [typeFilter, setTypeFilter] = useState("Tất cả"); // Tất cả / IN / OUT
  const [dateFilter, setDateFilter] = useState("Tất cả"); // Tất cả / Hôm nay / 7 ngày qua / Tháng này / Tháng trước
  const [descSearch, setDescSearch] = useState("");

  const [showAddCashModal, setShowAddCashModal] = useState(false);

  // Form State
  const [cashType, setCashType] = useState<'IN' | 'OUT'>("IN");
  const [cashCategory, setCashCategory] = useState<CashflowRecord["category"]>("Revenue");
  const [cashAmount, setCashAmount] = useState(100000);
  const [cashDesc, setCashDesc] = useState("");

  const categories: CashflowRecord["category"][] = [
    "Revenue",
    "Rental",
    "Salary",
    "Utilities",
    "Stock Import",
    "Other"
  ];

  // Restrict to CEO (Double check layout protection)
  if (currentRole !== "CEO") {
    return (
      <div className="rounded-2xl border border-dashed border-rose-350 p-12 text-center text-rose-500 font-bold bg-rose-50/20">
        Bạn không có quyền truy cập tab Tài chính. Quyền lợi này chỉ thuộc về CEO và Quản trị viên cấp cao.
      </div>
    );
  }

  // Filter records by branch, category, type, date and description search
  const filteredCashflow = cashflow.filter((record) => {
    const matchesBranch = record.branch === currentBranch || currentBranch === "Tất cả";
    const matchesCategory = categoryFilter === "Tất cả" || record.category === categoryFilter;
    const matchesType = typeFilter === "Tất cả" || record.type === typeFilter;

    // Date filtering logic
    let matchesDate = true;
    const recordDate = new Date(record.timestamp);
    const now = new Date();

    if (dateFilter === "Hôm nay") {
      matchesDate = recordDate.toDateString() === now.toDateString();
    } else if (dateFilter === "7 ngày qua") {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(now.getDate() - 7);
      matchesDate = recordDate >= sevenDaysAgo;
    } else if (dateFilter === "Tháng này") {
      matchesDate = recordDate.getMonth() === now.getMonth() && recordDate.getFullYear() === now.getFullYear();
    } else if (dateFilter === "Tháng trước") {
      let targetMonth = now.getMonth() - 1;
      let targetYear = now.getFullYear();
      if (targetMonth < 0) {
        targetMonth = 11;
        targetYear -= 1;
      }
      matchesDate = recordDate.getMonth() === targetMonth && recordDate.getFullYear() === targetYear;
    }

    // Search filtering logic
    const matchesSearch =
      record.description.toLowerCase().includes(descSearch.toLowerCase()) ||
      record.performer.toLowerCase().includes(descSearch.toLowerCase());

    return matchesBranch && matchesCategory && matchesType && matchesDate && matchesSearch;
  });

  // Financial calculations (always calculated on the branch totals, unaffected by log searches)
  const totalIn = cashflow
    .filter((c) => (c.branch === currentBranch || currentBranch === "Tất cả") && c.type === "IN")
    .reduce((sum, c) => sum + c.amount, 0);

  const totalOut = cashflow
    .filter((c) => (c.branch === currentBranch || currentBranch === "Tất cả") && c.type === "OUT")
    .reduce((sum, c) => sum + c.amount, 0);

  const netProfit = totalIn - totalOut;

  // Formatted currency helper
  const formatVND = (num: number) => {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(num);
  };

  const handleAddCashSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cashAmount <= 0 || !cashDesc) return;

    await addCashflowRecord({
      type: cashType,
      category: cashCategory,
      amount: cashAmount,
      description: cashDesc
    });

    // Reset Form
    setCashAmount(100000);
    setCashDesc("");
    setShowAddCashModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs font-semibold">
      {/* Title bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Tài chính & Dòng tiền</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">Theo dõi doanh thu cửa hàng, chi phí cố định và hạch toán lợi nhuận thuần.</p>
        </div>

        <button
          onClick={() => setShowAddCashModal(true)}
          className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white font-bold px-3.5 py-2 rounded-xl shadow-xs transition-colors self-start sm:self-center cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Ghi nhận thu chi
        </button>
      </div>

      {/* Financial stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {/* Metric 1 */}
        <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-gray-900 p-5 shadow-xs flex items-center justify-between animate-fade-in">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Tổng doanh thu</span>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">{formatVND(totalIn)}</h3>
            <span className="text-[9px] text-emerald-500 font-bold flex items-center gap-0.5">
              <ArrowUpRight className="h-3 w-3" /> +12% So với tháng trước
            </span>
          </div>
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-3 text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-gray-900 p-5 shadow-xs flex items-center justify-between animate-fade-in">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Tổng chi & Nhập kho</span>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">{formatVND(totalOut)}</h3>
            <span className="text-[9px] text-rose-500 font-bold flex items-center gap-0.5">
              <ArrowDownRight className="h-3 w-3" /> -4.5% So với tháng trước
            </span>
          </div>
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 p-3 text-rose-600 dark:text-rose-450">
            <TrendingDown className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="rounded-2xl border border-slate-200 bg-emerald-500 text-white dark:border-emerald-600 p-5 shadow-xs flex items-center justify-between animate-fade-in">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-emerald-100 uppercase tracking-wider">Lợi nhuận ròng</span>
            <h3 className="text-xl font-bold">{formatVND(netProfit)}</h3>
            <span className="text-[9px] text-emerald-100 font-bold flex items-center gap-0.5">
              Tỷ suất lợi nhuận: {totalIn > 0 ? Math.round((netProfit / totalIn) * 100) : 0}%
            </span>
          </div>
          <div className="rounded-xl bg-white/20 p-3 text-white">
            <Coins className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Cashflow list ledger */}
      <div className="space-y-4">
        {/* Ledger header & filters row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-slate-150 dark:border-slate-800">
          <h3 className="font-bold text-slate-850 dark:text-white text-sm">Sổ quỹ tiền mặt ({currentBranch})</h3>
          
          {/* Advanced filter panels */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 w-full lg:w-auto">
            {/* Search input */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm nội dung / nhân viên..."
                value={descSearch}
                onChange={(e) => setDescSearch(e.target.value)}
                className="w-full pl-8 pr-2 py-1.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 rounded-xl outline-none text-slate-800 dark:text-white text-xs font-semibold"
              />
            </div>

            {/* Type selector */}
            <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 px-2 py-1.5 rounded-xl">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-transparent text-slate-750 dark:text-slate-350 outline-none cursor-pointer w-full font-bold"
              >
                <option value="Tất cả">Mọi dòng tiền</option>
                <option value="IN">Khoản Thu (+)</option>
                <option value="OUT">Khoản Chi (-)</option>
              </select>
            </div>

            {/* Category dropdown */}
            <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 px-2 py-1.5 rounded-xl">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-transparent text-slate-750 dark:text-slate-350 outline-none cursor-pointer w-full font-bold"
              >
                <option value="Tất cả">Mọi danh mục</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Date interval selector */}
            <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 px-2 py-1.5 rounded-xl">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="bg-transparent text-slate-750 dark:text-slate-350 outline-none cursor-pointer w-full font-bold"
              >
                <option value="Tất cả">Mọi mốc thời gian</option>
                <option value="Hôm nay">Hôm nay</option>
                <option value="7 ngày qua">7 ngày qua</option>
                <option value="Tháng này">Tháng này</option>
                <option value="Tháng trước">Tháng trước</option>
              </select>
            </div>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-gray-900/40 text-slate-400 font-bold">
                  <th className="px-5 py-3.5">Thời gian</th>
                  <th className="px-5 py-3.5">Diễn giải</th>
                  <th className="px-5 py-3.5">Phân loại</th>
                  <th className="px-5 py-3.5 text-right">Khoản Thu (+)</th>
                  <th className="px-5 py-3.5 text-right">Khoản Chi (-)</th>
                  <th className="px-5 py-3.5">Người hạch toán</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-700 dark:text-slate-300">
                {filteredCashflow.map((record) => {
                  const isRevenue = record.type === "IN";
                  return (
                    <tr key={record.id} className="hover:bg-slate-50/40 dark:hover:bg-gray-800/40 transition-colors">
                      <td className="px-5 py-3.5 text-slate-400 font-normal">
                        {new Date(record.timestamp).toLocaleString("vi-VN")}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-slate-805 dark:text-white">{record.description}</p>
                        <p className="text-[9.5px] text-slate-400 font-normal mt-0.5">Chi nhánh: {record.branch}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9.5px] font-bold ${
                          isRevenue
                            ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-450"
                            : "bg-slate-100 text-slate-650 dark:bg-gray-800/80 dark:text-slate-350"
                        }`}>
                          {record.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-bold text-emerald-650 dark:text-emerald-400">
                        {isRevenue ? formatVND(record.amount) : "-"}
                      </td>
                      <td className="px-5 py-3.5 text-right font-bold text-rose-600 dark:text-rose-455">
                        {!isRevenue ? formatVND(record.amount) : "-"}
                      </td>
                      <td className="px-5 py-3.5 font-normal text-slate-500 dark:text-slate-400">{record.performer}</td>
                    </tr>
                  );
                })}

                {filteredCashflow.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-slate-400 font-normal">
                      Chưa ghi nhận giao dịch thu chi nào phù hợp bộ lọc.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL: ADD CASH TRANSACTION */}
      {showAddCashModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-800 dark:text-white text-base">Hạch toán giao dịch tài chính</h3>
              <button
                onClick={() => setShowAddCashModal(false)}
                className="text-slate-400 hover:text-slate-650 text-sm font-bold"
              >
                Đóng
              </button>
            </div>
            <form onSubmit={handleAddCashSubmit} className="space-y-4 mt-4 text-xs font-semibold">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Loại quỹ</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCashType("IN");
                      setCashCategory("Revenue");
                    }}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      cashType === "IN"
                        ? "bg-emerald-50 border-emerald-600 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-450"
                        : "border-slate-200 dark:border-slate-800 text-slate-500"
                    }`}
                  >
                    KHOẢN THU (CASH IN)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCashType("OUT");
                      setCashCategory("Utilities");
                    }}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      cashType === "OUT"
                        ? "bg-rose-50 border-rose-600 text-rose-800 dark:bg-rose-950/40 dark:text-rose-455"
                        : "border-slate-200 dark:border-slate-800 text-slate-500"
                    }`}
                  >
                    KHOẢN CHI (CASH OUT)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Phân loại danh mục</label>
                  <select
                    value={cashCategory}
                    onChange={(e) => setCashCategory(e.target.value as CashflowRecord["category"])}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3 py-2 text-xs dark:bg-gray-900 text-slate-850 dark:text-white"
                  >
                    {cashType === "IN" ? (
                      <>
                        <option value="Revenue">Revenue (Doanh thu bán hàng)</option>
                        <option value="Other">Other (Khác)</option>
                      </>
                    ) : (
                      <>
                        <option value="Rental">Rental (Tiền mặt bằng)</option>
                        <option value="Salary">Salary (Chi lương nhân viên)</option>
                        <option value="Utilities">Utilities (Điện nước internet)</option>
                        <option value="Stock Import">Stock Import (Nhập nguyên liệu)</option>
                        <option value="Other">Other (Chi phí khác)</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Số tiền (VND) *</label>
                  <input
                    type="number"
                    required
                    min={1000}
                    step={1000}
                    value={cashAmount}
                    onChange={(e) => setCashAmount(Number(e.target.value))}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-xs text-slate-850 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mô tả chi tiết *</label>
                <textarea
                  required
                  placeholder="Ví dụ: Nộp doanh thu ca sáng ngày hôm nay, đóng tiền internet tháng 6..."
                  value={cashDesc}
                  onChange={(e) => setCashDesc(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-xs h-20 text-slate-850 dark:text-white outline-none resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
                >
                  Xác nhận giao dịch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
