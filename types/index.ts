export interface InventoryItem {
  id: number;
  name: string;
  quantity: number;
  unit: string;
  price?: number;
  expiryDate?: string;
  category?: string;
}

export interface ShoppingItem {
  id: number;
  name: string;
  quantity: number;
  unit: string;
  price?: number;
  note?: string;
  category?: "食品" | "日用品" | "その他";
  priority?: "high" | "medium" | "low";
  isPurchased?: boolean;
}

export interface Recipe {
  id: number;
  name: string;
  ingredients: Array<{
    name: string;
    amount: number;
    unit: string;
  }>;
}

export interface MealRecord {
  id: number;
  name: string;
  date: string;
  time: string;
}

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
}

export interface UnitOption {
  label: string;
  value: string;
}

export type TabKey = "shopping" | "inventory" | "recipes" | "meals";
