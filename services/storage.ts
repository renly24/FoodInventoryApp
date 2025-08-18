// src/services/storage.ts — Firestore版（分割後）
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { useEffect } from "react";
import { db, ensureAuth } from "../firebase/client";
import { InventoryItem, MealRecord, Recipe, ShoppingItem } from "../types";

useEffect(() => {
  const testFirestore = async () => {
    try {
      const snapshot = await getDocs(collection(db, "inventory"));
      console.log("Firestore接続OK: inventory件数", snapshot.size);
    } catch (e) {
      console.error("Firestore接続エラー:", e);
    }
  };
  testFirestore();
}, []);

export interface AppData {
  inventory: InventoryItem[];
  shoppingList: ShoppingItem[];
  recipes: Recipe[];
  mealHistory: MealRecord[];
}

const DOCS = {
  inventory: "inventory",
  shoppingList: "shoppingList",
  recipes: "recipes",
  mealHistory: "mealHistory",
} as const;
type DocKey = keyof typeof DOCS;

const dataDocRef = (uid: string, key: DocKey) =>
  doc(db, "users", uid, "appData", DOCS[key]);

const sanitizeForFirestore = <T>(obj: T): T =>
  JSON.parse(JSON.stringify(obj));

// ---- 読み込み ----
export const loadInventory = async (): Promise<InventoryItem[]> => {
  try {
    const user = await ensureAuth();
    const docRef = dataDocRef(user.uid, "inventory");
    const snap = await getDoc(docRef);
    return (snap.data()?.items as InventoryItem[]) ?? [];
  } catch (e) {
    console.warn("❌ 在庫読み込みに失敗:", e);
    return [];
  }
};

export const loadShoppingList = async (): Promise<ShoppingItem[]> => {
  try {
    const user = await ensureAuth();
    const snap = await getDoc(dataDocRef(user.uid, "shoppingList"));
    return (snap.data()?.items as ShoppingItem[]) ?? [];
  } catch (e) {
    console.warn("❌ 買い物リスト読み込みに失敗:", e);
    return [];
  }
};

export const loadRecipes = async (): Promise<Recipe[]> => {
  try {
    const user = await ensureAuth();
    const snap = await getDoc(dataDocRef(user.uid, "recipes"));
    return (snap.data()?.items as Recipe[]) ?? [];
  } catch (e) {
    console.warn("❌ レシピ読み込みに失敗:", e);
    return [];
  }
};

export const loadMealHistory = async (): Promise<MealRecord[]> => {
  try {
    const user = await ensureAuth();
    const snap = await getDoc(dataDocRef(user.uid, "mealHistory"));
    return (snap.data()?.items as MealRecord[]) ?? [];
  } catch (e) {
    console.warn("❌ 食事記録読み込みに失敗:", e);
    return [];
  }
};

// ---- 書き込み ----

export const saveInventory = async (inventory: InventoryItem[]): Promise<void> => {
  try {
    const user = await ensureAuth();
    await setDoc(dataDocRef(user.uid, "inventory"), { items: sanitizeForFirestore(inventory) }, { merge: true });
    console.log("✅ 在庫保存完了");
  } catch (e) {
    console.warn("❌ 在庫保存に失敗:", e);
    throw e;
  }
};

export const saveShoppingList = async (shoppingList: ShoppingItem[]): Promise<void> => {
  try {
    const user = await ensureAuth();
    console.log("user:", user);
    await setDoc(dataDocRef(user.uid, "shoppingList"), { items: sanitizeForFirestore(shoppingList) }, { merge: true });
    console.log("✅ 買い物リスト保存完了");
  } catch (e) {
    console.warn("❌ 買い物リスト保存に失敗:", e);
    throw e;
  }
};

export const saveRecipes = async (recipes: Recipe[]): Promise<void> => {
  try {
    const user = await ensureAuth();
    await setDoc(dataDocRef(user.uid, "recipes"), { items: sanitizeForFirestore(recipes) }, { merge: true });
    console.log("✅ レシピ保存完了");
  } catch (e) {
    console.warn("❌ レシピ保存に失敗:", e);
    throw e;
  }
};

export const saveMealHistory = async (mealHistory: MealRecord[]): Promise<void> => {
  try {
    const user = await ensureAuth();
    await setDoc(dataDocRef(user.uid, "mealHistory"), { items: sanitizeForFirestore(mealHistory) }, { merge: true });
    console.log("✅ 食事記録保存完了");
  } catch (e) {
    console.warn("❌ 食事記録保存に失敗:", e);
    throw e;
  }
};
