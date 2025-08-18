import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Card } from "../../components/ui/Card";
import { Chip } from "../../components/ui/Chip";
import { loadInventory, loadMealHistory, loadRecipes, loadShoppingList } from "../../services/storage";
import { theme } from "../../styles/theme";
import { InventoryItem, MealRecord, Recipe, ShoppingItem } from "../../types";
import { jpy } from "../../utils";

export default function HomeScreen() {
  const router = useRouter();
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [mealHistory, setMealHistory] = useState<MealRecord[]>([]);

  useEffect(() => {
    const initializeData = async () => {
      const shoppingListData = await loadShoppingList();
      setShoppingList(shoppingListData);
      const inventoryData = await loadInventory();
      setInventory(inventoryData);
      const recipesData = await loadRecipes();
      setRecipes(recipesData);
      const mealHistoryData = await loadMealHistory();
      setMealHistory( mealHistoryData);
    };
    initializeData();
  }, []);

  // 在庫不足アイテム
  const lowStockItems = inventory.filter((i) => i.quantity <= 1);

  // 統計情報
  const totalShoppingItems = shoppingList.length;

  const totalShoppingEstimate = useMemo(
    () =>
      shoppingList.reduce(
        (sum, i) => sum + (i.price ?? 0) * (i.quantity ?? 1),
        0
      ),
    [shoppingList]
  );
  
  const totalInventoryValue = inventory.reduce(
    (sum, i) => sum + (i.price ?? 0) * (i.quantity || 0),
    0
  );
  const recentMeals = mealHistory.slice(0, 3);

  const navigateToTab = (
    tabName: "inventory" | "shopping" | "recipes" | "meals"
  ) => {
    router.push(`/(tabs)/${tabName}` as const);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={theme.colors.background}
      />

      {/* グラデーションヘッダー */}
      <View style={styles.header}>
        <Text style={styles.title}>🍽️ 食品管理アプリ</Text>
        <Text style={styles.subtitle}>かわいく管理しよう♪</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* タブナビゲーション風のチップ */}
        <View style={styles.tabChips}>
          <Chip label="📦 在庫" onPress={() => navigateToTab("inventory")} />
          <Chip label="🛒 買い物" onPress={() => navigateToTab("shopping")} />
          <Chip label="⭐ おねだり" onPress={() => navigateToTab("recipes")} />
        </View>

        {/* 買い物リストカード */}
        <TouchableOpacity
          style={styles.listCard}
          onPress={() => navigateToTab("shopping")}
          activeOpacity={0.8}
        >
          <Card style={styles.cardContent}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardIcon}>🛒</Text>
                <Text style={styles.cardTitle}>買い物リスト</Text>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{totalShoppingItems}</Text>
              </View>
            </View>

            <View style={styles.cardBody}>
              {totalShoppingItems === 0 ? (
                <Text style={styles.emptyText}>リストは空っぽです</Text>
              ) : (
                <View style={styles.itemsPreview}>
                  <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>総額</Text>
                      <Text style={styles.statValue}>
                        {jpy(totalShoppingEstimate)}
                      </Text>
                    </View>
                    {lowStockItems.length > 0 && (
                      <View style={styles.statItem}>
                        <Text style={styles.statLabel}>商品数</Text>
                        <Text style={[styles.statValue, styles.warningText]}>
                          {totalShoppingItems}件
                        </Text>
                      </View>
                    )}
                  </View>
                  {shoppingList.map((item) => (
                    <View
                      key={`lowstock-${item.id}`}
                      style={styles.previewItem}
                    >
                      <Text style={styles.previewText}>
                        {item.name} (残り{item.quantity})
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </Card>
        </TouchableOpacity>

        {/* 在庫管理カード */}
        <TouchableOpacity
          style={styles.listCard}
          onPress={() => navigateToTab("inventory")}
          activeOpacity={0.8}
        >
          <Card style={styles.cardContent}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardIcon}>📦</Text>
                <Text style={styles.cardTitle}>在庫管理</Text>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{inventory.length}</Text>
              </View>
            </View>

            <View style={styles.cardBody}>
              {inventory.length === 0 ? (
                <Text style={styles.emptyText}>在庫がありません</Text>
              ) : (
                <View style={styles.itemsPreview}>
                  <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>総額</Text>
                      <Text style={styles.statValue}>
                        {jpy(totalInventoryValue)}
                      </Text>
                    </View>
                    {lowStockItems.length > 0 && (
                      <View style={styles.statItem}>
                        <Text style={styles.statLabel}>在庫項目数</Text>
                        <Text style={[styles.statValue, styles.warningText]}>
                          {inventory.length}件
                        </Text>
                      </View>
                    )}
                  </View>

                  {inventory.slice(0, 3).map((item) => (
                    <View key={item.id} style={styles.previewItem}>
                      <Text style={styles.previewText}>
                        {item.name}: {item.quantity} {item.unit}
                      </Text>
                      {item.quantity <= 1 && (
                        <Chip label="⚠️ 少ない" variant="category" />
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          </Card>
        </TouchableOpacity>

        {/* レシピカード */}
        <TouchableOpacity
          style={styles.listCard}
          onPress={() => navigateToTab("recipes")}
          activeOpacity={0.8}
        >
          <Card style={styles.cardContent}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardIcon}>📝</Text>
                <Text style={styles.cardTitle}>レシピ</Text>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{recipes.length}</Text>
              </View>
            </View>

            <View style={styles.cardBody}>
              {recipes.length === 0 ? (
                <Text style={styles.emptyText}>レシピがありません</Text>
              ) : (
                <View style={styles.itemsPreview}>
                  <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>レシピ数</Text>
                      <Text style={styles.statValue}>
                        {recipes.length}品
                      </Text>
                    </View>
                    </View>
                  {recipes.slice(0, 3).map((recipe) => (
                    <View key={recipe.id} style={styles.previewItem}>
                      <Text style={styles.previewText}>🍳 {recipe.name}</Text>
                      <Chip
                        label={`${recipe.ingredients.length}種類`}
                        variant="filter"
                      />
                    </View>
                  ))}
                </View>
              )}
            </View>
          </Card>
        </TouchableOpacity>

        {/* 食事記録カード */}
        <TouchableOpacity
          style={styles.listCard}
          onPress={() => navigateToTab("meals")}
          activeOpacity={0.8}
        >
          <Card style={styles.cardContent}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardIcon}>🍽️</Text>
                <Text style={styles.cardTitle}>食事記録</Text>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{mealHistory.length}</Text>
              </View>
            </View>

            <View style={styles.cardBody}>
              {mealHistory.length === 0 ? (
                <Text style={styles.emptyText}>食事記録がありません</Text>
              ) : (
                <View style={styles.itemsPreview}>
                  <Text style={styles.sectionLabel}>最近の食事</Text>
                  {recentMeals.map((meal) => (
                    <View key={meal.id} style={styles.previewItem}>
                      <View style={styles.mealInfo}>
                        <Text style={styles.previewText}>🍽️ {meal.name}</Text>
                        <Text style={styles.mealTime}>
                          {meal.date} {meal.time}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </Card>
        </TouchableOpacity>

        {/* フッター */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            カードをタップして詳細を見よう！
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  } as const,
  header: {
    backgroundColor: theme.colors.primary,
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
    color: theme.colors.onPrimary,
    textAlign: "center",
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.onPrimary,
    textAlign: "center",
    opacity: 0.9,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.md,
  },
  tabChips: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  listCard: {
    marginBottom: theme.spacing.md,
  },
  cardContent: {
    padding: theme.spacing.lg,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  cardIcon: {
    fontSize: theme.fontSize.xl,
    marginRight: theme.spacing.md,
  },
  cardTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.onSurface,
  },
  countBadge: {
    backgroundColor: theme.colors.tertiary,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    minWidth: 32,
    alignItems: "center",
  },
  countText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.onSurface,
  },
  cardBody: {
    flex: 1,
  },
  emptyText: {
    color: theme.colors.onSurfaceVariant,
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: theme.spacing.xl,
    fontSize: theme.fontSize.md,
  },
  itemsPreview: {
    gap: theme.spacing.sm,
  },
  previewItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: theme.colors.surfaceVariant,
    borderRadius: theme.borderRadius.md,
  },
  previewText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.onSurface,
    fontWeight: theme.fontWeight.medium,
    flex: 1,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.surfaceVariant,
    borderRadius: theme.borderRadius.md,
  },
  statItem: {
    alignItems: "center",
  },
  statLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.onSurfaceVariant,
    marginBottom: theme.spacing.xs,
  },
  statValue: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.onSurface,
  },
  warningText: {
    color: theme.colors.error,
  },
  sectionLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.onSurfaceVariant,
    fontWeight: theme.fontWeight.semibold,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: theme.spacing.sm,
  },
  mealInfo: {
    flex: 1,
  },
  mealTime: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.onSurfaceVariant,
    marginTop: theme.spacing.xs,
  },
  footer: {
    padding: theme.spacing.xl,
    alignItems: "center",
  },
  footerText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.onSurfaceVariant,
    textAlign: "center",
  },
});
