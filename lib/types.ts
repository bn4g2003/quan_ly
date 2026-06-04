export interface Item {
  id: string;
  name: string;
  category: 'Fruits' | 'Milk/Dairy' | 'Coffee' | 'Syrups/Sweeteners' | 'Packaging' | 'Cleaning' | 'Others';
  unit: string;
  price: number; // Đơn giá nhập khẩu (VND)
  barcode: string;
  initialStock: number;
  safetyStock: number;
  currentStock: number;
}

export interface StockLog {
  id: string;
  itemId: string;
  itemName: string;
  type: 'IN' | 'OUT' | 'ORDER';
  quantity: number;
  unit: string;
  timestamp: string;
  performer: string;
  notes: string;
  imageProof?: string; // Giả lập link ảnh chụp
}

export interface ExpirationItem {
  id: string;
  itemId: string;
  itemName: string;
  batchNumber: string;
  quantity: number;
  unit: string;
  expiryDate: string;
  status: 'fresh' | 'warning' | 'expired';
}

export interface ChecklistTask {
  id: string;
  taskName: string;
  category: 'Preparation' | 'Cleaning' | 'Cash Register' | 'Food Safety' | 'Store Close';
  shift: 'Opening' | 'Closing';
  isCompleted: boolean;
  completedAt?: string;
  completedBy?: string;
  branch: string;
}

export interface CleaningLog {
  id: string;
  deviceId: string;
  deviceName: string;
  cleanedAt: string;
  cleanedBy: string;
  status: 'Good' | 'Needs Maintenance';
  notes: string;
  imageProof?: string;
}

export interface Equipment {
  id: string;
  name: string;
  status: 'Active' | 'Cleaning Due' | 'Maintenance Needed';
  lastCleaned: string;
  nextCleaning: string;
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: 'CEO' | 'Manager' | 'Staff';
  branch: string;
  phone: string;
  avatar: string;
  qrCode: string; // Chuỗi mã QR giả lập
}

export interface RecipeIngredient {
  itemId: string;
  itemName: string;
  amount: number; // Lượng dùng (ví dụ 0.1 kg bơ, 0.05 lít sữa đặc...)
  unit: string;
}

export interface Recipe {
  id: string;
  name: string;
  category: 'Smoothies' | 'Juices' | 'Coffee';
  sellingPrice: number; // Giá bán ra
  ingredients: RecipeIngredient[];
  instructions: string[];
  image?: string;
  trainer: string;
}

export interface CashflowRecord {
  id: string;
  type: 'IN' | 'OUT';
  category: 'Revenue' | 'Rental' | 'Salary' | 'Utilities' | 'Stock Import' | 'Other';
  amount: number;
  timestamp: string;
  description: string;
  branch: string;
  performer: string;
}
