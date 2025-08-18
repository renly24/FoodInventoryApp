import React, { useMemo, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  saveInventory,
  saveMealHistory,
  saveShoppingList,
} from "../services/storage";
import { InventoryItem, MealRecord, Recipe, ShoppingItem } from "../types";
import { CustomPicker } from "./CustomPicker";

interface MealTabProps {
  inventory: InventoryItem[];
  setInventory: (inventory: InventoryItem[]) => void;
  recipes: Recipe[];
  mealHistory: MealRecord[];
  setMealHistory: (history: MealRecord[]) => void;
  ShoppingList: ShoppingItem[];
  setShoppingList: (history: ShoppingItem[]) => void;
}

export const MealTab: React.FC<MealTabProps> = ({
  inventory,
  setInventory,
  recipes,
  mealHistory,
  setMealHistory,
  ShoppingList,
  setShoppingList,
}) => {
  const [selectedMeal, setSelectedMeal] = useState("");
  const [isFormExpanded, setIsFormExpanded] = useState(false);

  const mealOptions = useMemo(
    () => [
      { label: "料理を選択してください", value: "" },
      ...recipes.map((r) => ({ label: r.name, value: r.name })),
    ],
    [recipes]
  );

  const recordMeal = async () => {
    if (!selectedMeal) return Alert.alert("エラー", "料理を選択してください");
    const recipe = recipes.find((r) => r.name === selectedMeal);
    if (!recipe)
      return Alert.alert("エラー", "選択した料理のレシピが見つかりません");

    // 在庫チェック
    let canMake = true;
    const insufficient: Array<{
      name: string;
      needed: number;
      unit: string;
      current: number;
      missing: number;
    }> = [];
    recipe.ingredients.forEach((ing) => {
      const inv = inventory.find((i) => i.name === ing.name);
      if (!inv || inv.quantity < ing.amount) {
        canMake = false;
        const current = inv ? inv.quantity : 0;
        insufficient.push({
          name: ing.name,
          needed: ing.amount,
          unit: ing.unit,
          current,
          missing: ing.amount - current,
        });
      }
    });

    if (!canMake) {
      // 不足分を買い物リストへ案内
      for (const ing of insufficient) {
        const statusText =
          ing.current === 0 ? "在庫なし" : `在庫: ${ing.current}${ing.unit}`;
        const message = `${ing.name}が足りません\n必要: ${ing.needed}${ing.unit}\n${statusText}\n\n買い物リストに追加しますか？`;
        await new Promise<void>((resolve) => {
          if (Platform.OS === "web") {
            const ok = window.confirm(
              message + "\n\nOKで追加 / キャンセルでスキップ"
            );
            if (ok) {
              const idx = ShoppingList.findIndex(
                (p) => p.name === ing.name && p.unit === ing.unit
              );
              let updated: ShoppingItem[];
              if (idx !== -1) {
                // 既存項目がある場合はquantityを加算
                updated = ShoppingList.map((item, i) =>
                  i === idx
                    ? { ...item, quantity: item.quantity + ing.missing }
                    : item
                );
              } else {
                // 新規項目として追加
                updated = [
                  ...ShoppingList,
                  {
                    id: Date.now() + Math.random(),
                    name: ing.name,
                    quantity: ing.missing,
                    unit: ing.unit,
                    note: `${ing.missing}${ing.unit}必要`,
                    category: "食品",
                    priority: "medium",
                    isPurchased: false,
                  },
                ];
              }
              saveShoppingList(updated).catch(() => {});
              setShoppingList(updated);
            }
            resolve();
          } else {
            setTimeout(() => {
              Alert.alert("材料不足", message, [
                { text: "スキップ", style: "cancel", onPress: () => resolve() },
                {
                  text: "追加",
                  onPress: () => {
                  const idx = ShoppingList.findIndex(
                    (p) => p.name === ing.name && p.unit === ing.unit
                  );
                  let updated: ShoppingItem[];
                  if (idx !== -1) {
                    // 既存項目がある場合はquantityを加算
                    updated = ShoppingList.map((item, i) =>
                      i === idx
                        ? { ...item, quantity: item.quantity + ing.missing }
                        : item
                    );
                  } else {
                    // 新規項目として追加
                    updated = [
                      ...ShoppingList,
                      {
                        id: Date.now() + Math.random(),
                        name: ing.name,
                        quantity: ing.missing,
                        unit: ing.unit,
                        note: `${ing.missing}${ing.unit}必要`,
                        category: "食品",
                        priority: "medium",
                        isPurchased: false,
                      },
                    ];
                  }
                  saveShoppingList(updated).catch(() => {});
                  setShoppingList(updated);
                }
              },
              ]);
            }, 50);
          }
        });
      }
      return Alert.alert(
        "料理を作れません",
        "材料が不足しています。買い物リストを確認してください。"
      );
    }

    // 在庫消費
    const updated = inventory
      .map((it) => {
        const need = recipe.ingredients.find((ing) => ing.name === it.name);
        if (need) {
          const rest = it.quantity - need.amount;
          return rest > 0 ? { ...it, quantity: rest } : null;
        }
        return it;
      })
      .filter((x): x is InventoryItem => !!x);
    setInventory(updated);

    const now = new Date();
    const newMeal: MealRecord = {
      id: Date.now(),
      name: selectedMeal,
      date: now.toLocaleDateString("ja-JP"),
      time: now.toLocaleTimeString("ja-JP", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    const updatedHistory = [newMeal, ...mealHistory];
    setMealHistory(updatedHistory);
    setSelectedMeal("");

    try {
      await Promise.all([
        saveInventory(updated),
        saveMealHistory(updatedHistory),
      ]);
    } catch (e) {
      Alert.alert("エラー", "保存に失敗しました");
    }
    Alert.alert("成功", `${newMeal.name}を記録しました！`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>食事記録</Text>
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={() => setIsFormExpanded(!isFormExpanded)}
        >
          <Text style={styles.toggleButtonText}>
            {isFormExpanded ? "▼ 閉じる" : "▶ 記録"}
          </Text>
        </TouchableOpacity>
      </View>

      {isFormExpanded && (
        <View style={styles.form}>
          <Text style={styles.label}>料理を選択</Text>
          <CustomPicker
            selectedValue={selectedMeal}
            onValueChange={setSelectedMeal}
            items={mealOptions}
            placeholder="料理を選択してください"
          />

          <TouchableOpacity style={styles.button} onPress={recordMeal}>
            <Text style={styles.buttonText}>食事を記録</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.resultHeader}>
        <Text style={styles.resultCount}>
          食事記録一覧 ({mealHistory.length}品)
        </Text>
      </View>

      <ScrollView style={styles.itemList}>
        {mealHistory.length === 0 ? (
          <Text style={styles.emptyState}>食事記録がありません</Text>
        ) : (
          mealHistory.map((meal) => (
            <View key={meal.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemName}>🍽️ {meal.name}</Text>
                <Text style={styles.mealTime}>
                  {meal.date} {meal.time}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
    marginBottom: 4,
  },
  toggleButton: {
    backgroundColor: "#74b9ff",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    minWidth: 80,
    shadowColor: "#74b9ff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  toggleButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  form: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#555",
    marginBottom: 8,
    marginTop: 12,
  },
  button: {
    backgroundColor: "#ff9a9e",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 16,
    shadowColor: "#ff9a9e",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  buttonText: { color: "white", fontSize: 14, fontWeight: "700" },
  itemList: { flex: 1 },
  itemCard: {
    backgroundColor: "white",
    borderRadius: 18,
    padding: 18,
    marginBottom: 12,
    shadowColor: "#ff9a9e",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 1,
    borderColor: "#ffeef0",
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemName: { fontSize: 16, fontWeight: "700", color: "#444", flex: 1 },
  mealTime: {
    fontSize: 12,
    color: "#888",
    fontWeight: "600",
    backgroundColor: "#f0f8ff",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  emptyState: {
    textAlign: "center",
    color: "#aaa",
    fontStyle: "italic",
    fontSize: 16,
    paddingVertical: 40,
    fontWeight: "500",
  },
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  resultCount: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
});
