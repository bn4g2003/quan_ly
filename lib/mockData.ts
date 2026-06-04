import { Item, StockLog, ExpirationItem, ChecklistTask, CleaningLog, Equipment, Staff, Recipe, CashflowRecord } from "./types";

export const initialItems: Item[] = [
  { id: "item_1", name: "Bơ Sáp Daklak", category: "Fruits", unit: "kg", price: 45000, barcode: "8930000000001", initialStock: 50, safetyStock: 15, currentStock: 28 },
  { id: "item_2", name: "Cam Sành Tiền Giang", category: "Fruits", unit: "kg", price: 25000, barcode: "8930000000002", initialStock: 100, safetyStock: 30, currentStock: 12 }, // Low stock!
  { id: "item_3", name: "Dâu Tây Đà Lạt", category: "Fruits", unit: "kg", price: 120000, barcode: "8930000000003", initialStock: 20, safetyStock: 5, currentStock: 8 },
  { id: "item_4", name: "Xoài Cát Chu", category: "Fruits", unit: "kg", price: 35000, barcode: "8930000000004", initialStock: 40, safetyStock: 10, currentStock: 0 }, // Out of stock!
  { id: "item_5", name: "Sữa Đặc Ngôi Sao Phương Nam", category: "Milk/Dairy", unit: "hộp", price: 18000, barcode: "8930000000005", initialStock: 60, safetyStock: 12, currentStock: 34 },
  { id: "item_6", name: "Sữa Tươi Tiệt Trùng Vinamilk", category: "Milk/Dairy", unit: "lít", price: 28000, barcode: "8930000000006", initialStock: 48, safetyStock: 12, currentStock: 15 },
  { id: "item_7", name: "Cà Phê Hạt Robusta Buôn Ma Thuột", category: "Coffee", unit: "kg", price: 150000, barcode: "8930000000007", initialStock: 30, safetyStock: 8, currentStock: 25 },
  { id: "item_8", name: "Đường Nước (Syrup)", category: "Syrups/Sweeteners", unit: "lít", price: 35000, barcode: "8930000000008", initialStock: 20, safetyStock: 5, currentStock: 18 },
  { id: "item_9", name: "Ly Giấy 12oz (Juice Time)", category: "Packaging", unit: "cái", price: 1200, barcode: "8930000000009", initialStock: 1000, safetyStock: 200, currentStock: 850 },
  { id: "item_10", name: "Ống Hút Giấy Phi 8", category: "Packaging", unit: "cái", price: 400, barcode: "8930000000010", initialStock: 1500, safetyStock: 300, currentStock: 1200 },
  { id: "item_11", name: "Dung Dịch Vệ Sinh Máy Xay", category: "Cleaning", unit: "chai", price: 95000, barcode: "8930000000111", initialStock: 10, safetyStock: 2, currentStock: 3 }
];

export const initialStockLogs: StockLog[] = [
  { id: "log_1", itemId: "item_1", itemName: "Bơ Sáp Daklak", type: "IN", quantity: 50, unit: "kg", timestamp: "2026-06-03T08:30:00Z", performer: "Huy Nguyễn", notes: "Nhập hàng nhà cung cấp Daklak sạch" },
  { id: "log_2", itemId: "item_2", itemName: "Cam Sành Tiền Giang", type: "IN", quantity: 100, unit: "kg", timestamp: "2026-06-03T08:45:00Z", performer: "Huy Nguyễn", notes: "Nhập hàng cam sành tươi phục vụ tuần mới" },
  { id: "log_3", itemId: "item_1", type: "OUT", quantity: 15, unit: "kg", itemName: "Bơ Sáp Daklak", timestamp: "2026-06-03T18:00:00Z", performer: "Linh Trần", notes: "Xuất pha chế trong ngày ca tối" },
  { id: "log_4", itemId: "item_2", type: "OUT", quantity: 40, unit: "kg", itemName: "Cam Sành Tiền Giang", timestamp: "2026-06-03T18:05:00Z", performer: "Linh Trần", notes: "Xuất vắt nước ép bán ca tối" },
  { id: "log_5", itemId: "item_4", type: "ORDER", quantity: 50, unit: "kg", itemName: "Xoài Cát Chu", timestamp: "2026-06-04T07:15:00Z", performer: "Huy Nguyễn", notes: "Đặt hàng khẩn cấp vì hết hàng trong kho" }
];

