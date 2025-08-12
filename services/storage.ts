import AsyncStorage from "@react-native-async-storage/async-storage";
import { InventoryItem, ManualShoppingItem, MealRecord, Recipe } from "../types";

export interface AppData {
  inventory: InventoryItem[];
  recipes: Recipe[];
  mealHistory: MealRecord[];
  manualShoppingList: ManualShoppingItem[];
}

export const loadData = async (): Promise<AppData> => {
  try {
    const [inv, rec, meals, shop] = await Promise.all([
      AsyncStorage.getItem("inventory"),
      AsyncStorage.getItem("recipes"),
      AsyncStorage.getItem("mealHistory"),
      AsyncStorage.getItem("manualShoppingList"),
    ]);

    return {
      inventory: inv ? JSON.parse(inv) : [],
      recipes: rec ? JSON.parse(rec) : [],
      mealHistory: meals ? JSON.parse(meals) : [],
      manualShoppingList: shop ? JSON.parse(shop) : [],
    };
  } catch (e) {
    console.warn("❌ ローカルデータ復元に失敗:", e);
    return {
      inventory: [],
      recipes: [],
      mealHistory: [],
      manualShoppingList: [],
    };
  }
};

export const saveAllData = async (data: AppData): Promise<void> => {
  try {
    await Promise.all([
      AsyncStorage.setItem("inventory", JSON.stringify(data.inventory)),
      AsyncStorage.setItem("recipes", JSON.stringify(data.recipes)),
      AsyncStorage.setItem("mealHistory", JSON.stringify(data.mealHistory)),
      AsyncStorage.setItem("manualShoppingList", JSON.stringify(data.manualShoppingList)),
    ]);
    console.log("✅ ローカル保存完了");
  } catch (e) {
    console.warn("❌ ローカル保存エラー:", e);
    throw e;
  }
};

export const saveInventory = async (inventory: InventoryItem[]): Promise<void> => {
  try {
    await AsyncStorage.setItem("inventory", JSON.stringify(inventory));
    console.log("✅ 在庫保存完了");
  } catch (e) {
    console.warn("❌ 在庫保存に失敗:", e);
    throw e;
  }
};

export const saveShoppingList = async (shoppingList: ManualShoppingItem[]): Promise<void> => {
  try {
    await AsyncStorage.setItem("manualShoppingList", JSON.stringify(shoppingList));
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

export const saveMealHistory = async (mealHistory: MealRecord[]): Promise<void> => {
  try {
    await AsyncStorage.setItem("mealHistory", JSON.stringify(mealHistory));
    console.log("✅ 食事記録保存完了");
  } catch (e) {
    console.warn("❌ 食事記録保存に失敗:", e);
    throw e;
  }
};