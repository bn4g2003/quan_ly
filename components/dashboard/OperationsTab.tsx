"use client";

import React, { useState } from "react";
import { useAppStore } from "@/lib/store";
import { ChecklistTask, Equipment } from "@/lib/types";
import {
  CheckSquare,
  Square,
  Plus,
  Wrench,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Clock,
  Sparkles,
  ClipboardCheck,
  ShieldCheck,
  Cpu,
  Filter
} from "lucide-react";

export const OperationsTab: React.FC = () => {
  const {
    currentBranch,
    checklistTasks,
    equipment,
    cleaningLogs,
    currentUser,
    toggleChecklistTask,
    addChecklistTask,
    addCleaningLog
  } = useAppStore();

  const [subTab, setSubTab] = useState<"checklist" | "cleaning">("checklist");
  const [activeShift, setActiveShift] = useState<'Opening' | 'Closing'>("Opening");

  // Filter checklist by category
  const [checklistCategoryFilter, setChecklistCategoryFilter] = useState("Tất cả");

  // Filters for cleaning logs
  const [cleanEquipFilter, setCleanEquipFilter] = useState("Tất cả");
  const [cleanStatusFilter, setCleanStatusFilter] = useState("Tất cả");

  // Modals state
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showCleanModal, setShowCleanModal] = useState(false);
  const [selectedEquipId, setSelectedEquipId] = useState("");

  // Add Task Form state
  const [taskName, setTaskName] = useState("");
  const [taskCategory, setTaskCategory] = useState<ChecklistTask["category"]>("Preparation");

  // Cleaning Form state
  const [cleanStatus, setCleanStatus] = useState<'Good' | 'Needs Maintenance'>("Good");
  const [cleanNotes, setCleanNotes] = useState("");

  const categories: ChecklistTask["category"][] = [
    "Preparation",
    "Cleaning",
    "Cash Register",
    "Food Safety",
    "Store Close"
  ];

  // Filtering checklist tasks by current branch, shift, and category filter
  const branchTasks = checklistTasks.filter(
    (task) =>
      (task.branch === currentBranch || currentBranch === "Tất cả") &&
      task.shift === activeShift &&
      (checklistCategoryFilter === "Tất cả" || task.category === checklistCategoryFilter)
  );

  // Filtering cleaning logs
  const filteredCleaningLogs = cleaningLogs.filter((log) => {
    const matchesEquip = cleanEquipFilter === "Tất cả" || log.deviceId === cleanEquipFilter;
    const matchesStatus = cleanStatusFilter === "Tất cả" || log.status === cleanStatusFilter;
    return matchesEquip && matchesStatus;
  });

  const handleAddTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName) return;
    await addChecklistTask(taskName, taskCategory, activeShift);
    setTaskName("");
    setShowAddTaskModal(false);
  };

  const handleCleanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEquipId) return;
    await addCleaningLog(selectedEquipId, cleanStatus, cleanNotes);
    setCleanNotes("");
    setShowCleanModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs font-semibold">
      {/* Sub tabs controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Vận hành & Checklist</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">Quản lý quy trình kiểm tra đầu/cuối ca trực và bảo trì thiết bị vệ sinh.</p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-gray-800/80 p-1 rounded-xl w-fit self-start sm:self-center">
          <button
            onClick={() => setSubTab("checklist")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              subTab === "checklist"
                ? "bg-white dark:bg-gray-700 text-slate-800 dark:text-white shadow-xs"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            Checklist Công Việc
          </button>
          <button
            onClick={() => setSubTab("cleaning")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              subTab === "cleaning"
                ? "bg-white dark:bg-gray-700 text-slate-800 dark:text-white shadow-xs"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            Nhật ký Vệ sinh Máy móc
          </button>
        </div>
      </div>

      {subTab === "checklist" && (
        <div className="space-y-5">
          {/* Shift switcher & Category filter & Add task button */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-gray-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-2xl">
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Shift toggle */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-gray-800 p-1 rounded-xl w-fit">
                <button
                  onClick={() => setActiveShift("Opening")}
                  className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    activeShift === "Opening"
                      ? "bg-white dark:bg-gray-700 text-emerald-700 dark:text-emerald-400 shadow-xs"
                      : "text-slate-500"
                  }`}
                >
                  Ca Sáng (Opening)
                </button>
                <button
                  onClick={() => setActiveShift("Closing")}
                  className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    activeShift === "Closing"
                      ? "bg-white dark:bg-gray-700 text-emerald-700 dark:text-emerald-400 shadow-xs"
                      : "text-slate-500"
                  }`}
                >
                  Ca Tối (Closing)
                </button>
              </div>

              {/* Task Category Filter */}
              <div className="flex items-center gap-1 border border-slate-250 dark:border-slate-800 bg-white dark:bg-gray-900 px-3 py-1.5 rounded-xl text-xs">
                <Filter className="h-3.5 w-3.5 text-slate-400" />
                <select
                  value={checklistCategoryFilter}
                  onChange={(e) => setChecklistCategoryFilter(e.target.value)}
                  className="bg-transparent text-slate-700 dark:text-slate-350 outline-none cursor-pointer font-bold"
                >
                  <option value="Tất cả">Tất cả nhóm việc</option>
                  <option value="Preparation">Preparation (Chuẩn bị)</option>
                  <option value="Cleaning">Cleaning (Vệ sinh)</option>
                  <option value="Cash Register">Cash Register (Quầy thu ngân)</option>
                  <option value="Food Safety">Food Safety (An toàn thực phẩm)</option>
                  <option value="Store Close">Store Close (Đóng cửa hàng)</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => setShowAddTaskModal(true)}
              className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-xs transition-colors self-end md:self-center cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Thêm đầu việc
            </button>
          </div>

          {/* Checklist grid list */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Checklist Box - Main Column */}
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="font-bold text-slate-800 dark:text-white text-xs uppercase tracking-wider">
                  Danh sách việc cần làm ({branchTasks.filter((t) => t.isCompleted).length}/{branchTasks.length})
                </span>
                <ClipboardCheck className="h-4 w-4 text-emerald-600" />
              </div>

              <div className="space-y-2">
                {branchTasks.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => toggleChecklistTask(task.id)}
                    className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all ${
                      task.isCompleted
                        ? "bg-emerald-50/20 border-emerald-200/50 dark:bg-emerald-950/10 dark:border-emerald-950/20"
                        : "bg-white border-slate-150 dark:bg-gray-900 dark:border-slate-800 hover:bg-slate-50/30"
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {task.isCompleted ? (
                        <CheckSquare className="h-5 w-5 text-emerald-600 dark:text-emerald-500" />
                      ) : (
                        <Square className="h-5 w-5 text-slate-300 dark:text-slate-700" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-bold text-slate-800 dark:text-white leading-relaxed ${task.isCompleted ? "line-through text-slate-400 dark:text-slate-500 font-semibold" : ""}`}>
                        {task.taskName}
                      </p>
                      
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[9px] font-bold bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded uppercase">
                          {task.category}
                        </span>
                        
                        {task.isCompleted && task.completedBy && (
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 font-medium font-semibold">
                            <Clock className="h-3 w-3 text-slate-300" /> Done bởi {task.completedBy} lúc {new Date(task.completedAt!).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}

                {branchTasks.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-12">
                    Không có công việc nào trong danh sách ca trực này.
                  </p>
                )}
              </div>
            </div>

            {/* Shift KPI Performance Summary */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-5 shadow-xs flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="pb-2 border-b border-slate-100 dark:border-slate-800">
                  <h4 className="font-bold text-slate-800 dark:text-white text-xs uppercase tracking-wider">Hiệu suất vận hành</h4>
                </div>

                <div className="flex flex-col items-center justify-center py-4 space-y-2">
                  {/* Radial progress circle */}
                  {(() => {
                    const pct = branchTasks.length > 0 ? Math.round((branchTasks.filter(t => t.isCompleted).length / branchTasks.length) * 100) : 0;
                    const strokeDashoffset = 251.2 - (251.2 * pct) / 100;
                    return (
                      <div className="relative flex items-center justify-center">
                        <svg className="w-28 h-28 transform -rotate-90">
                          <circle cx="56" cy="56" r="40" stroke="#f1f5f9" strokeWidth="8" fill="transparent" className="dark:stroke-gray-800" />
                          <circle
                            cx="56"
                            cy="56"
                            r="40"
                            stroke="#10b981"
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray="251.2"
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            className="transition-all duration-500"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                          <span className="text-xl font-bold text-slate-800 dark:text-white">{pct}%</span>
                          <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Hoàn thành</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-slate-500">Người phê duyệt mặc định:</span>
                    <span className="text-slate-800 dark:text-white">{currentUser.name}</span>
                  </div>
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-slate-500">Mã ca trực chi nhánh:</span>
                    <span className="font-mono bg-slate-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-[10px] text-slate-600 dark:text-slate-350">
                      {currentBranch.toUpperCase().replace(/\s+/g, "")}_{activeShift.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-950/40 text-[10.5px] leading-relaxed text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  Đảm bảo tuân thủ nghiêm ngặt quy trình vệ sinh an toàn thực phẩm. Tích chọn đầy đủ đầu việc trước khi bàn giao ca trực kế tiếp.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === "cleaning" && (
        <div className="space-y-6">
          {/* Equipment list grid */}
          <div>
            <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-850 pb-2 mb-4">
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">Danh mục máy móc quầy bar</h3>
              <p className="text-[10px] text-slate-400">Kiểm tra trạng thái vệ sinh & bảo dưỡng máy định kỳ</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {equipment.map((eq) => {
                const isCleaningDue = eq.status === "Cleaning Due";
                const isMaintenanceNeeded = eq.status === "Maintenance Needed";

                let statusBadge = (
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 text-[9px] font-bold">
                    <CheckCircle2 className="h-3 w-3" /> Hoạt động tốt
                  </span>
                );

                if (isCleaningDue) {
                  statusBadge = (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 px-2 py-0.5 text-[9px] font-bold">
                      <Clock className="h-3 w-3" /> Cần vệ sinh gấp
                    </span>
                  );
                } else if (isMaintenanceNeeded) {
                  statusBadge = (
                    <span className="inline-flex items-center gap-1 rounded bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-455 px-2 py-0.5 text-[9px] font-bold">
                      <AlertCircle className="h-3 w-3" /> Cần bảo trì kỹ thuật
                    </span>
                  );
                }

                return (
                  <div key={eq.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-5 shadow-xs flex flex-col justify-between gap-4 animate-fade-in">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        {statusBadge}
                        <Cpu className="h-4 w-4 text-slate-400" />
                      </div>
                      <h4 className="font-bold text-slate-850 dark:text-white text-xs leading-relaxed">{eq.name}</h4>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex flex-col gap-2">
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>Lần cuối vệ sinh:</span>
                        <span className="font-bold text-slate-700 dark:text-slate-350">
                          {new Date(eq.lastCleaned).toLocaleDateString("vi-VN")} {new Date(eq.lastCleaned).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedEquipId(eq.id);
                          setShowCleanModal(true);
                        }}
                        className={`w-full flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                          isCleaningDue
                            ? "bg-amber-500 border-amber-600 hover:bg-amber-600 text-white"
                            : isMaintenanceNeeded
                            ? "bg-rose-500 border-rose-600 hover:bg-rose-600 text-white"
                            : "border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-gray-800 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Ghi nhận vệ sinh máy
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cleaning log history table with filters */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 overflow-hidden shadow-xs space-y-4">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-gray-900/20">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-slate-550" />
                <h4 className="font-bold text-slate-800 dark:text-white text-xs uppercase tracking-wider">Lịch sử nhật ký vệ sinh</h4>
              </div>

              {/* Cleaning History Filters */}
              <div className="flex gap-2">
                {/* Equipment dropdown filter */}
                <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-850 bg-white dark:bg-gray-900 px-3 py-1.5 rounded-xl">
                  <select
                    value={cleanEquipFilter}
                    onChange={(e) => setCleanEquipFilter(e.target.value)}
                    className="bg-transparent text-slate-700 dark:text-slate-300 outline-none cursor-pointer text-[10.5px] font-bold"
                  >
                    <option value="Tất cả">Mọi thiết bị</option>
                    {equipment.map((eq) => (
                      <option key={eq.id} value={eq.id}>{eq.name}</option>
                    ))}
                  </select>
                </div>

                {/* Status dropdown filter */}
                <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-850 bg-white dark:bg-gray-900 px-3 py-1.5 rounded-xl">
                  <select
                    value={cleanStatusFilter}
                    onChange={(e) => setCleanStatusFilter(e.target.value)}
                    className="bg-transparent text-slate-700 dark:text-slate-300 outline-none cursor-pointer text-[10.5px] font-bold"
                  >
                    <option value="Tất cả">Mọi kỹ thuật</option>
                    <option value="Good">Hoạt động tốt</option>
                    <option value="Needs Maintenance">Cần bảo trì</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-gray-900/40 text-slate-400 font-bold">
                    <th className="px-5 py-3">Thời gian</th>
                    <th className="px-5 py-3">Thiết bị</th>
                    <th className="px-5 py-3">Người vệ sinh</th>
                    <th className="px-5 py-3">Trạng thái kỹ thuật</th>
                    <th className="px-5 py-3">Chi tiết công việc / Ghi chú</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-700 dark:text-slate-300">
                  {filteredCleaningLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/40 dark:hover:bg-gray-800/40 transition-colors">
                      <td className="px-5 py-3.5 text-slate-400 font-normal">
                        {new Date(log.cleanedAt).toLocaleString("vi-VN")}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-800 dark:text-white">{log.deviceName}</td>
                      <td className="px-5 py-3.5 font-normal text-slate-500 dark:text-slate-400">{log.cleanedBy}</td>
                      <td className="px-5 py-3.5">
                        {log.status === "Good" ? (
                          <span className="text-[10px] text-emerald-700 dark:text-emerald-450 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded font-bold">
                            Hoạt động tốt
                          </span>
                        ) : (
                          <span className="text-[10px] text-rose-700 dark:text-rose-450 bg-rose-50 dark:bg-rose-950/20 px-2 py-0.5 rounded font-bold">
                            Hỏng/Bảo trì
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400 font-normal italic">{log.notes}</td>
                    </tr>
                  ))}

                  {filteredCleaningLogs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-slate-400 font-normal">
                        Không có nhật ký nào trùng khớp với bộ lọc.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD CHECKLIST TASK */}
      {showAddTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-800 dark:text-white text-base">Thêm đầu việc ca trực</h3>
              <button
                onClick={() => setShowAddTaskModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                Đóng
              </button>
            </div>
            <form onSubmit={handleAddTaskSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tên công việc cần làm *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Rửa cốc, kiểm kê tủ lạnh..."
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phân loại công việc</label>
                <select
                  value={taskCategory}
                  onChange={(e) => setTaskCategory(e.target.value as ChecklistTask["category"])}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3 py-2 text-sm dark:bg-gray-900 text-slate-800 dark:text-white"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="bg-slate-50 dark:bg-gray-800/40 p-3 rounded-xl border border-slate-150 dark:border-slate-800 space-y-1 text-xs">
                <p className="font-semibold text-slate-600 dark:text-slate-400">Thông tin ca làm việc mặc định:</p>
                <p className="text-slate-500 font-medium">Chi nhánh: <span className="font-bold text-slate-700 dark:text-slate-200">{currentBranch}</span></p>
                <p className="text-slate-500 font-medium">Ca trực: <span className="font-bold text-slate-700 dark:text-slate-200">{activeShift === "Opening" ? "Ca Sáng" : "Ca Tối"}</span></p>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
                >
                  Thêm vào danh sách
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: MACHINE CLEANING REPORT */}
      {showCleanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-800 dark:text-white text-base">Nhật ký bảo trì máy</h3>
              <button
                onClick={() => setShowCleanModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                Đóng
              </button>
            </div>
            <form onSubmit={handleCleanSubmit} className="space-y-4 mt-4">
              <div className="p-3 bg-slate-50 dark:bg-gray-800/40 rounded-xl text-xs space-y-1">
                <p className="text-slate-400">Thiết bị bảo trì:</p>
                <p className="font-bold text-slate-800 dark:text-white">
                  {equipment.find((e) => e.id === selectedEquipId)?.name}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Trạng thái kỹ thuật sau khi vệ sinh</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCleanStatus("Good")}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      cleanStatus === "Good"
                        ? "bg-emerald-50 border-emerald-600 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-450"
                        : "border-slate-200 dark:border-slate-800 text-slate-500"
                    }`}
                  >
                    Hoạt động tốt (Good)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCleanStatus("Needs Maintenance")}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      cleanStatus === "Needs Maintenance"
                        ? "bg-rose-50 border-rose-600 text-rose-800 dark:bg-rose-950/40 dark:text-rose-455"
                        : "border-slate-200 dark:border-slate-800 text-slate-500"
                    }`}
                  >
                    Báo lỗi kỹ thuật
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Chi tiết công việc / Ghi chú *</label>
                <textarea
                  required
                  placeholder="Ví dụ: Đã rửa cối, tráng nước ấm, kiểm tra dây cắm điện an toàn..."
                  value={cleanNotes}
                  onChange={(e) => setCleanNotes(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-sm h-24 text-slate-800 dark:text-white outline-none resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
                >
                  Xác nhận lưu nhật ký
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