export const initialExpirationItems: ExpirationItem[] = [
  { id: "exp_1", itemId: "item_1", itemName: "Bơ Sáp Daklak", batchNumber: "B_AVO_0602", quantity: 15, unit: "kg", expiryDate: "2026-06-06T23:59:59Z", status: "fresh" },
  { id: "exp_2", itemId: "item_3", itemName: "Dâu Tây Đà Lạt", batchNumber: "B_STR_0603", quantity: 4, unit: "kg", expiryDate: "2026-06-05T23:59:59Z", status: "warning" }, // Hết hạn ngày mai!
  { id: "exp_3", itemId: "item_6", itemName: "Sữa Tươi Tiệt Trùng Vinamilk", batchNumber: "B_MILK_0525", quantity: 6, unit: "lít", expiryDate: "2026-06-02T23:59:59Z", status: "expired" } // Đã hết hạn!
];

export const initialChecklistTasks: ChecklistTask[] = [
  // Ca sáng (Opening) - Quận 1
  { id: "chk_1", taskName: "Nhận bàn giao ca, đếm tiền quỹ đầu ca (2.000.000đ)", category: "Cash Register", shift: "Opening", isCompleted: true, completedAt: "2026-06-04T06:35:00Z", completedBy: "Linh Trần", branch: "Quận 1" },
  { id: "chk_2", taskName: "Kiểm tra nhiệt độ tủ đông (<-18°C) và tủ mát (<4°C)", category: "Food Safety", shift: "Opening", isCompleted: true, completedAt: "2026-06-04T06:40:00Z", completedBy: "Linh Trần", branch: "Quận 1" },
  { id: "chk_3", taskName: "Rửa sạch hoa quả tươi và sơ chế sơ bộ (bơ, cam, xoài)", category: "Preparation", shift: "Opening", isCompleted: true, completedAt: "2026-06-04T07:10:00Z", completedBy: "Linh Trần", branch: "Quận 1" },
  { id: "chk_4", taskName: "Kiểm tra và chuẩn bị đá viên đầy các hộc quầy bar", category: "Preparation", shift: "Opening", isCompleted: false, branch: "Quận 1" },
  { id: "chk_5", taskName: "Lau sạch máy pha cà phê Espresso và máy ép hoa quả", category: "Cleaning", shift: "Opening", isCompleted: false, branch: "Quận 1" },

  // Ca tối (Closing) - Quận 1
  { id: "chk_6", taskName: "Cọ rửa toàn bộ máy xay sinh tố, máy ép trái cây và tráng nước sôi", category: "Cleaning", shift: "Closing", isCompleted: false, branch: "Quận 1" },
  { id: "chk_7", taskName: "Đổ rác, lau dọn sạch sàn nhà và khu vực quầy bar", category: "Cleaning", shift: "Closing", isCompleted: false, branch: "Quận 1" },
  { id: "chk_8", taskName: "Kiểm đếm hàng tồn quầy bar cuối ngày & lập phiếu xuất", category: "Preparation", shift: "Closing", isCompleted: false, branch: "Quận 1" },
  { id: "chk_9", taskName: "Kiểm tiền mặt tại két, đối chiếu phần mềm bán hàng POS", category: "Cash Register", shift: "Closing", isCompleted: false, branch: "Quận 1" },
  { id: "chk_10", taskName: "Khóa tủ tiền, tắt toàn bộ thiết bị điện (trừ tủ lạnh) và khóa cửa", category: "Store Close", shift: "Closing", isCompleted: false, branch: "Quận 1" },

  // Ca sáng (Opening) - Quận 3
  { id: "chk_11", taskName: "Nhận bàn giao ca, đếm tiền quỹ đầu ca (2.000.000đ)", category: "Cash Register", shift: "Opening", isCompleted: true, completedAt: "2026-06-04T06:45:00Z", completedBy: "Vy Nguyễn", branch: "Quận 3" },
  { id: "chk_12", taskName: "Kiểm tra nhiệt độ tủ đông (<-18°C) và tủ mát (<4°C)", category: "Food Safety", shift: "Opening", isCompleted: true, completedAt: "2026-06-04T06:50:00Z", completedBy: "Vy Nguyễn", branch: "Quận 3" },
  { id: "chk_13", taskName: "Kiểm tra hộc đá viên và hoa quả tươi", category: "Preparation", shift: "Opening", isCompleted: true, completedAt: "2026-06-04T07:15:00Z", completedBy: "Vy Nguyễn", branch: "Quận 3" }
];

export const initialEquipment: Equipment[] = [
  { id: "eq_1", name: "Máy Pha Cà Phê Espresso Casadio 1 Group", status: "Active", lastCleaned: "2026-06-03T18:30:00Z", nextCleaning: "2026-06-04T18:30:00Z" },
  { id: "eq_2", name: "Máy Ép Trái Cây Chậm Hurom H200", status: "Cleaning Due", lastCleaned: "2026-06-03T12:00:00Z", nextCleaning: "2026-06-04T06:00:00Z" }, // Cleaning due!
  { id: "eq_3", name: "Máy Xay Sinh Tố Vitamix Drink Machine", status: "Active", lastCleaned: "2026-06-03T21:00:00Z", nextCleaning: "2026-06-04T21:00:00Z" },
  { id: "eq_4", name: "Tủ Mát Sanaky 400 Lít", status: "Active", lastCleaned: "2026-05-30T10:00:00Z", nextCleaning: "2026-06-06T10:00:00Z" },
  { id: "eq_5", name: "Máy Làm Đá Viên Hải Âu 60kg", status: "Maintenance Needed", lastCleaned: "2026-05-15T09:00:00Z", nextCleaning: "2026-06-05T09:00:00Z" } // Maintenance needed!
];

