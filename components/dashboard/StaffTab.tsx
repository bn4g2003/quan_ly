"use client";

import React, { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Staff } from "@/lib/types";
import {
  Search,
  Plus,
  QrCode,
  Mail,
  Phone,
  MapPin,
  X,
  UserCheck,
  Edit,
  Trash2,
  Scan,
  CheckCircle,
  AlertCircle
} from "lucide-react";

export const StaffTab: React.FC = () => {
  const {
    staffList,
    currentRole,
    currentUser,
    setCurrentUser,
    addStaff,
    updateStaffRoleAndBranch,
    deleteStaff,
    branches
  } = useAppStore();

  const [searchTerm, setSearchTerm] = useState("");

  // Simulated QR Scanner State
  const [qrScannerInput, setQrScannerInput] = useState("");
  const [scannerMessage, setScannerMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Modals state
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState<Staff | null>(null);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);

  // Add / Edit Staff Form State
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPhone, setStaffPhone] = useState("");
  const [staffRole, setStaffRole] = useState<'CEO' | 'Manager' | 'Staff'>("Staff");
  const [staffBranch, setStaffBranch] = useState("Quận 1");

  // Filtering staff
  const filteredStaff = staffList.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.branch.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle staff QR scanning simulation (Log in as scanned staff)
  const handleQRScanSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrScannerInput) return;

    const foundStaff = staffList.find((s) => s.qrCode === qrScannerInput || s.name.toLowerCase().includes(qrScannerInput.toLowerCase()));
    if (foundStaff) {
      setScannerMessage({
        text: `Đăng nhập thành công: ${foundStaff.name} (${foundStaff.role} - ${foundStaff.branch})`,
        type: "success"
      });
      setTimeout(() => {
        setCurrentUser(foundStaff);
        setQrScannerInput("");
        setScannerMessage(null);
      }, 1000);
    } else {
      setScannerMessage({ text: "Mã QR nhân sự không khớp hoặc không hợp lệ!", type: "error" });
      setTimeout(() => setScannerMessage(null), 2000);
    }
  };

  const handleAddStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName || !staffEmail) return;

    if (editingStaff) {
      // Edit role and branch
      await updateStaffRoleAndBranch(editingStaff.id, staffRole, staffBranch);
      setEditingStaff(null);
    } else {
      // Add new employee
      await addStaff({
        name: staffName,
        email: staffEmail,
        phone: staffPhone,
        role: staffRole,
        branch: staffBranch
      });
    }

    // Reset Form
    setStaffName("");
    setStaffEmail("");
    setStaffPhone("");
    setStaffRole("Staff");
    setShowAddStaffModal(false);
  };

  const handleDeleteClick = async (staffId: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa nhân viên này khỏi hệ thống không? Hành động này không thể hoàn tác.")) {
      await deleteStaff(staffId);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs font-semibold">
      {/* Title bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Nhân sự & Phân quyền</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">Danh mục hồ sơ nhân sự, quản lý vai trò truy cập và quét thẻ QR định danh ca trực.</p>
        </div>

        {currentRole === "CEO" && (
          <button
            onClick={() => {
              setEditingStaff(null);
              setStaffName("");
              setStaffEmail("");
              setStaffPhone("");
              setStaffRole("Staff");
              setStaffBranch("Quận 1");
              setShowAddStaffModal(true);
            }}
            className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white font-bold px-3.5 py-2 rounded-xl shadow-xs transition-colors self-start sm:self-center cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Tuyển nhân viên mới
          </button>
        )}
      </div>

      {/* Search & QR Scanner simulation bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-2.5 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm nhân viên theo tên, email, chức vụ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 rounded-xl outline-none focus:border-emerald-500 text-slate-800 dark:text-white"
          />
        </div>

        {/* QR Scanner Simulator */}
        <form onSubmit={handleQRScanSimulate} className="flex gap-2">
          <div className="relative flex-1">
            <Scan className="absolute left-3.5 top-2.5 h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
            <input
              type="text"
              placeholder="Quét mã QR nhân viên (Nhập mã hoặc tên để đăng nhập)..."
              value={qrScannerInput}
              onChange={(e) => setQrScannerInput(e.target.value)}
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
            className="bg-slate-100 hover:bg-slate-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-slate-700 dark:text-slate-350 px-3.5 py-2 rounded-xl transition-all"
          >
            Quét thẻ
          </button>
        </form>
      </div>

      {/* QR scanner feedback */}
      {scannerMessage && (
        <div className={`p-2.5 rounded-xl text-center text-xs animate-fade-in border ${
          scannerMessage.type === "success"
            ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-950/40"
            : "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-950/40"
        }`}>
          {scannerMessage.text}
        </div>
      )}

      {/* Staff profiles list */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredStaff.map((staff) => {
          const isMe = currentUser.id === staff.id;
          return (
            <div
              key={staff.id}
              className={`rounded-2xl border bg-white dark:bg-gray-900 p-5 shadow-xs flex flex-col justify-between gap-5 hover:border-slate-355 dark:hover:border-slate-700 transition-all ${
                isMe ? "border-2 border-emerald-500 dark:border-emerald-500 shadow-md" : "border-slate-200 dark:border-slate-800"
              }`}
            >
              <div className="flex items-start gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={staff.avatar}
                  alt={staff.name}
                  className="h-14 w-14 rounded-2xl bg-slate-100 border border-slate-100 dark:border-slate-850"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 justify-between">
                    <h4 className="font-bold text-slate-850 dark:text-white text-sm truncate flex-1">
                      {staff.name}
                    </h4>
                    {isMe && (
                      <span className="text-[8px] font-bold bg-emerald-500 text-white px-1.5 py-0.5 rounded-sm shrink-0">
                        BẠN
                      </span>
                    )}
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded mt-1.5 px-1.5 py-0.5 text-[9px] font-bold ${
                    staff.role === "CEO"
                      ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400"
                      : staff.role === "Manager"
                      ? "bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400"
                      : "bg-slate-50 text-slate-650 dark:bg-gray-800 dark:text-slate-350"
                  }`}>
                    <UserCheck className="h-2.5 w-2.5" />
                    {staff.role}
                  </span>
                </div>
              </div>

              {/* Contact info list */}
              <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{staff.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>{staff.phone || "Chưa cập nhật"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>Chi nhánh: <strong>{staff.branch}</strong></span>
                </div>
              </div>

              {/* Actions row */}
              <div className="flex gap-2">
                <button
                  onClick={() => setShowQRModal(staff)}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs font-bold text-slate-650 hover:text-emerald-700 bg-slate-50 hover:bg-emerald-50 dark:text-slate-400 dark:hover:text-emerald-400 dark:bg-gray-800/40 dark:hover:bg-emerald-950/30 rounded-xl transition-all border border-slate-150 dark:border-slate-800 cursor-pointer"
                >
                  <QrCode className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  QR Card
                </button>

                {currentRole === "CEO" && (
                  <>
                    <button
                      onClick={() => {
                        setEditingStaff(staff);
                        setStaffName(staff.name);
                        setStaffEmail(staff.email);
                        setStaffPhone(staff.phone);
                        setStaffRole(staff.role);
                        setStaffBranch(staff.branch);
                        setShowAddStaffModal(true);
                      }}
                      className="p-1.5 border border-slate-150 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-gray-800 hover:text-blue-500 text-slate-400 cursor-pointer"
                      title="Sửa quyền hạn"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    {!isMe && (
                      <button
                        onClick={() => handleDeleteClick(staff.id)}
                        className="p-1.5 border border-slate-155 dark:border-slate-800 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-500 text-slate-450 cursor-pointer"
                        title="Sa thải nhân viên"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL 1: ADD / EDIT STAFF */}
      {showAddStaffModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-800 dark:text-white text-base">
                {editingStaff ? `Phân quyền: ${editingStaff.name}` : "Tuyển nhân viên mới"}
              </h3>
              <button
                onClick={() => {
                  setShowAddStaffModal(false);
                  setEditingStaff(null);
                }}
                className="text-slate-400 hover:text-slate-650 text-sm font-bold"
              >
                Đóng
              </button>
            </div>
            <form onSubmit={handleAddStaffSubmit} className="space-y-4 mt-4 text-xs font-semibold">
              {!editingStaff && (
                <>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Họ và tên nhân viên *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Hoàng Đức Nam"
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Địa chỉ Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="name.staff@juicetime.vn"
                      value={staffEmail}
                      onChange={(e) => setStaffEmail(e.target.value)}
                      className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Số điện thoại liên hệ</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: 0987654321"
                      value={staffPhone}
                      onChange={(e) => setStaffPhone(e.target.value)}
                      className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white"
                    />
                  </div>
                </>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Quyền truy cập (Vai trò)</label>
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value as Staff["role"])}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3 py-2 text-xs dark:bg-gray-900 text-slate-800 dark:text-white"
                  >
                    <option value="Staff">Staff (Nhân viên)</option>
                    <option value="Manager">Manager (Cửa hàng trưởng)</option>
                    <option value="CEO">CEO (Quản trị cao cấp)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Chi nhánh làm việc</label>
                  <select
                    value={staffBranch}
                    onChange={(e) => setStaffBranch(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3 py-2 text-xs dark:bg-gray-900 text-slate-800 dark:text-white"
                  >
                    {branches.map((b, idx) => (
                      <option key={idx} value={b}>{b}</option>
                    ))}
                    <option value="Tất cả">Tất cả chi nhánh</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  {editingStaff ? "Cập nhật quyền" : "Xác nhận đăng ký"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: MOCK STAFF QR BADGE */}
      {showQRModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-xs rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-6 shadow-2xl animate-fade-in text-center flex flex-col items-center gap-4">
            <div className="w-full flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Thẻ căn cước vận hành</span>
              <button
                onClick={() => setShowQRModal(null)}
                className="text-slate-400 hover:text-slate-650"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="space-y-1">
              <h4 className="font-bold text-slate-850 dark:text-white text-sm">{showQRModal.name}</h4>
              <p className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-450 uppercase">
                {showQRModal.role} • {showQRModal.branch}
              </p>
            </div>

            {/* QR block visual mock */}
            <div className="h-40 w-40 bg-slate-50 dark:bg-gray-950 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-center items-center gap-2 relative">
              <div className="grid grid-cols-5 grid-rows-5 gap-1.5 w-28 h-28 opacity-85">
                <div className="bg-slate-805 bg-slate-800 dark:bg-slate-350 rounded" />
                <div className="bg-slate-800 dark:bg-slate-350 rounded" />
                <div className="bg-transparent" />
                <div className="bg-slate-800 dark:bg-slate-350 rounded" />
                <div className="bg-slate-800 dark:bg-slate-350 rounded" />

                <div className="bg-slate-800 dark:bg-slate-350 rounded" />
                <div className="bg-transparent" />
                <div className="bg-slate-800 dark:bg-slate-350 rounded" />
                <div className="bg-transparent" />
                <div className="bg-slate-800 dark:bg-slate-350 rounded" />

                <div className="bg-transparent" />
                <div className="bg-slate-800 dark:bg-slate-350 rounded" />
                <div className="bg-transparent" />
                <div className="bg-slate-800 dark:bg-slate-350 rounded" />
                <div className="bg-transparent" />

                <div className="bg-slate-800 dark:bg-slate-350 rounded" />
                <div className="bg-transparent" />
                <div className="bg-slate-800 dark:bg-slate-350 rounded" />
                <div className="bg-transparent" />
                <div className="bg-slate-800 dark:bg-slate-350 rounded" />

                <div className="bg-slate-800 dark:bg-slate-350 rounded" />
                <div className="bg-slate-800 dark:bg-slate-350 rounded" />
                <div className="bg-transparent" />
                <div className="bg-slate-800 dark:bg-slate-350 rounded" />
                <div className="bg-slate-800 dark:bg-slate-350 rounded" />
              </div>
              <span className="text-[8px] font-mono text-slate-400 tracking-wider">
                {showQRModal.qrCode}
              </span>
            </div>

            <p className="text-[10px] font-medium leading-relaxed text-slate-500 dark:text-slate-400">
              Nhập mã định danh <strong>{showQRModal.qrCode}</strong> vào thanh quét QR phía trên để giả lập quẹt thẻ đăng nhập làm việc nhanh.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
