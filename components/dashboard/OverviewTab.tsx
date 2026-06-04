"use client";

import React from "react";
import { useAppStore } from "@/lib/store";
import {
  ClipboardCheck,
  AlertTriangle,
  Flame,
  Wrench,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  TrendingDown,
  ShoppingBag,
  Activity
} from "lucide-react";

export const OverviewTab: React.FC = () => {
  const {
    currentBranch,
    currentRole,
    items,
    expirationItems,
    checklistTasks,
    equipment,
    cleaningLogs,
    stockLogs,
    cashflow
  } = useAppStore();

  // Filter data by branch
  const branchTasks = checklistTasks.filter(
    (t) => t.branch === currentBranch || currentBranch === "Tất cả"
  );
  const completedTasks = branchTasks.filter((t) => t.isCompleted).length;
  const totalTasks = branchTasks.length;
  const checklistPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Filter items in stock
  const lowStockItems = items.filter((i) => i.currentStock <= i.safetyStock);
  const outOfStockItems = items.filter((i) => i.currentStock === 0);

  // Filter expiration warnings
  const expiredItems = expirationItems.filter((e) => e.status === "expired");
  const warningItems = expirationItems.filter((e) => e.status === "warning");

  // Equipment stats
  const equipmentNeedsAttention = equipment.filter(
    (e) => e.status === "Cleaning Due" || e.status === "Maintenance Needed"
  ).length;

  // Financial calculations (CEO only)
  // Calculate cashflow for current branch (or all)
  const branchCashflow = cashflow.filter(
    (c) => c.branch === currentBranch || currentBranch === "Tất cả"
  );
  
  const totalIn = branchCashflow
    .filter((c) => c.type === "IN")
    .reduce((sum, c) => sum + c.amount, 0);

  const totalOut = branchCashflow
    .filter((c) => c.type === "OUT")
    .reduce((sum, c) => sum + c.amount, 0);

  const netProfit = totalIn - totalOut;

  // Format currency
  const formatVND = (num: number) => {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(num);
  };

  // Recent activity log list (Mix stock logs and cleaning logs)
  const recentActivities = [
    ...stockLogs.map((log) => ({
      id: log.id,
      type: "stock",
      title: `${log.type === "IN" ? "Nhập" : log.type === "OUT" ? "Xuất" : "Đặt hàng"} ${log.quantity} ${log.unit} ${log.itemName}`,
      time: new Date(log.timestamp),
      performer: log.performer,
      notes: log.notes,
      tag: log.type
    })),
    ...cleaningLogs.map((log) => ({
      id: log.id,
      type: "cleaning",
      title: `Đã vệ sinh: ${log.deviceName}`,
      time: new Date(log.cleanedAt),
      performer: log.cleanedBy,
      notes: log.notes,
      tag: log.status
    }))
  ]
    .sort((a, b) => b.time.getTime() - a.time.getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title section */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Tổng quan Vận hành</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Số liệu thống kê thời gian thực của chi nhánh <strong className="text-emerald-600 dark:text-emerald-400">{currentBranch}</strong>.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Checklist Progress */}
        <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-gray-900 p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Checklist Hôm Nay</span>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
              {completedTasks}/{totalTasks}
            </h3>
            <div className="flex items-center gap-1">
              <div className="w-16 bg-slate-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full"
                  style={{ width: `${checklistPercent}%` }}
                />
              </div>
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">{checklistPercent}%</span>
            </div>
          </div>
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-3 text-emerald-600 dark:text-emerald-400">
            <ClipboardCheck className="h-6 w-6" />
          </div>
        </div>

        {/* Card 2: Stock Alerts */}
        <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-gray-900 p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Cảnh báo Kho</span>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
              {lowStockItems.length} <span className="text-xs text-slate-400 font-normal">thấp</span>
            </h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
              {outOfStockItems.length > 0 ? (
                <span className="text-rose-500 font-bold">• {outOfStockItems.length} hết hàng</span>
              ) : (
                <span className="text-emerald-500">• Đã đặt hàng bổ sung</span>
              )}
            </p>
          </div>
          <div className={`rounded-xl p-3 ${lowStockItems.length > 0 ? "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400" : "bg-slate-50 dark:bg-gray-800 text-slate-400"}`}>
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>

        {/* Card 3: Expiration warnings */}
        <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-gray-900 p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Hạn sử dụng</span>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
              {expiredItems.length} <span className="text-xs text-rose-500 font-bold">hết hạn</span>
            </h3>
            <p className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
              {warningItems.length} lô cần dùng gấp
            </p>
          </div>
          <div className={`rounded-xl p-3 ${expiredItems.length > 0 ? "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400" : "bg-slate-50 dark:bg-gray-800 text-slate-400"}`}>
            <Flame className="h-6 w-6" />
          </div>
        </div>

        {/* Card 4: Equipment health */}
        <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-gray-900 p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Bảo trì Máy móc</span>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
              {equipmentNeedsAttention} <span className="text-xs text-slate-400 font-normal">cần xử lý</span>
            </h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Tổng số {equipment.length} máy móc tại quầy
            </p>
          </div>
          <div className={`rounded-xl p-3 ${equipmentNeedsAttention > 0 ? "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400" : "bg-slate-50 dark:bg-gray-800 text-slate-400"}`}>
            <Wrench className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Cashflow cards for CEO */}
      {currentRole === "CEO" && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-emerald-50/30 dark:border-emerald-950/20 dark:bg-emerald-950/5 p-5 shadow-xs flex items-center gap-4">
            <div className="rounded-xl bg-emerald-500 text-white p-3">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tổng Thu (Tháng 5 & 6)</p>
              <h4 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                {formatVND(totalIn)}
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-1.5 py-0.5 rounded-sm flex items-center">
                  <ArrowUpRight className="h-3 w-3" /> +12%
                </span>
              </h4>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-rose-50/30 dark:border-rose-950/20 dark:bg-rose-950/5 p-5 shadow-xs flex items-center gap-4">
            <div className="rounded-xl bg-rose-500 text-white p-3">
              <TrendingDown className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tổng Chi & Nhập Kho</p>
              <h4 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                {formatVND(totalOut)}
                <span className="text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 px-1.5 py-0.5 rounded-sm flex items-center">
                  <ArrowDownRight className="h-3 w-3" /> -4.5%
                </span>
              </h4>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-blue-50/30 dark:border-blue-950/20 dark:bg-blue-950/5 p-5 shadow-xs flex items-center gap-4">
            <div className="rounded-xl bg-blue-500 text-white p-3">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Lợi nhuận ròng</p>
              <h4 className="text-lg font-bold text-slate-800 dark:text-white">
                {formatVND(netProfit)}
              </h4>
            </div>
          </div>
        </div>
      )}

      {/* Main Section: Analytics & Recent activities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Custom SVG Chart */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-gray-900 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">
                {currentRole === "CEO" ? "Biểu đồ Tài chính & Doanh số" : "Hiệu suất Checklist Ca trực"}
              </h3>
              <p className="text-[10px] text-slate-400">Xem xu hướng vận hành và lợi nhuận gần đây</p>
            </div>
            <span className="text-[10px] font-bold bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-slate-400 px-2 py-1 rounded-md">
              Hàng tuần
            </span>
          </div>

          {currentRole === "CEO" ? (
            /* CEO Financial SVG Chart */
            <div className="flex flex-col items-center justify-center py-2">
              <svg viewBox="0 0 500 200" className="w-full h-44 sm:h-52 overflow-visible">
                {/* Grid Lines */}
                <line x1="40" y1="20" x2="480" y2="20" stroke="#f1f5f9" strokeWidth="1" className="dark:stroke-gray-800" />
                <line x1="40" y1="70" x2="480" y2="70" stroke="#f1f5f9" strokeWidth="1" className="dark:stroke-gray-800" />
                <line x1="40" y1="120" x2="480" y2="120" stroke="#f1f5f9" strokeWidth="1" className="dark:stroke-gray-800" />
                <line x1="40" y1="170" x2="480" y2="170" stroke="#cbd5e1" strokeWidth="1.5" className="dark:stroke-gray-700" />

                {/* Y-Axis Labels */}
                <text x="32" y="24" className="text-[8px] fill-slate-400 font-semibold text-right" textAnchor="end">150M</text>
                <text x="32" y="74" className="text-[8px] fill-slate-400 font-semibold text-right" textAnchor="end">100M</text>
                <text x="32" y="124" className="text-[8px] fill-slate-400 font-semibold text-right" textAnchor="end">50M</text>
                <text x="32" y="174" className="text-[8px] fill-slate-400 font-semibold text-right" textAnchor="end">0đ</text>

                {/* X-Axis Labels */}
                <text x="60" y="190" className="text-[9px] fill-slate-400 font-bold" textAnchor="middle">Tuần 1</text>
                <text x="145" y="190" className="text-[9px] fill-slate-400 font-bold" textAnchor="middle">Tuần 2</text>
                <text x="230" y="190" className="text-[9px] fill-slate-400 font-bold" textAnchor="middle">Tuần 3</text>
                <text x="315" y="190" className="text-[9px] fill-slate-400 font-bold" textAnchor="middle">Tuần 4</text>
                <text x="400" y="190" className="text-[9px] fill-slate-400 font-bold" textAnchor="middle">Tuần 5</text>

                {/* Expenses line & nodes */}
                <polyline
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="3"
                  points="60,140 145,150 230,135 315,145 400,120"
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />
                <circle cx="60" cy="140" r="4" className="fill-white stroke-red-500 stroke-2 dark:fill-gray-900" />
                <circle cx="145" cy="150" r="4" className="fill-white stroke-red-500 stroke-2 dark:fill-gray-900" />
                <circle cx="230" cy="135" r="4" className="fill-white stroke-red-500 stroke-2 dark:fill-gray-900" />
                <circle cx="315" cy="145" r="4" className="fill-white stroke-red-500 stroke-2 dark:fill-gray-900" />
                <circle cx="400" cy="120" r="4" className="fill-white stroke-red-500 stroke-2 dark:fill-gray-900" />

                {/* Revenue Line & nodes */}
                <polyline
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                  points="60,90 145,60 230,80 315,50 400,40"
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />
                <circle cx="60" cy="90" r="4" className="fill-white stroke-emerald-500 stroke-2 dark:fill-gray-900" />
                <circle cx="145" cy="60" r="4" className="fill-white stroke-emerald-500 stroke-2 dark:fill-gray-900" />
                <circle cx="230" cy="80" r="4" className="fill-white stroke-emerald-500 stroke-2 dark:fill-gray-900" />
                <circle cx="315" cy="50" r="4" className="fill-white stroke-emerald-500 stroke-2 dark:fill-gray-900" />
                <circle cx="400" cy="40" r="4" className="fill-white stroke-emerald-500 stroke-2 dark:fill-gray-900" />
              </svg>
              <div className="flex items-center justify-center gap-6 mt-2 text-xs font-semibold">
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-emerald-500"></span> Doanh thu (VND)</span>
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-red-500"></span> Chi phí & Nhập kho</span>
              </div>
            </div>
          ) : (
            /* Staff Operations KPI Bar chart */
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700 dark:text-slate-300">Quận 1 (Trung tâm) - Ca Sáng</span>
                  <span className="text-emerald-600 dark:text-emerald-400">80% Hoàn thành</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-gray-800 h-4 rounded-xl overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-xl transition-all" style={{ width: "80%" }} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700 dark:text-slate-300">Quận 1 (Trung tâm) - Ca Tối</span>
                  <span className="text-amber-500">20% Hoàn thành (Đang thực hiện)</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-gray-800 h-4 rounded-xl overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-xl transition-all" style={{ width: "20%" }} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700 dark:text-slate-300">Quận 3 - Ca Sáng</span>
                  <span className="text-emerald-600 dark:text-emerald-400">100% Hoàn thành</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-gray-800 h-4 rounded-xl overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-xl transition-all" style={{ width: "100%" }} />
                </div>
              </div>
              <p className="text-[10.5px] leading-relaxed text-slate-500 dark:text-slate-400 italic">
                * KPI được tính dựa trên tỷ lệ tích chọn hoàn thành checklist công việc trong ca trực theo thời gian thực tế so với chỉ tiêu chi nhánh đặt ra.
              </p>
            </div>
          )}
        </div>

        {/* Right: Recent activity timeline */}
        <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-gray-900 p-5 shadow-xs space-y-4">
          <div className="pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">Nhật ký Hoạt động</h3>
              <p className="text-[10px] text-slate-400">Giao dịch kho và hoạt động vệ sinh gần nhất</p>
            </div>
            <Activity className="h-4 w-4 text-slate-400" />
          </div>

          <div className="relative pl-4 space-y-5 border-l-2 border-slate-100 dark:border-slate-800">
            {recentActivities.map((act) => {
              const isStock = act.type === "stock";
              return (
                <div key={act.id} className="relative group">
                  {/* Timeline node */}
                  <span className={`absolute -left-[21px] top-1.5 flex h-2 w-2 rounded-full ring-4 ring-white dark:ring-gray-900 ${
                    isStock
                      ? act.tag === "IN"
                        ? "bg-emerald-500"
                        : act.tag === "OUT"
                        ? "bg-rose-500"
                        : "bg-blue-500"
                      : "bg-amber-500"
                  }`} />
                  
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        {act.title}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium shrink-0 ml-2">
                        {act.time.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                      Thực hiện: <strong>{act.performer}</strong> {act.notes ? `| ${act.notes}` : ""}
                    </p>
                  </div>
                </div>
              );
            })}

            {recentActivities.length === 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8">
                Chưa có hoạt động nào trong ngày.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
