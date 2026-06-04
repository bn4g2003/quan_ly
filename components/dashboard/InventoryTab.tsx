"use client";

import React, { useState, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { Item } from "@/lib/types";
import {
  Search,
  Filter,
  Plus,
  ArrowDown,
  ArrowUp,
  ShoppingCart,
  AlertTriangle,
  History,
  Download,
  Scan,
  Edit,
  Check,
  CheckCircle,
  FileSpreadsheet
} from "lucide-react";

export const InventoryTab: React.FC = () => {
  const {
    items,
    stockLogs,
    expirationItems,
    currentRole,
    currentUser,
    currentBranch,
    addItem,
    updateItem,
    logStockTransaction,
    openItemLogModalId,
    setOpenItemLogModalId
  } = useAppStore();

  const [subTab, setSubTab] = useState<"catalog" | "logs" | "expiry">("catalog");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Tất cả");
  const [statusFilter, setStatusFilter] = useState("Tất cả"); // Tất cả / Tồn kho thấp / Hết hàng / An toàn

  // Barcode Scanner Simulator State
  const [scannerInput, setScannerInput] = useState("");
  const [scannerMessage, setScannerMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Modals state
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [selectedItemIdForTrans, setSelectedItemIdForTrans] = useState("");

  // Edit Item State
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  // Add/Edit Item form state
  const [newItemName, setNewItemName] = useState("");
  const [newItemCategory, setNewItemCategory] = useState<Item["category"]>("Fruits");
  const [newItemUnit, setNewItemUnit] = useState("kg");
  const [newItemPrice, setNewItemPrice] = useState(20000);
  const [newItemBarcode, setNewItemBarcode] = useState("");
  const [newItemInitialStock, setNewItemInitialStock] = useState(10);
  const [newItemSafetyStock, setNewItemSafetyStock] = useState(5);

  // Transaction form state
  const [transType, setTransType] = useState<'IN' | 'OUT' | 'ORDER'>("IN");
  const [transQuantity, setTransQuantity] = useState(5);
  const [transNotes, setTransNotes] = useState("");

  const categories: Item["category"][] = [
    "Fruits",
    "Milk/Dairy",
    "Coffee",
    "Syrups/Sweeteners",
    "Packaging",
    "Cleaning",
    "Others"
  ];

  // Route log modal from header click
  useEffect(() => {
    if (openItemLogModalId) {
      setSelectedItemIdForTrans(openItemLogModalId);
      setShowTransactionModal(true);
      setOpenItemLogModalId(""); // Clear trigger
    }
  }, [openItemLogModalId, setOpenItemLogModalId]);

  // Filtering items
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.barcode.includes(searchTerm);
    const matchesCategory = categoryFilter === "Tất cả" || item.category === categoryFilter;

    let matchesStatus = true;
    const isOutOfStock = item.currentStock === 0;
    const isLowStock = item.currentStock <= item.safetyStock && item.currentStock > 0;

    if (statusFilter === "Tồn kho thấp") {
      matchesStatus = isLowStock;
    } else if (statusFilter === "Hết hàng") {
      matchesStatus = isOutOfStock;
    } else if (statusFilter === "An toàn") {
      matchesStatus = !isOutOfStock && !isLowStock;
    }

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Handle barcode scanning simulation
  const handleScanSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scannerInput) return;

    const foundItem = items.find((i) => i.barcode === scannerInput || i.name.toLowerCase().includes(scannerInput.toLowerCase()));
    if (foundItem) {
      setScannerMessage({ text: `Phát hiện: ${foundItem.name} (${foundItem.currentStock} ${foundItem.unit})`, type: "success" });
      setSelectedItemIdForTrans(foundItem.id);
      setTimeout(() => {
        setShowTransactionModal(true);
        setScannerInput("");
        setScannerMessage(null);
      }, 800);
    } else {
      setScannerMessage({ text: "Không tìm thấy barcode / vật tư này!", type: "error" });
      setTimeout(() => setScannerMessage(null), 2000);
    }
  };

  const handleAddItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName) return;

    if (editingItem) {
      // Update item logic
      await updateItem({
        ...editingItem,
        name: newItemName,
        category: newItemCategory,
        unit: newItemUnit,
        price: newItemPrice,
        barcode: newItemBarcode,
        safetyStock: newItemSafetyStock
      });
      setEditingItem(null);
    } else {
      // Add new item
      await addItem({
        name: newItemName,
        category: newItemCategory,
        unit: newItemUnit,
        price: newItemPrice,
        barcode: newItemBarcode || `893${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        initialStock: newItemInitialStock,
        safetyStock: newItemSafetyStock
      });
    }

    // Reset form
    setNewItemName("");
    setNewItemBarcode("");
    setNewItemInitialStock(10);
    setNewItemSafetyStock(5);
    setShowAddItemModal(false);
  };

  const handleTransactionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemIdForTrans || transQuantity <= 0) return;
    await logStockTransaction(selectedItemIdForTrans, transType, transQuantity, transNotes);
    // Reset form
    setTransQuantity(5);
    setTransNotes("");
    setShowTransactionModal(false);
  };

  // CSV Export functions
  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportCatalogCSV = () => {
    let csv = "Mã barcode,Tên vật tư,Danh mục,Đơn vị,Tồn hiện tại,Mức an toàn,Đơn giá nhập (VND)\n";
    filteredItems.forEach((item) => {
      csv += `"${item.barcode}","${item.name}","${item.category}","${item.unit}",${item.currentStock},${item.safetyStock},${item.price}\n`;
    });
    downloadCSV(csv, `danh_muc_kho_${currentBranch.replace(/\s+/g, "_")}.csv`);
  };

  const exportLogsCSV = () => {
    let csv = "Thời gian,Mặt hàng,Loại giao dịch,Số lượng,Đơn vị,Người thực hiện,Ghi chú\n";
    stockLogs.forEach((log) => {
      csv += `"${new Date(log.timestamp).toLocaleString("vi-VN")}","${log.itemName}","${log.type}",${log.quantity},"${log.unit}","${log.performer}","${log.notes}"\n`;
    });
    downloadCSV(csv, `nhat_ky_kho_${currentBranch.replace(/\s+/g, "_")}.csv`);
  };

  const formatVND = (num: number) => {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(num);
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs font-semibold">
      {/* Tab controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Kho & Vật tư</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">Quản lý kho nguyên vật liệu thô, lịch sử giao dịch và hạn dùng.</p>
        </div>

        {/* Sub-tab toggles */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-gray-800/80 p-1 rounded-xl w-fit self-start sm:self-center">
          <button
            onClick={() => setSubTab("catalog")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              subTab === "catalog"
                ? "bg-white dark:bg-gray-700 text-slate-800 dark:text-white shadow-xs"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            Danh mục Vật tư
          </button>
          <button
            onClick={() => setSubTab("logs")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              subTab === "logs"
                ? "bg-white dark:bg-gray-700 text-slate-800 dark:text-white shadow-xs"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            Nhật ký Nhập/Xuất
          </button>
          <button
            onClick={() => setSubTab("expiry")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1 ${
              subTab === "expiry"
                ? "bg-white dark:bg-gray-700 text-slate-800 dark:text-white shadow-xs"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            Cảnh báo Hạn Dùng
            {expirationItems.filter(e => e.status !== "fresh").length > 0 && (
              <span className="h-2 w-2 rounded-full bg-rose-500" />
            )}
          </button>
        </div>
      </div>

      {/* Main Views */}
      {subTab === "catalog" && (
        <div className="space-y-4">
          {/* Scanner & Filters row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-2.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm tên vật tư hoặc barcode..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 rounded-xl outline-none focus:border-emerald-500 text-slate-800 dark:text-white"
              />
            </div>

            {/* Simulated QR/Barcode Scanner Input */}
            <form onSubmit={handleScanSimulate} className="flex gap-2">
              <div className="relative flex-1">
                <Scan className="absolute left-3.5 top-2.5 h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
                <input
                  type="text"
                  placeholder="Quét mã vạch (Nhập / dán mã)..."
                  value={scannerInput}
                  onChange={(e) => setScannerInput(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2 border rounded-xl outline-none text-slate-800 dark:text-white ${
                    scannerMessage
                      ? scannerMessage.type === "success"
                        ? "border-emerald-500 bg-emerald-50/10"
                        : "border-rose-500 bg-rose-50/10"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900"
                  }`}
                />
              </div>
              <button
                type="submit"
                className="bg-slate-100 hover:bg-slate-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-slate-700 dark:text-slate-350 px-3 py-2 rounded-xl transition-all"
              >
                Quét
              </button>
            </form>

            {/* Filter selectors */}
            <div className="flex gap-2 justify-end">
              {/* Category Filter */}
              <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 px-3 py-2 rounded-xl">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-transparent text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
                >
                  <option value="Tất cả">Mọi danh mục</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Stock Status Filter */}
              <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 px-3 py-2 rounded-xl">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-transparent text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
                >
                  <option value="Tất cả">Mọi tồn kho</option>
                  <option value="An toàn">An toàn</option>
                  <option value="Tồn kho thấp">Tồn kho thấp</option>
                  <option value="Hết hàng">Hết hàng</option>
                </select>
              </div>
            </div>
          </div>

          {/* Scanner notifications */}
          {scannerMessage && (
            <div className={`p-2.5 rounded-xl text-center text-xs animate-fade-in border ${
              scannerMessage.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-950/40"
                : "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-950/40"
            }`}>
              {scannerMessage.text}
            </div>
          )}

          {/* Action Row: CSV and Item Add */}
          <div className="flex justify-between items-center bg-slate-50 dark:bg-gray-900/40 p-3 rounded-2xl border border-slate-150 dark:border-slate-850">
            <button
              onClick={exportCatalogCSV}
              className="flex items-center gap-1.5 hover:text-emerald-700 text-slate-600 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Tải CSV Danh mục
            </button>

            {currentRole === "CEO" && (
              <button
                onClick={() => {
                  setEditingItem(null);
                  setNewItemName("");
                  setNewItemBarcode("");
                  setNewItemInitialStock(10);
                  setNewItemSafetyStock(5);
                  setShowAddItemModal(true);
                }}
                className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Thêm vật tư mới
              </button>
            )}
          </div>

          {/* Items Table Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-gray-900/40 text-slate-400 font-bold">
                    <th className="px-5 py-3.5">Tên vật tư</th>
                    <th className="px-5 py-3.5">Danh mục</th>
                    <th className="px-5 py-3.5">Đơn vị</th>
                    <th className="px-5 py-3.5">Hiện tồn</th>
                    <th className="px-5 py-3.5">Mức an toàn</th>
                    <th className="px-5 py-3.5">Trạng thái</th>
                    {currentRole === "CEO" && <th className="px-5 py-3.5">Đơn giá nhập</th>}
                    <th className="px-5 py-3.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-700 dark:text-slate-300">
                  {filteredItems.map((item) => {
                    const isOutOfStock = item.currentStock === 0;
                    const isLowStock = item.currentStock <= item.safetyStock;

                    let statusBadge = (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 text-[10px] text-emerald-700 dark:text-emerald-400">
                        An toàn
                      </span>
                    );
                    if (isOutOfStock) {
                      statusBadge = (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 text-[10px] text-rose-700 dark:text-rose-400">
                          Hết hàng
                        </span>
                      );
                    } else if (isLowStock) {
                      statusBadge = (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-[10px] text-amber-700 dark:text-amber-400">
                          Tồn kho thấp
                        </span>
                      );
                    }

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/40 dark:hover:bg-gray-800/40 transition-colors">
                        <td className="px-5 py-3.5">
                          <p className="font-bold text-slate-800 dark:text-white">{item.name}</p>
                          <p className="text-[10px] text-slate-400 font-normal mt-0.5">Code: {item.barcode}</p>
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{item.category}</td>
                        <td className="px-5 py-3.5 font-normal text-slate-400">{item.unit}</td>
                        <td className="px-5 py-3.5 font-bold text-slate-850 dark:text-white">{item.currentStock}</td>
                        <td className="px-5 py-3.5 font-normal text-slate-400">{item.safetyStock}</td>
                        <td className="px-5 py-3.5">{statusBadge}</td>
                        {currentRole === "CEO" && (
                          <td className="px-5 py-3.5 text-slate-850 dark:text-white">{formatVND(item.price)}</td>
                        )}
                        <td className="px-5 py-3.5 text-right space-x-2">
                          {currentRole === "CEO" && (
                            <button
                              onClick={() => {
                                setEditingItem(item);
                                setNewItemName(item.name);
                                setNewItemCategory(item.category);
                                setNewItemUnit(item.unit);
                                setNewItemPrice(item.price);
                                setNewItemBarcode(item.barcode);
                                setNewItemSafetyStock(item.safetyStock);
                                setShowAddItemModal(true);
                              }}
                              className="inline-flex items-center gap-0.5 text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 bg-blue-50 dark:bg-blue-950/20 px-2 py-1.5 rounded-lg transition-colors cursor-pointer"
                            >
                              <Edit className="h-3.5 w-3.5" />
                              Sửa
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setSelectedItemIdForTrans(item.id);
                              setShowTransactionModal(true);
                            }}
                            className="inline-flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-350 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            <History className="h-3.5 w-3.5" />
                            Log kho
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredItems.length === 0 && (
                    <tr>
                      <td colSpan={currentRole === "CEO" ? 8 : 7} className="px-5 py-8 text-center text-slate-400 font-normal">
                        Không tìm thấy vật tư nào phù hợp bộ lọc.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === "logs" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-50 dark:bg-gray-900/40 p-3 rounded-2xl border border-slate-150 dark:border-slate-850">
            <h3 className="font-bold text-slate-800 dark:text-white text-xs uppercase tracking-wider flex items-center gap-1">
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              Sổ giao dịch kho vật tư
            </h3>

            <button
              onClick={exportLogsCSV}
              className="flex items-center gap-1.5 hover:text-emerald-700 text-slate-650 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Xuất CSV Nhật ký
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-gray-900/40 text-slate-400 font-bold">
                    <th className="px-5 py-3">Thời gian</th>
                    <th className="px-5 py-3">Mặt hàng</th>
                    <th className="px-5 py-3">Loại giao dịch</th>
                    <th className="px-5 py-3">Số lượng</th>
                    <th className="px-5 py-3">Đơn vị</th>
                    <th className="px-5 py-3">Người thực hiện</th>
                    <th className="px-5 py-3">Ghi chú / Lý do</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-700 dark:text-slate-300">
                  {stockLogs.map((log) => {
                    let typeBadge = (
                      <span className="inline-flex items-center gap-1 rounded bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 text-[9px] text-blue-700 dark:text-blue-450">
                        <ShoppingCart className="h-2.5 w-2.5" /> Đặt hàng
                      </span>
                    );
                    if (log.type === "IN") {
                      typeBadge = (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 text-[9px] text-emerald-700 dark:text-emerald-400">
                          <ArrowDown className="h-2.5 w-2.5" /> Nhập kho
                        </span>
                      );
                    } else if (log.type === "OUT") {
                      typeBadge = (
                        <span className="inline-flex items-center gap-1 rounded bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 text-[9px] text-rose-700 dark:text-rose-450">
                          <ArrowUp className="h-2.5 w-2.5" /> Xuất kho
                        </span>
                      );
                    }

                    return (
                      <tr key={log.id} className="hover:bg-slate-50/40 dark:hover:bg-gray-800/40 transition-colors">
                        <td className="px-5 py-3 text-slate-400 font-normal">
                          {new Date(log.timestamp).toLocaleString("vi-VN")}
                        </td>
                        <td className="px-5 py-3 font-bold text-slate-850 dark:text-white">{log.itemName}</td>
                        <td className="px-5 py-3">{typeBadge}</td>
                        <td className="px-5 py-3 font-bold">{log.quantity}</td>
                        <td className="px-5 py-3 font-normal text-slate-400">{log.unit}</td>
                        <td className="px-5 py-3 font-normal text-slate-500 dark:text-slate-400">{log.performer}</td>
                        <td className="px-5 py-3 text-slate-500 dark:text-slate-400 font-normal italic">{log.notes || "-"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === "expiry" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">Quản lý hạn sử dụng của nguyên liệu</h3>
              <p className="text-[10px] text-slate-400">Theo dõi chất lượng, vệ sinh an toàn thực phẩm của các lô hàng tươi.</p>
            </div>
            <span className="flex items-center gap-1 text-[10px] bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 px-2.5 py-1 rounded-lg font-bold">
              <AlertTriangle className="h-3.5 w-3.5" /> Yêu cầu kiểm tra định kỳ
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {expirationItems.map((exp) => {
              const daysLeft = Math.round(
                (new Date(exp.expiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24)
              );

              let cardBorder = "border-slate-200 dark:border-slate-800";
              let statusLabel = "An toàn";
              let badgeStyle = "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-450";

              if (exp.status === "expired" || daysLeft < 0) {
                cardBorder = "border-rose-400 dark:border-rose-900";
                statusLabel = "Đã hết hạn";
                badgeStyle = "bg-rose-50 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400";
              } else if (exp.status === "warning" || daysLeft <= 3) {
                cardBorder = "border-amber-400 dark:border-amber-900";
                statusLabel = `Cận hạn (${daysLeft} ngày)`;
                badgeStyle = "bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400";
              }

              return (
                <div key={exp.id} className={`rounded-2xl border-2 bg-white dark:bg-gray-900 p-5 shadow-xs flex flex-col justify-between ${cardBorder}`}>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${badgeStyle}`}>
                        {statusLabel}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        Mã lô: {exp.batchNumber}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-white text-sm">{exp.itemName}</h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Số lượng: <strong>{exp.quantity} {exp.unit}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-3 mt-4 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-semibold text-slate-400">Hạn dùng đến:</p>
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-350">
                        {new Date(exp.expiryDate).toLocaleDateString("vi-VN")}
                      </p>
                    </div>

                    {(exp.status === "expired" || exp.status === "warning") && (
                      <button
                        onClick={async () => {
                          await logStockTransaction(
                            exp.itemId,
                            "OUT",
                            exp.quantity,
                            exp.status === "expired" ? `Hủy lô lỗi hạn ${exp.batchNumber}` : `Xuất sớm do sắp hết hạn ${exp.batchNumber}`
                          );
                        }}
                        className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                          exp.status === "expired"
                            ? "bg-rose-500 hover:bg-rose-600 text-white"
                            : "bg-amber-500 hover:bg-amber-600 text-white"
                        }`}
                      >
                        {exp.status === "expired" ? "Hủy tiêu hủy" : "Xuất sử dụng ngay"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL 1: ADD / EDIT ITEM */}
      {showAddItemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-800 dark:text-white text-base">
                {editingItem ? "Sửa vật tư kho" : "Thêm vật tư kho mới"}
              </h3>
              <button
                onClick={() => {
                  setShowAddItemModal(false);
                  setEditingItem(null);
                }}
                className="text-slate-400 hover:text-slate-650 text-sm font-bold"
              >
                Đóng
              </button>
            </div>
            <form onSubmit={handleAddItemSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tên vật tư *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Bơ Sáp Daklak"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Danh mục</label>
                  <select
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value as Item["category"])}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3 py-2 text-sm dark:bg-gray-900 text-slate-800 dark:text-white"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Đơn vị tính</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: kg, lít, hộp, gói"
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {!editingItem && (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Số lượng ban đầu</label>
                    <input
                      type="number"
                      min={0}
                      value={newItemInitialStock}
                      onChange={(e) => setNewItemInitialStock(Number(e.target.value))}
                      className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white"
                    />
                  </div>
                )}
                <div className={editingItem ? "col-span-2" : ""}>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Mức tồn an toàn</label>
                  <input
                    type="number"
                    min={0}
                    value={newItemSafetyStock}
                    onChange={(e) => setNewItemSafetyStock(Number(e.target.value))}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Giá nhập (VND/đơn vị)</label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(Number(e.target.value))}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Barcode / QR Code</label>
                <input
                  type="text"
                  placeholder="Mã số vạch (để trống tự sinh)"
                  value={newItemBarcode}
                  onChange={(e) => setNewItemBarcode(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
                >
                  Xác nhận lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: LOG TRANSACTION */}
      {showTransactionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-800 dark:text-white text-base">Ghi nhận giao dịch kho</h3>
              <button
                onClick={() => setShowTransactionModal(false)}
                className="text-slate-400 hover:text-slate-650 text-sm font-bold"
              >
                Đóng
              </button>
            </div>
            <form onSubmit={handleTransactionSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Mặt hàng chọn</label>
                <select
                  value={selectedItemIdForTrans}
                  onChange={(e) => setSelectedItemIdForTrans(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3 py-2 text-sm dark:bg-gray-900 text-slate-800 dark:text-white"
                >
                  <option value="" disabled>-- Chọn mặt hàng trong kho --</option>
                  {items.map((i) => (
                    <option key={i.id} value={i.id}>{i.name} (Hiện tồn: {i.currentStock} {i.unit})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Loại biến động</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setTransType("IN")}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      transType === "IN"
                        ? "bg-emerald-50 border-emerald-600 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-450"
                        : "border-slate-200 dark:border-slate-800 text-slate-500"
                    }`}
                  >
                    NHẬP (IN)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransType("OUT")}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      transType === "OUT"
                        ? "bg-rose-50 border-rose-600 text-rose-800 dark:bg-rose-950/40 dark:text-rose-450"
                        : "border-slate-200 dark:border-slate-800 text-slate-500"
                    }`}
                  >
                    XUẤT (OUT)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransType("ORDER")}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      transType === "ORDER"
                        ? "bg-blue-50 border-blue-600 text-blue-800 dark:bg-blue-950/40 dark:text-blue-450"
                        : "border-slate-200 dark:border-slate-800 text-slate-500"
                    }`}
                  >
                    ĐẶT HÀNG
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Số lượng giao dịch</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={transQuantity}
                  onChange={(e) => setTransQuantity(Number(e.target.value))}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Ghi chú / Lý do thực hiện</label>
                <textarea
                  placeholder="Ví dụ: Xuất bán lẻ pha chế, nhập hàng định kỳ từ NCC..."
                  value={transNotes}
                  onChange={(e) => setTransNotes(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-sm h-20 text-slate-800 dark:text-white outline-none resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
                >
                  Xác nhận ghi log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
