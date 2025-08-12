export interface InventoryItem {
  id: number;
  name: string;
  quantity: number;
  unit: string;
  price?: number;
  expiryDate?: string;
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

export interface ManualShoppingItem {
  id: number;
  name: string;
  note?: string;
  price?: number;
  expiryDate?: string;
  category?: string;
  priority?: "high" | "medium" | "low";
  quantity?: number;
  unit?: string;
  isPurchased?: boolean;
}

export interface UnitOption {
  label: string;
  value: string;
}

export type TabKey = "shopping" | "inventory" | "recipes" | "meals";