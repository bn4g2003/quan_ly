"use client";

import React, { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Recipe, RecipeIngredient } from "@/lib/types";
import {
  BookOpen,
  Plus,
  Trash2,
  DollarSign,
  Printer,
  ChevronRight,
  Calculator,
  Percent,
  ListOrdered,
  Search,
  Filter
} from "lucide-react";

export const RecipesTab: React.FC = () => {
  const { recipes, items, currentRole, currentUser, addRecipe } = useAppStore();
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(recipes[0] || null);

  // Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [recipeCategoryFilter, setRecipeCategoryFilter] = useState("Tất cả");
  const [profitFilter, setProfitFilter] = useState("Tất cả"); // Tất cả / Biên cao >60% / Biên trung bình 30-60% / Biên thấp <30%

  // Modal State
  const [showAddRecipeModal, setShowAddRecipeModal] = useState(false);

  // Form State
  const [recipeName, setRecipeName] = useState("");
  const [newRecipeCategory, setNewRecipeCategory] = useState<Recipe["category"]>("Smoothies");
  const [sellingPrice, setSellingPrice] = useState(30000);
  const [instructionsText, setInstructionsText] = useState("");
  const [recipeImage, setRecipeImage] = useState("");
  
  // Selected ingredients state for new recipe
  const [selectedIngredients, setSelectedIngredients] = useState<RecipeIngredient[]>([]);
  const [tempIngredientId, setTempIngredientId] = useState("");
  const [tempIngredientAmount, setTempIngredientAmount] = useState(0);

  // Format currency
  const formatVND = (num: number) => {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(num);
  };

  // Helper to calculate cost price of a recipe dynamically based on current inventory item prices
  const calculateRecipeCost = (recipe: Recipe) => {
    return recipe.ingredients.reduce((total, ing) => {
      const dbItem = items.find((i) => i.id === ing.itemId);
      if (!dbItem) return total;
      return total + ing.amount * dbItem.price;
    }, 0);
  };

  // Filter recipes dynamically
  const filteredRecipes = recipes.filter((rec) => {
    const matchesSearch = rec.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = recipeCategoryFilter === "Tất cả" || rec.category === recipeCategoryFilter;

    let matchesProfit = true;
    if (currentRole === "CEO" && profitFilter !== "Tất cả") {
      const cost = calculateRecipeCost(rec);
      const marginPct = rec.sellingPrice > 0 ? ((rec.sellingPrice - cost) / rec.sellingPrice) * 100 : 0;
      
      if (profitFilter === "Biên cao (>60%)") {
        matchesProfit = marginPct > 60;
      } else if (profitFilter === "Biên trung bình (30-60%)") {
        matchesProfit = marginPct >= 30 && marginPct <= 60;
      } else if (profitFilter === "Biên thấp (<30%)") {
        matchesProfit = marginPct < 30;
      }
    }

    return matchesSearch && matchesCategory && matchesProfit;
  });

  const handleAddIngredient = () => {
    if (!tempIngredientId || tempIngredientAmount <= 0) return;
    const item = items.find((i) => i.id === tempIngredientId);
    if (!item) return;

    if (selectedIngredients.some((ing) => ing.itemId === tempIngredientId)) {
      setSelectedIngredients((prev) =>
        prev.map((ing) =>
          ing.itemId === tempIngredientId ? { ...ing, amount: tempIngredientAmount } : ing
        )
      );
    } else {
      setSelectedIngredients((prev) => [
        ...prev,
        { itemId: tempIngredientId, itemName: item.name, amount: tempIngredientAmount, unit: item.unit }
      ]);
    }

    setTempIngredientId("");
    setTempIngredientAmount(0);
  };

  const handleRemoveIngredient = (itemId: string) => {
    setSelectedIngredients((prev) => prev.filter((ing) => ing.itemId !== itemId));
  };

  const handleAddRecipeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipeName || selectedIngredients.length === 0) return;

    const instructionsArray = instructionsText
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const imageLink = recipeImage || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600";

    await addRecipe({
      name: recipeName,
      category: newRecipeCategory,
      sellingPrice,
      ingredients: selectedIngredients,
      instructions: instructionsArray,
      image: imageLink,
      trainer: currentUser.name
    });

    setRecipeName("");
    setSellingPrice(30000);
    setInstructionsText("");
    setRecipeImage("");
    setSelectedIngredients([]);
    setShowAddRecipeModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs font-semibold">
      {/* Title bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Công thức Pha chế</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">Xem cẩm nang pha chế, định lượng thành phần và biên lợi nhuận món nước.</p>
        </div>

        {currentRole === "CEO" && (
          <button
            onClick={() => setShowAddRecipeModal(true)}
            className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white font-bold px-3.5 py-2 rounded-xl shadow-xs transition-colors self-start sm:self-center cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Thêm công thức mới
          </button>
        )}
      </div>

      {/* Filters & search row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm tên món nước..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 rounded-xl outline-none text-slate-850 dark:text-white"
          />
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-850 bg-white dark:bg-gray-900 px-3 py-2 rounded-xl">
          <Filter className="h-3.5 w-3.5 text-slate-400" />
          <select
            value={recipeCategoryFilter}
            onChange={(e) => setRecipeCategoryFilter(e.target.value)}
            className="bg-transparent text-slate-700 dark:text-slate-350 outline-none cursor-pointer w-full"
          >
            <option value="Tất cả">Mọi đồ uống</option>
            <option value="Smoothies">Sinh tố (Smoothies)</option>
            <option value="Juices">Nước ép (Juices)</option>
            <option value="Coffee">Cà phê (Coffee)</option>
          </select>
        </div>

        {/* Profit margin filter (CEO only) */}
        {currentRole === "CEO" ? (
          <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-850 bg-white dark:bg-gray-900 px-3 py-2 rounded-xl">
            <Percent className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={profitFilter}
              onChange={(e) => setProfitFilter(e.target.value)}
              className="bg-transparent text-slate-700 dark:text-slate-350 outline-none cursor-pointer w-full"
            >
              <option value="Tất cả">Mọi biên lợi nhuận</option>
              <option value="Biên cao (>60%)">Biên cao (&gt;60%)</option>
              <option value="Biên trung bình (30-60%)">Biên trung bình (30-60%)</option>
              <option value="Biên thấp (<30%)">Biên thấp (&lt;30%)</option>
            </select>
          </div>
        ) : (
          <div className="hidden sm:block" />
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Recipe List */}
        <div className="space-y-3">
          <div className="pb-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Danh sách hiển thị ({filteredRecipes.length})
            </span>
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {filteredRecipes.map((rec) => {
              const isActive = selectedRecipe?.id === rec.id;
              const cost = calculateRecipeCost(rec);
              const marginPct = rec.sellingPrice > 0 ? Math.round(((rec.sellingPrice - cost) / rec.sellingPrice) * 100) : 0;

              return (
                <button
                  key={rec.id}
                  onClick={() => setSelectedRecipe(rec)}
                  className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all ${
                    isActive
                      ? "bg-emerald-50/20 border-emerald-500/40 dark:bg-emerald-950/15 dark:border-emerald-500/30"
                      : "bg-white border-slate-200 dark:bg-gray-900 dark:border-slate-800 hover:bg-slate-50/40"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={rec.image}
                    alt=""
                    className="h-12 w-12 rounded-xl object-cover bg-slate-100"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800 dark:text-white truncate">
                      {rec.name}
                    </p>
                    <p className="text-[10px] text-slate-450 mt-0.5">{rec.category}</p>
                    <p className="text-[10.5px] font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
                      Giá bán: {formatVND(rec.sellingPrice)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end text-right shrink-0">
                    <ChevronRight className={`h-4 w-4 ${isActive ? "text-emerald-600" : "text-slate-300"}`} />
                    {currentRole === "CEO" && (
                      <span className="text-[9px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-1.5 py-0.5 rounded mt-1.5">
                        {marginPct}% Lời
                      </span>
                    )}
                  </div>
                </button>
              );
            })}

            {filteredRecipes.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-12">
                Không tìm thấy món nước nào.
              </p>
            )}
          </div>
        </div>

        {/* Right: Recipe Detail View */}
        <div className="lg:col-span-2">
          {selectedRecipe ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 overflow-hidden shadow-xs animate-fade-in">
              {/* Cover Banner */}
              <div className="relative h-44 w-full bg-slate-100 dark:bg-gray-800">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedRecipe.image}
                  alt={selectedRecipe.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-5">
                  <div>
                    <span className="text-[9px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded uppercase tracking-wider">
                      Công thức chuẩn chuẩn • {selectedRecipe.category}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1.5">{selectedRecipe.name}</h3>
                  </div>
                </div>
              </div>

              {/* Costing calculations */}
              {currentRole === "CEO" && (
                <div className="grid grid-cols-3 gap-3 bg-slate-50 dark:bg-gray-900/50 border-b border-slate-100 dark:border-slate-800 p-4">
                  <div className="p-3 bg-white dark:bg-gray-900 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-center">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Calculator className="h-3 w-3 text-slate-400" /> Giá vốn (COGS)
                    </span>
                    <span className="text-xs font-bold text-slate-850 dark:text-white mt-1">
                      {formatVND(calculateRecipeCost(selectedRecipe))}
                    </span>
                  </div>

                  <div className="p-3 bg-white dark:bg-gray-900 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-center">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <DollarSign className="h-3 w-3 text-slate-400" /> Giá Bán Lẻ
                    </span>
                    <span className="text-xs font-bold text-slate-850 dark:text-white mt-1">
                      {formatVND(selectedRecipe.sellingPrice)}
                    </span>
                  </div>

                  <div className="p-3 bg-white dark:bg-gray-900 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-center">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Percent className="h-3 w-3 text-slate-400" /> Tỷ lệ Lợi Nhuận
                    </span>
                    {(() => {
                      const cost = calculateRecipeCost(selectedRecipe);
                      const pct = selectedRecipe.sellingPrice > 0 ? Math.round(((selectedRecipe.sellingPrice - cost) / selectedRecipe.sellingPrice) * 100) : 0;
                      return (
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-450 mt-1">
                          {pct}%
                        </span>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Recipe Body: Ingredients & Instructions */}
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Ingredients */}
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-800 dark:text-white text-xs uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5">
                    Thành phần định lượng
                  </h4>
                  <ul className="divide-y divide-slate-100 dark:divide-slate-850 text-xs text-slate-650">
                    {selectedRecipe.ingredients.map((ing, idx) => {
                      const itemPrice = items.find(i => i.id === ing.itemId)?.price || 0;
                      const cogs = itemPrice * ing.amount;
                      return (
                        <li key={idx} className="py-2.5 flex items-center justify-between font-semibold">
                          <div>
                            <p className="text-slate-805 dark:text-slate-250">{ing.itemName}</p>
                            {currentRole === "CEO" && (
                              <p className="text-[9px] text-slate-400 font-normal mt-0.5">({formatVND(itemPrice)} /đơn vị)</p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-slate-850 dark:text-white">
                              {ing.amount} {ing.unit}
                            </p>
                            {currentRole === "CEO" && (
                              <p className="text-[9.5px] text-slate-400 font-semibold mt-0.5">{formatVND(cogs)}</p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Instructions */}
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-800 dark:text-white text-xs uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5 flex items-center justify-between">
                    <span>Hướng dẫn pha chế</span>
                    <ListOrdered className="h-4 w-4 text-slate-400" />
                  </h4>
                  <ol className="space-y-3 text-xs text-slate-600 dark:text-slate-400">
                    {selectedRecipe.instructions.map((inst, idx) => (
                      <li key={idx} className="flex gap-2 font-medium">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 text-[10px] font-bold">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{inst}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Footer training note */}
              <div className="border-t border-slate-150 dark:border-slate-855 p-4 bg-slate-50 dark:bg-gray-900/60 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-semibold">
                  Đào tạo bởi: <strong>{selectedRecipe.trainer}</strong>
                </span>

                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white bg-white dark:bg-gray-800 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" /> In công thức training
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 p-12 text-center text-slate-400">
              Chọn một công thức đồ uống bên trái để xem hướng dẫn pha chế.
            </div>
          )}
        </div>
      </div>

      {/* MODAL: ADD RECIPE */}
      {showAddRecipeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 p-6 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-800 dark:text-white text-base">Tạo công thức đồ uống mới</h3>
              <button
                onClick={() => setShowAddRecipeModal(false)}
                className="text-slate-400 hover:text-slate-650 text-sm font-bold"
              >
                Đóng
              </button>
            </div>
            <form onSubmit={handleAddRecipeSubmit} className="space-y-4 mt-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tên món đồ uống *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Sinh Tố Dâu Bơ"
                    value={recipeName}
                    onChange={(e) => setRecipeName(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-xs text-slate-850 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Phân loại nước</label>
                  <select
                    value={newRecipeCategory}
                    onChange={(e) => setNewRecipeCategory(e.target.value as Recipe["category"])}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3 py-2 text-xs dark:bg-gray-900 text-slate-800 dark:text-white"
                  >
                    <option value="Smoothies">Sinh tố (Smoothies)</option>
                    <option value="Juices">Nước ép (Juices)</option>
                    <option value="Coffee">Cà phê (Coffee)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Giá bán lẻ đề xuất (VND) *</label>
                  <input
                    type="number"
                    required
                    min={1000}
                    step={1000}
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(Number(e.target.value))}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-xs text-slate-850 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Ảnh đồ uống (URL)</label>
                  <input
                    type="text"
                    placeholder="Đăng link ảnh (để trống lấy mặc định)"
                    value={recipeImage}
                    onChange={(e) => setRecipeImage(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-xs text-slate-850 dark:text-white"
                  />
                </div>
              </div>

              {/* Adding Ingredients Section */}
              <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-2xl bg-slate-50/50 dark:bg-gray-900/40 space-y-3">
                <label className="block text-[10px] font-bold text-slate-500 uppercase border-b border-slate-100 dark:border-slate-800 pb-1">
                  Định lượng nguyên liệu thành phần
                </label>

                {/* Selected ingredient tags */}
                <div className="flex flex-wrap gap-2">
                  {selectedIngredients.map((ing) => (
                    <div
                      key={ing.itemId}
                      className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 px-2.5 py-1.5 rounded-lg text-[10.5px] border border-emerald-100 dark:border-emerald-950/20"
                    >
                      <span>
                        {ing.itemName}: {ing.amount} {ing.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveIngredient(ing.itemId)}
                        className="text-emerald-600 hover:text-emerald-850 dark:text-emerald-450 dark:hover:text-white text-sm"
                      >
                        ×
                      </button>
                    </div>
                  ))}

                  {selectedIngredients.length === 0 && (
                    <p className="text-[10px] text-slate-400 font-normal">Chưa có thành phần nào được chọn.</p>
                  )}
                </div>

                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="block text-[9px] text-slate-400 uppercase mb-1">Nguyên liệu kho</label>
                    <select
                      value={tempIngredientId}
                      onChange={(e) => setTempIngredientId(e.target.value)}
                      className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 rounded-xl px-2 py-1.5 text-xs text-slate-800 dark:text-white"
                    >
                      <option value="" disabled>-- Chọn nguyên liệu --</option>
                      {items.map((i) => (
                        <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>
                      ))}
                    </select>
                  </div>

                  <div className="w-24">
                    <label className="block text-[9px] text-slate-400 uppercase mb-1">Lượng dùng</label>
                    <input
                      type="number"
                      step={0.001}
                      min={0.001}
                      value={tempIngredientAmount || ""}
                      onChange={(e) => setTempIngredientAmount(Number(e.target.value))}
                      placeholder="Ví dụ: 0.2, 1"
                      className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 rounded-xl px-2.5 py-1.5 text-xs text-slate-805 dark:text-white"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleAddIngredient}
                    className="bg-emerald-600 text-white font-bold text-xs p-2 rounded-xl border border-emerald-600 hover:bg-emerald-700 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Instructions */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                  Các bước chế biến (Xuống dòng cho mỗi bước) *
                </label>
                <textarea
                  required
                  placeholder="Bước 1: Rửa sạch nguyên liệu...&#10;Bước 2: Xay nhuyễn..."
                  value={instructionsText}
                  onChange={(e) => setInstructionsText(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl px-3.5 py-2 text-xs h-28 text-slate-850 dark:text-white outline-none resize-none font-medium leading-relaxed"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Hoàn tất tạo công thức
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
