import React, { useEffect, useState } from "react";
import {
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MealTab } from "../../components/MealTab";
import {
  loadData,
  saveInventory,
  saveMealHistory,
  saveShoppingList,
} from "../../services/storage";
import { theme } from "../../styles/theme";
import {
  InventoryItem,
  ManualShoppingItem,
  MealRecord,
  Recipe,
} from "../../types";

export default function MealsScreen() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [mealHistory, setMealHistory] = useState<MealRecord[]>([]);
  const [manualShoppingList, setManualShoppingList] = useState<
    ManualShoppingItem[]
  >([]);

  useEffect(() => {
    const initializeData = async () => {
      const data = await loadData();
      setInventory(data.inventory);
      setRecipes(data.recipes);
      setMealHistory(data.mealHistory);
      setManualShoppingList(data.manualShoppingList);
    };
    initializeData();
  }, []);

  const handleUpdateInventory = async (updatedInventory: InventoryItem[]) => {
    setInventory(updatedInventory);
    try {
      await saveInventory(updatedInventory);
    } catch (e) {
      Alert.alert("エラー", "在庫の保存に失敗しました");
    }
  };

  const handleUpdateMealHistory = async (updatedHistory: MealRecord[]) => {
    setMealHistory(updatedHistory);
    try {
      await saveMealHistory(updatedHistory);
    } catch (e) {
      Alert.alert("エラー", "食事記録の保存に失敗しました");
    }
  };

  const handleUpdateShoppingList = async (
    updatedList: ManualShoppingItem[]
  ) => {
    setManualShoppingList(updatedList);
    try {
      await saveShoppingList(updatedList);
    } catch (e) {
      Alert.alert("エラー", "買い物リストの保存に失敗しました");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={theme.colors.background}
      />

      {/* グラデーションヘッダー */}
      <View style={styles.header}>
        <Text style={styles.title}>🍽️ 食事記録</Text>
        <Text style={styles.subtitle}>美味しい記録を残そう♪</Text>
      </View>

      <View style={styles.content}>
        <MealTab
          inventory={inventory}
          setInventory={handleUpdateInventory}
          recipes={recipes}
          mealHistory={mealHistory}
          setMealHistory={handleUpdateMealHistory}
          manualShoppingList={manualShoppingList}
          setManualShoppingList={handleUpdateShoppingList}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.tertiary,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.lg,
    borderBottomLeftRadius: theme.borderRadius.xl,
    borderBottomRightRadius: theme.borderRadius.xl,
    ...theme.shadow.lg,
  },
  title: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.extrabold,
    color: theme.colors.onTertiary,
    textAlign: "center",
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.onTertiary,
    textAlign: "center",
    opacity: 0.9,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
  },
});
