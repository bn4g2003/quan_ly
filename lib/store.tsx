"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Item, StockLog, ExpirationItem, ChecklistTask, CleaningLog, Equipment, Staff, Recipe, CashflowRecord } from "./types";
import {
  initialItems,
  initialStockLogs,
  initialExpirationItems,
  initialChecklistTasks,
  initialEquipment,
  initialCleaningLogs,
  initialStaff,
  initialRecipes,
  initialCashflow
} from "./mockData";

interface AppContextType {
  // Global View Controls
  currentBranch: string;
  setCurrentBranch: (branch: string) => void;
  currentRole: 'CEO' | 'Staff';
  setCurrentRole: (role: 'CEO' | 'Staff') => void;
  currentUser: Staff;
  setCurrentUser: (user: Staff) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // List of branches
  branches: string[];
  addBranch: (branchName: string) => Promise<void>;

  // Notification action routing helpers
  openItemLogModalId: string;
  setOpenItemLogModalId: (id: string) => void;
  openDeviceCleanModalId: string;
  setOpenDeviceCleanModalId: (id: string) => void;

  // Data States
  items: Item[];
  stockLogs: StockLog[];
  expirationItems: ExpirationItem[];
  checklistTasks: ChecklistTask[];
  equipment: Equipment[];
  cleaningLogs: CleaningLog[];
  staffList: Staff[];
  recipes: Recipe[];
  cashflow: CashflowRecord[];

  // Loading indicator for API simulation
  isLoading: boolean;

  // Actions (Simulated API calls)
  addItem: (item: Omit<Item, "id" | "currentStock">) => Promise<void>;
  updateItem: (item: Item) => Promise<void>;
  logStockTransaction: (itemId: string, type: 'IN' | 'OUT' | 'ORDER', quantity: number, notes: string) => Promise<void>;
  toggleChecklistTask: (taskId: string) => Promise<void>;
  addChecklistTask: (taskName: string, category: ChecklistTask["category"], shift: 'Opening' | 'Closing') => Promise<void>;
  addCleaningLog: (deviceId: string, status: 'Good' | 'Needs Maintenance', notes: string) => Promise<void>;
  addCashflowRecord: (record: Omit<CashflowRecord, "id" | "timestamp" | "branch" | "performer">) => Promise<void>;
  addRecipe: (recipe: Omit<Recipe, "id">) => Promise<void>;
  addStaff: (staff: Omit<Staff, "id" | "qrCode" | "avatar">) => Promise<void>;
  updateStaffRoleAndBranch: (staffId: string, role: Staff["role"], branch: string) => Promise<void>;
  deleteStaff: (staffId: string) => Promise<void>;
  resetDatabase: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Global Controls
  const [currentBranch, setCurrentBranch] = useState("Quận 1");
  const [currentRole, setCurrentRole] = useState<'CEO' | 'Staff'>("CEO");
  const [currentUser, setCurrentUser] = useState<Staff>(initialStaff[0]);
  const [activeTab, setActiveTab] = useState("overview");
  const [branches, setBranches] = useState<string[]>(["Quận 1", "Quận 3", "Thủ Đức"]);

  // Notification target triggers
  const [openItemLogModalId, setOpenItemLogModalId] = useState("");
  const [openDeviceCleanModalId, setOpenDeviceCleanModalId] = useState("");

  // Data lists
  const [items, setItems] = useState<Item[]>(initialItems);
  const [stockLogs, setStockLogs] = useState<StockLog[]>(initialStockLogs);
  const [expirationItems, setExpirationItems] = useState<ExpirationItem[]>(initialExpirationItems);
  const [checklistTasks, setChecklistTasks] = useState<ChecklistTask[]>(initialChecklistTasks);
  const [equipment, setEquipment] = useState<Equipment[]>(initialEquipment);
  const [cleaningLogs, setCleaningLogs] = useState<CleaningLog[]>(initialCleaningLogs);
  const [staffList, setStaffList] = useState<Staff[]>(initialStaff);
  const [recipes, setRecipes] = useState<Recipe[]>(initialRecipes);
  const [cashflow, setCashflow] = useState<CashflowRecord[]>(initialCashflow);