export const initialCleaningLogs: CleaningLog[] = [
  { id: "c_log_1", deviceId: "eq_1", deviceName: "Máy Pha Cà Phê Espresso Casadio 1 Group", cleanedAt: "2026-06-03T18:30:00Z", cleanedBy: "Linh Trần", status: "Good", notes: "Vệ sinh headgroup bằng bột chuyên dụng thuốc máy" },
  { id: "c_log_2", deviceId: "eq_3", deviceName: "Máy Xay Sinh Tố Vitamix Drink Machine", cleanedAt: "2026-06-03T21:00:00Z", cleanedBy: "Linh Trần", status: "Good", notes: "Rửa cối, cọ sạch lưỡi dao và lau phần thân máy" }
];

export const initialStaff: Staff[] = [
  { id: "st_1", name: "Phạm Minh Khánh", email: "khanh.pham@juicetime.vn", role: "CEO", branch: "Tất cả", phone: "0909123456", avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=khanh", qrCode: "QR_CEO_KHANH" },
  { id: "st_2", name: "Nguyễn Văn Huy", email: "huy.nguyen@juicetime.vn", role: "Manager", branch: "Quận 1", phone: "0918765432", avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=huy", qrCode: "QR_MGR_HUY" },
  { id: "st_3", name: "Trần Thị Linh", email: "linh.tran@juicetime.vn", role: "Staff", branch: "Quận 1", phone: "0987654321", avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=linh", qrCode: "QR_STF_LINH" },
  { id: "st_4", name: "Hoàng Đức Nam", email: "nam.hoang@juicetime.vn", role: "Staff", branch: "Quận 1", phone: "0934112233", avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=nam", qrCode: "QR_STF_NAM" },
  { id: "st_5", name: "Nguyễn Thị Vy", email: "vy.nguyen@juicetime.vn", role: "Staff", branch: "Quận 3", phone: "0977889900", avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=vy", qrCode: "QR_STF_VY" }
];

export const initialRecipes: Recipe[] = [
  {
    id: "rec_1",
    name: "Sinh Tố Bơ Truyền Thống",
    category: "Smoothies",
    sellingPrice: 45000,
    ingredients: [
      { itemId: "item_1", itemName: "Bơ Sáp Daklak", amount: 0.2, unit: "kg" }, // 0.2 * 45000 = 9000
      { itemId: "item_5", itemName: "Sữa Đặc Ngôi Sao Phương Nam", amount: 2, unit: "hộp" }, // 2/40 hộp ~ 0.05 hộp -> (2 * 18000) / 40 = 900 (giả lập 1 hộp pha được 20 ly -> amount = 0.05 hộp -> 0.05 * 18000 = 900 VND)
      { itemId: "item_6", itemName: "Sữa Tươi Tiệt Trùng Vinamilk", amount: 0.1, unit: "lít" }, // 0.1 * 28000 = 2800
      { itemId: "item_9", itemName: "Ly Giấy 12oz (Juice Time)", amount: 1, unit: "cái" }, // 1200
      { itemId: "item_10", itemName: "Ống Hút Giấy Phi 8", amount: 1, unit: "cái" } // 400
    ],
    // Tổng chi phí ước tính: 9000 + 900 + 2800 + 1200 + 400 = 14300 VND
    instructions: [
      "Lấy thịt bơ chín bỏ vỏ và hạt (khoảng 200g)",
      "Cho bơ, sữa đặc (50ml), sữa tươi (100ml) và khoảng 1 cốc đá xay vào máy sinh tố",
      "Bật máy xay ở công suất cao trong 30-40 giây đến khi nhuyễn mịn và bóng dẻo",
      "Rót ra ly giấy 12oz, cắm ống hút giấy phi 8 và phục vụ khách"
    ],
    image: "https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&q=80&w=600",
    trainer: "Nguyễn Văn Huy"
  },
  {
    id: "rec_2",
    name: "Nước Ép Cam Sành Nguyên Chất",
    category: "Juices",
    sellingPrice: 35000,
    ingredients: [
      { itemId: "item_2", itemName: "Cam Sành Tiền Giang", amount: 0.4, unit: "kg" }, // 0.4 * 25000 = 10000
      { itemId: "item_8", itemName: "Đường Nước (Syrup)", amount: 0.02, unit: "lít" }, // 0.02 * 35000 = 700
      { itemId: "item_9", itemName: "Ly Giấy 12oz (Juice Time)", amount: 1, unit: "cái" }, // 1200
      { itemId: "item_10", itemName: "Ống Hút Giấy Phi 8", amount: 1, unit: "cái" } // 400
    ],
    // Tổng chi phí ước tính: 10000 + 700 + 1200 + 400 = 12300 VND
    instructions: [
      "Chọn 2 quả cam sành tươi cắt đôi, vắt lấy nước (khoảng 150ml)",
      "Lọc bỏ hạt cam, cho thêm 20ml đường nước và khuấy đều",
      "Thêm đá viên vào ly giấy 12oz, đổ hỗn hợp nước cam lên trên",
      "Trang trí lát cam cắt mỏng ở miệng ly và cắm ống hút phục vụ"
    ],
    image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&q=80&w=600",
    trainer: "Nguyễn Văn Huy"
  },
  {
    id: "rec_3",
    name: "Cà Phê Sữa Đá Sài Gòn",
    category: "Coffee",
    sellingPrice: 29000,
    ingredients: [
      { itemId: "item_7", itemName: "Cà Phê Hạt Robusta Buôn Ma Thuột", amount: 0.025, unit: "kg" }, // 0.025 * 150000 = 3750
      { itemId: "item_5", itemName: "Sữa Đặc Ngôi Sao Phương Nam", amount: 0.04, unit: "hộp" }, // 0.04 * 18000 = 720
      { itemId: "item_9", itemName: "Ly Giấy 12oz (Juice Time)", amount: 1, unit: "cái" }, // 1200
      { itemId: "item_10", itemName: "Ống Hút Giấy Phi 8", amount: 1, unit: "cái" } // 400
    ],
    // Tổng chi phí ước tính: 3750 + 720 + 1200 + 400 = 6070 VND
    instructions: [
      "Xay 25g hạt cà phê Robusta độ mịn vừa phải, nén nhẹ vào phin pha",
      "Ủ cà phê bằng 20ml nước sôi trong 1 phút, sau đó rót thêm 50ml nước sôi để chiết xuất nước cốt",
      "Rót sữa đặc vào ly giấy trước, sau đó đổ nước cốt cà phê nóng vào khuấy đều cho tan sữa",
      "Đổ đầy đá viên vào ly, khuấy nhẹ và cắm ống hút phục vụ"
    ],
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=600",
    trainer: "Trần Thị Linh"
  }
];

export const initialCashflow: CashflowRecord[] = [
  // Doanh thu (IN) tháng trước và tháng này để tính toán
  { id: "cash_1", type: "IN", category: "Revenue", amount: 124500000, timestamp: "2026-05-31T23:00:00Z", description: "Doanh thu tổng tháng 05/2026", branch: "Quận 1", performer: "Phạm Minh Khánh" },
  { id: "cash_2", type: "OUT", category: "Rental", amount: 15000000, timestamp: "2026-05-01T08:00:00Z", description: "Tiền thuê mặt bằng Quận 1 tháng 05", branch: "Quận 1", performer: "Phạm Minh Khánh" },
  { id: "cash_3", type: "OUT", category: "Salary", amount: 24000000, timestamp: "2026-05-05T10:00:00Z", description: "Lương nhân viên tháng 04 Quận 1", branch: "Quận 1", performer: "Phạm Minh Khánh" },
  { id: "cash_4", type: "OUT", category: "Utilities", amount: 6200000, timestamp: "2026-05-10T17:00:00Z", description: "Hóa đơn điện nước & Internet tháng 04", branch: "Quận 1", performer: "Phạm Minh Khánh" },
  
  // Doanh thu các ngày gần đây tháng 6
  { id: "cash_5", type: "IN", category: "Revenue", amount: 3800000, timestamp: "2026-06-01T21:30:00Z", description: "Doanh thu ngày 01/06", branch: "Quận 1", performer: "Trần Thị Linh" },
  { id: "cash_6", type: "IN", category: "Revenue", amount: 4200000, timestamp: "2026-06-02T21:30:00Z", description: "Doanh thu ngày 02/06", branch: "Quận 1", performer: "Trần Thị Linh" },
  { id: "cash_7", type: "IN", category: "Revenue", amount: 3950000, timestamp: "2026-06-03T21:30:00Z", description: "Doanh thu ngày 03/06", branch: "Quận 1", performer: "Trần Thị Linh" },
  { id: "cash_8", type: "OUT", category: "Stock Import", amount: 3500000, timestamp: "2026-06-03T09:00:00Z", description: "Thanh toán nhập kho Bơ & Cam ngày 03/06", branch: "Quận 1", performer: "Nguyễn Văn Huy" }
];
