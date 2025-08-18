import AsyncStorage from "@react-native-async-storage/async-storage";
import { InventoryItem, MealRecord, Recipe, ShoppingItem } from "../types";

export interface AppData {
  inventory: InventoryItem[];
  shoppingList: ShoppingItem[];
  recipes: Recipe[];
  mealHistory: MealRecord[];
}

export const loadData = async (): Promise<AppData> => {
  try {
    const [inv, shopping, rec, meals] = await Promise.all([
      AsyncStorage.getItem("inventory"),
      AsyncStorage.getItem("shoppingList"),
      AsyncStorage.getItem("recipes"),
      AsyncStorage.getItem("mealHistory"),
    ]);

    return {
      inventory: inv ? JSON.parse(inv) : [],
      shoppingList: shopping ? JSON.parse(shopping) : [],
      recipes: rec ? JSON.parse(rec) : [],
      mealHistory: meals ? JSON.parse(meals) : [],
    };
  } catch (e) {
    console.warn("❌ ローカルデータ復元に失敗:", e);
    return {
      inventory: [],
      shoppingList: [],
      recipes: [],
      mealHistory: [],
    };
  }
};

// 個別のデータ読み込み関数
export const loadInventory = async (): Promise<InventoryItem[]> => {
  try {
    const data = await AsyncStorage.getItem("inventory");
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.warn("❌ 在庫データ読み込みに失敗:", e);
    return [];
  }
};

export const loadShoppingList = async (): Promise<ShoppingItem[]> => {
  try {
    const data = await AsyncStorage.getItem("shoppingList");
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.warn("❌ 買い物リスト読み込みに失敗:", e);
    return [];
  }
};

export const loadRecipes = async (): Promise<Recipe[]> => {
  try {
    const data = await AsyncStorage.getItem("recipes");
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.warn("❌ レシピ読み込みに失敗:", e);
    return [];
  }
};

export const loadMealHistory = async (): Promise<MealRecord[]> => {
  try {
    const data = await AsyncStorage.getItem("mealHistory");
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.warn("❌ 食事記録読み込みに失敗:", e);
    return [];
  }
};

export const saveAllData = async (data: AppData): Promise<void> => {
  try {
    await Promise.all([
      AsyncStorage.setItem("inventory", JSON.stringify(data.inventory)),
      AsyncStorage.setItem("shoppingList", JSON.stringify(data.shoppingList)),
      AsyncStorage.setItem("recipes", JSON.stringify(data.recipes)),
      AsyncStorage.setItem("mealHistory", JSON.stringify(data.mealHistory)),
    ]);
    console.log("✅ ローカル保存完了");
  } catch (e) {
    console.warn("❌ ローカル保存エラー:", e);
    throw e;
  }
};

export const saveInventory = async (
  inventory: InventoryItem[]
): Promise<void> => {
  try {
    await AsyncStorage.setItem("inventory", JSON.stringify(inventory));
    console.log("✅ 在庫・買い物リスト保存完了");
  } catch (e) {
    console.warn("❌ 在庫・買い物リスト保存に失敗:", e);
    throw e;
  }
};

export const saveShoppingList = async (
  shoppingList: ShoppingItem[]
): Promise<void> => {
  try {
    await AsyncStorage.setItem("shoppingList", JSON.stringify(shoppingList));
    console.log("✅ 買い物リスト保存完了");
  } catch (e) {
    console.warn("❌ 買い物リスト保存に失敗:", e);
    throw e;
  }
};

export const saveRecipes = async (recipes: Recipe[]): Promise<void> => {
  try {
    await AsyncStorage.setItem("recipes", JSON.stringify(recipes));
    console.log("✅ レシピ保存完了");
  } catch (e) {
    console.warn("❌ レシピ保存に失敗:", e);
    throw e;
  }
};

export const saveMealHistory = async (
  mealHistory: MealRecord[]
): Promise<void> => {
  try {
    await AsyncStorage.setItem("mealHistory", JSON.stringify(mealHistory));
    console.log("✅ 食事記録保存完了");
  } catch (e) {
    console.warn("❌ 食事記録保存に失敗:", e);
    throw e;
  }
};