  // Load from local storage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedBranch = localStorage.getItem("jt_branch");
      const storedRole = localStorage.getItem("jt_role");
      const storedUser = localStorage.getItem("jt_user");
      const storedActiveTab = localStorage.getItem("jt_activeTab");
      const storedBranches = localStorage.getItem("jt_branches");

      const storedItems = localStorage.getItem("jt_items");
      const storedStockLogs = localStorage.getItem("jt_stockLogs");
      const storedExp = localStorage.getItem("jt_expirationItems");
      const storedTasks = localStorage.getItem("jt_checklistTasks");
      const storedEquip = localStorage.getItem("jt_equipment");
      const storedClean = localStorage.getItem("jt_cleaningLogs");
      const storedStaff = localStorage.getItem("jt_staffList");
      const storedRecipes = localStorage.getItem("jt_recipes");
      const storedCash = localStorage.getItem("jt_cashflow");

      if (storedBranch) setCurrentBranch(storedBranch);
      if (storedRole) setCurrentRole(storedRole as 'CEO' | 'Staff');
      if (storedActiveTab) setActiveTab(storedActiveTab);
      if (storedBranches) setBranches(JSON.parse(storedBranches));

      if (storedItems) setItems(JSON.parse(storedItems));
      if (storedStockLogs) setStockLogs(JSON.parse(storedStockLogs));
      if (storedExp) setExpirationItems(JSON.parse(storedExp));
      if (storedTasks) setChecklistTasks(JSON.parse(storedTasks));
      if (storedEquip) setEquipment(JSON.parse(storedEquip));
      if (storedClean) setCleaningLogs(JSON.parse(storedClean));
      if (storedStaff) {
        const parsedStaff = JSON.parse(storedStaff);
        setStaffList(parsedStaff);
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          const found = parsedStaff.find((s: Staff) => s.id === parsedUser.id);
          if (found) setCurrentUser(found);
        }
      } else {
        if (storedUser) setCurrentUser(JSON.parse(storedUser));
      }
      if (storedRecipes) setRecipes(JSON.parse(storedRecipes));
      if (storedCash) setCashflow(JSON.parse(storedCash));

      setIsLoaded(true);
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("jt_branch", currentBranch);
      localStorage.setItem("jt_role", currentRole);
      localStorage.setItem("jt_user", JSON.stringify(currentUser));
      localStorage.setItem("jt_activeTab", activeTab);
      localStorage.setItem("jt_branches", JSON.stringify(branches));

      localStorage.setItem("jt_items", JSON.stringify(items));
      localStorage.setItem("jt_stockLogs", JSON.stringify(stockLogs));
      localStorage.setItem("jt_expirationItems", JSON.stringify(expirationItems));
      localStorage.setItem("jt_checklistTasks", JSON.stringify(checklistTasks));
      localStorage.setItem("jt_equipment", JSON.stringify(equipment));
      localStorage.setItem("jt_cleaningLogs", JSON.stringify(cleaningLogs));
      localStorage.setItem("jt_staffList", JSON.stringify(staffList));
      localStorage.setItem("jt_recipes", JSON.stringify(recipes));
      localStorage.setItem("jt_cashflow", JSON.stringify(cashflow));
    }
  }, [isLoaded, currentBranch, currentRole, currentUser, activeTab, branches, items, stockLogs, expirationItems, checklistTasks, equipment, cleaningLogs, staffList, recipes, cashflow]);

  // Sync role and user
  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === "CEO") {
        setCurrentRole("CEO");
      } else {
        setCurrentRole("Staff");
      }
    }
  }, [currentUser]);

  // Simulated API wrapper
  const simulateAPI = async <T,>(callback: () => T): Promise<T> => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 400));
    const result = callback();
    setIsLoading(false);
    return result;
  };

  // Actions
  const addItem = async (newItemData: Omit<Item, "id" | "currentStock">) => {
    await simulateAPI(() => {
      const id = `item_${Date.now()}`;
      const newItem: Item = {
        ...newItemData,
        id,
        currentStock: newItemData.initialStock
      };
      setItems((prev) => [newItem, ...prev]);

      if (newItem.initialStock > 0) {
        const logId = `log_${Date.now()}`;
        const newLog: StockLog = {
          id: logId,
          itemId: id,
          itemName: newItem.name,
          type: "IN",
          quantity: newItem.initialStock,
          unit: newItem.unit,
          timestamp: new Date().toISOString(),
          performer: currentUser.name,
          notes: "Khởi tạo vật tư mới"
        };
        setStockLogs((prev) => [newLog, ...prev]);
      }
    });
  };

  const updateItem = async (updatedItem: Item) => {
    await simulateAPI(() => {
      setItems((prev) => prev.map((item) => (item.id === updatedItem.id ? updatedItem : item)));
    });
  };

  const logStockTransaction = async (itemId: string, type: 'IN' | 'OUT' | 'ORDER', quantity: number, notes: string) => {
    await simulateAPI(() => {
      const item = items.find((i) => i.id === itemId);
      if (!item) return;

      let newStock = item.currentStock;
      if (type === "IN") {
        newStock += quantity;
      } else if (type === "OUT") {
        newStock = Math.max(0, newStock - quantity);
      }

      setItems((prev) =>
        prev.map((i) => (i.id === itemId ? { ...i, currentStock: newStock } : i))
      );

      const logId = `log_${Date.now()}`;
      const newLog: StockLog = {
        id: logId,
        itemId,
        itemName: item.name,
        type,
        quantity,
        unit: item.unit,
        timestamp: new Date().toISOString(),
        performer: currentUser.name,
        notes
      };
      setStockLogs((prev) => [newLog, ...prev]);

      if (type === "OUT") {
        setExpirationItems((prev) =>
          prev.map((exp) => {
            if (exp.itemId === itemId && exp.status === "warning") {
              const updatedQty = Math.max(0, exp.quantity - quantity);
              return { ...exp, quantity: updatedQty };
            }
            return exp;
          })
        );
      }

      if (type === "IN") {
        const cashId = `cash_${Date.now()}`;
        const totalCost = quantity * item.price;
        const newCashRecord: CashflowRecord = {
          id: cashId,
          type: "OUT",
          category: "Stock Import",
          amount: totalCost,
          timestamp: new Date().toISOString(),
          description: `Nhập kho: ${quantity} ${item.unit} ${item.name}`,
          branch: currentBranch,
          performer: currentUser.name
        };
        setCashflow((prev) => [newCashRecord, ...prev]);
      }
    });
  };

  const toggleChecklistTask = async (taskId: string) => {
    await simulateAPI(() => {
      setChecklistTasks((prev) =>
        prev.map((task) => {
          if (task.id === taskId) {
            const completed = !task.isCompleted;
            return {
              ...task,
              isCompleted: completed,
              completedAt: completed ? new Date().toISOString() : undefined,
              completedBy: completed ? currentUser.name : undefined
            };
          }
          return task;
        })
      );
    });
  };

  const addChecklistTask = async (taskName: string, category: ChecklistTask["category"], shift: 'Opening' | 'Closing') => {
    await simulateAPI(() => {
      const id = `chk_${Date.now()}`;
      const newTask: ChecklistTask = {
        id,
        taskName,
        category,
        shift,
        isCompleted: false,
        branch: currentBranch
      };
      setChecklistTasks((prev) => [...prev, newTask]);
    });
  };

  const addCleaningLog = async (deviceId: string, status: 'Good' | 'Needs Maintenance', notes: string) => {
    await simulateAPI(() => {
      const device = equipment.find((eq) => eq.id === deviceId);
      if (!device) return;

      const logId = `c_log_${Date.now()}`;
      const nowStr = new Date().toISOString();
      const nextCleaningDate = new Date();
      nextCleaningDate.setHours(nextCleaningDate.getHours() + 24);

      const newLog: CleaningLog = {
        id: logId,
        deviceId,
        deviceName: device.name,
        cleanedAt: nowStr,
        cleanedBy: currentUser.name,
        status,
        notes
      };
      setCleaningLogs((prev) => [newLog, ...prev]);

      setEquipment((prev) =>
        prev.map((eq) =>
          eq.id === deviceId
            ? {
                ...eq,
                status: status === "Needs Maintenance" ? "Maintenance Needed" : "Active",
                lastCleaned: nowStr,
                nextCleaning: nextCleaningDate.toISOString()
              }
            : eq
        )
      );
    });
  };

  const addCashflowRecord = async (recordData: Omit<CashflowRecord, "id" | "timestamp" | "branch" | "performer">) => {
    await simulateAPI(() => {
      const id = `cash_${Date.now()}`;
      const newRecord: CashflowRecord = {
        ...recordData,
        id,
        timestamp: new Date().toISOString(),
        branch: currentBranch,
        performer: currentUser.name
      };
      setCashflow((prev) => [newRecord, ...prev]);
    });
  };

  const addRecipe = async (recipeData: Omit<Recipe, "id">) => {
    await simulateAPI(() => {
      const id = `rec_${Date.now()}`;
      const newRecipe: Recipe = {
        ...recipeData,
        id
      };
      setRecipes((prev) => [...prev, newRecipe]);
    });
  };

  const addStaff = async (staffData: Omit<Staff, "id" | "qrCode" | "avatar">) => {
    await simulateAPI(() => {
      const id = `st_${Date.now()}`;
      const nameSlug = staffData.name.toLowerCase().replace(/\s+/g, "");
      const newStaff: Staff = {
        ...staffData,
        id,
        avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${nameSlug}`,
        qrCode: `QR_${staffData.role.toUpperCase()}_${nameSlug.toUpperCase()}`
      };
      setStaffList((prev) => [...prev, newStaff]);
    });
  };

  const updateStaffRoleAndBranch = async (staffId: string, role: Staff["role"], branch: string) => {
    await simulateAPI(() => {
      setStaffList((prev) =>
        prev.map((staff) => {
          if (staff.id === staffId) {
            const updated = { ...staff, role, branch };
            // If updating current user, sync state
            if (currentUser.id === staffId) {
              setCurrentUser(updated);
            }
            return updated;
          }
          return staff;
        })
      );
    });
  };

  const deleteStaff = async (staffId: string) => {
    await simulateAPI(() => {
      setStaffList((prev) => prev.filter((staff) => staff.id !== staffId));
      // Fallback currentUser if they deleted themselves for testing
      if (currentUser.id === staffId) {
        const remaining = staffList.filter((s) => s.id !== staffId);
        if (remaining.length > 0) setCurrentUser(remaining[0]);
      }
    });
  };

  const addBranch = async (branchName: string) => {
    await simulateAPI(() => {
      if (!branches.includes(branchName)) {
        setBranches((prev) => [...prev, branchName]);
      }
    });
  };

  const resetDatabase = () => {
    localStorage.clear();
    setBranches(["Quận 1", "Quận 3", "Thủ Đức"]);
    setCurrentBranch("Quận 1");
    setCurrentRole("CEO");
    setCurrentUser(initialStaff[0]);
    setActiveTab("overview");
    setItems(initialItems);
    setStockLogs(initialStockLogs);
    setExpirationItems(initialExpirationItems);
    setChecklistTasks(initialChecklistTasks);
    setEquipment(initialEquipment);
    setCleaningLogs(initialCleaningLogs);
    setStaffList(initialStaff);
    setRecipes(initialRecipes);
    setCashflow(initialCashflow);
    setOpenItemLogModalId("");
    setOpenDeviceCleanModalId("");
    window.location.reload();
  };

  return (
    <AppContext.Provider
      value={{
        currentBranch,
        setCurrentBranch,
        currentRole,
        setCurrentRole,
        currentUser,
        setCurrentUser,
        activeTab,
        setActiveTab,
        branches,
        addBranch,
        openItemLogModalId,
        setOpenItemLogModalId,
        openDeviceCleanModalId,
        setOpenDeviceCleanModalId,
        items,
        stockLogs,
        expirationItems,
        checklistTasks,
        equipment,
        cleaningLogs,
        staffList,
        recipes,
        cashflow,
        isLoading,
        addItem,
        updateItem,
        logStockTransaction,
        toggleChecklistTask,
        addChecklistTask,
        addCleaningLog,
        addCashflowRecord,
        addRecipe,
        addStaff,
        updateStaffRoleAndBranch,
        deleteStaff,
        resetDatabase
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppStore must be used within a StoreProvider");
  }
  return context;
};
