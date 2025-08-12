import React, { useMemo, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { saveShoppingList } from "../services/storage";
import { InventoryItem, ManualShoppingItem } from "../types";
import { jpy } from "../utils";

interface ShoppingTabProps {
  inventory: InventoryItem[];
  manualShoppingList: ManualShoppingItem[];
  setManualShoppingList: (list: ManualShoppingItem[]) => void;
}

type FilterType = "all" | "lowStock" | "manual" | "purchased" | "unpurchased";
type CategoryFilter = "all" | "食品" | "日用品" | "その他";

export const ShoppingTab: React.FC<ShoppingTabProps> = ({
  inventory,
  manualShoppingList,
  setManualShoppingList,
}) => {
  const [shoppingItemName, setShoppingItemName] = useState("");
  const [shoppingItemNote, setShoppingItemNote] = useState("");
  const [shoppingItemPrice, setShoppingItemPrice] = useState("");
  const [shoppingItemCategory, setShoppingItemCategory] = useState<
    "食品" | "日用品" | "その他"
  >("食品");
  const [shoppingItemPriority, setShoppingItemPriority] = useState<
    "high" | "medium" | "low"
  >("medium");
  const [shoppingItemQuantity, setShoppingItemQuantity] = useState("1");
  const [shoppingItemUnit, setShoppingItemUnit] = useState("個");
  const [shoppingItemPurchased, setShoppingItemPurchased] = useState(false);
  const [isFormExpanded, setIsFormExpanded] = useState(false);

  // 検索・フィルター状態
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");

  const lowStockItems: InventoryItem[] = useMemo(
    () => inventory.filter((i) => i.quantity <= 1),
    [inventory]
  );

  // フィルタリングされたアイテムリスト
  const filteredItems = useMemo(() => {
    let allItems: Array<{
      id: string | number;
      name: string;
      type: "lowStock" | "manual";
      item: InventoryItem | ManualShoppingItem;
    }> = [];

    // 在庫不足アイテムを追加
    lowStockItems.forEach((item) => {
      allItems.push({
        id: `lowStock-${item.id}`,
        name: item.name,
        type: "lowStock",
        item,
      });
    });

    // 手動追加アイテムを追加
    manualShoppingList.forEach((item) => {
      allItems.push({
        id: `manual-${item.id}`,
        name: item.name,
        type: "manual",
        item,
      });
    });

    // 検索フィルター
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      allItems = allItems.filter((item) =>
        item.name.toLowerCase().includes(query)
      );
    }

    // タイプフィルター
    if (filterType !== "all") {
      if (filterType === "lowStock") {
        allItems = allItems.filter((item) => item.type === "lowStock");
      } else if (filterType === "manual") {
        allItems = allItems.filter((item) => item.type === "manual");
      } else if (filterType === "purchased") {
        allItems = allItems.filter((item) => {
          if (item.type === "manual") {
            return (item.item as ManualShoppingItem).isPurchased;
          }
          return false; // 在庫不足アイテムは購入状態がない
        });
      } else if (filterType === "unpurchased") {
        allItems = allItems.filter((item) => {
          if (item.type === "manual") {
            return !(item.item as ManualShoppingItem).isPurchased;
          }
          return true; // 在庫不足アイテムは未購入扱い
        });
      }
    }

    // カテゴリフィルター
    if (categoryFilter !== "all") {
      allItems = allItems.filter((item) => {
        if (item.type === "manual") {
          return (item.item as ManualShoppingItem).category === categoryFilter;
        }
        return categoryFilter === "食品"; // 在庫不足アイテムは食品扱い
      });
    }

    return allItems;
  }, [
    lowStockItems,
    manualShoppingList,
    searchQuery,
    filterType,
    categoryFilter,
  ]);

  const totalShoppingEstimate = useMemo(
    () => manualShoppingList.reduce((sum, i) => sum + (i.price ?? 0), 0),
    [manualShoppingList]
  );

  const addManualShoppingItem = async () => {
    if (!shoppingItemName.trim()) return;

    const price = shoppingItemPrice ? Number(shoppingItemPrice) : undefined;
    const quantity = parseInt(shoppingItemQuantity) || 1;

    const newItem: ManualShoppingItem = {
      id: Date.now(),
      name: shoppingItemName.trim(),
      note: shoppingItemNote || undefined,
      price,
      category: shoppingItemCategory,
      priority: shoppingItemPriority,
      quantity,
      unit: shoppingItemUnit,
      isPurchased: shoppingItemPurchased,
    };

    const updatedList = [...manualShoppingList, newItem];
    setManualShoppingList(updatedList);

    try {
      await saveShoppingList(updatedList);
    } catch (e) {
      Alert.alert("エラー", "保存に失敗しました");
    }

    // フォームをリセット
    setShoppingItemName("");
    setShoppingItemNote("");
    setShoppingItemPrice("");
    setShoppingItemCategory("食品");
    setShoppingItemPriority("medium");
    setShoppingItemQuantity("1");
    setShoppingItemUnit("個");
    setShoppingItemPurchased(false);
  };

  const removeManualShoppingItem = (id: number) => {
    Alert.alert("確認", "本当に削除しますか？", [
      { text: "キャンセル", style: "cancel" },
      {
        text: "削除",
        onPress: async () => {
          const updated = manualShoppingList.filter((i) => i.id !== id);
          setManualShoppingList(updated);
          try {
            await saveShoppingList(updated);
          } catch (e) {
            Alert.alert("エラー", "削除の保存に失敗しました");
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>買い物リスト</Text>
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={() => setIsFormExpanded(!isFormExpanded)}
        >
          <Text style={styles.toggleButtonText}>
            {isFormExpanded ? "▼ 閉じる" : "▶ 追加"}
          </Text>
        </TouchableOpacity>
      </View>

      {isFormExpanded && (
        <View style={styles.form}>
          <Text style={styles.label}>アイテム名</Text>
          <TextInput
            style={styles.input}
            value={shoppingItemName}
            onChangeText={setShoppingItemName}
            placeholder="例: ティッシュ、牛乳"
          />

          <Text style={styles.label}>メモ（任意）</Text>
          <TextInput
            style={styles.input}
            value={shoppingItemNote}
            onChangeText={setShoppingItemNote}
            placeholder="例: 2パック、特売品"
          />

          {/* 数量と単位 */}
          <View style={styles.rowContainer}>
            <View style={styles.halfWidth}>
              <Text style={styles.label}>数量</Text>
              <TextInput
                style={styles.input}
                value={shoppingItemQuantity}
                onChangeText={(t) =>
                  setShoppingItemQuantity(t.replace(/[^0-9]/g, "") || "1")
                }
                placeholder="1"
                keyboardType="number-pad"
              />
            </View>
            <View style={styles.halfWidth}>
              <Text style={styles.label}>単位</Text>
              <View style={styles.unitSelector}>
                {["個", "本", "袋", "パック", "kg", "g", "L", "ml"].map(
                  (unit) => (
                    <TouchableOpacity
                      key={unit}
                      style={[
                        styles.unitChip,
                        shoppingItemUnit === unit && styles.activeUnitChip,
                      ]}
                      onPress={() => setShoppingItemUnit(unit)}
                    >
                      <Text
                        style={[
                          styles.unitChipText,
                          shoppingItemUnit === unit &&
                            styles.activeUnitChipText,
                        ]}
                      >
                        {unit}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </View>
            </View>
          </View>

          <Text style={styles.label}>予定単価 (¥)（任意）</Text>
          <TextInput
            style={styles.input}
            value={shoppingItemPrice}
            onChangeText={(t) =>
              setShoppingItemPrice(t.replace(/[^0-9.]/g, ""))
            }
            placeholder="例: 158"
            keyboardType="decimal-pad"
          />

          {/* カテゴリ選択 */}
          <Text style={styles.label}>カテゴリ</Text>
          <View style={styles.categorySelector}>
            {(["食品", "日用品", "その他"] as const).map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryChip,
                  shoppingItemCategory === category &&
                    styles.activeCategoryChip,
                ]}
                onPress={() => setShoppingItemCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    shoppingItemCategory === category &&
                      styles.activeCategoryChipText,
                  ]}
                >
                  {category === "食品"
                    ? "🍎 食品"
                    : category === "日用品"
                    ? "🧴 日用品"
                    : "📦 その他"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* 優先度選択 */}
          <Text style={styles.label}>優先度</Text>
          <View style={styles.prioritySelector}>
            {(["high", "medium", "low"] as const).map((priority) => (
              <TouchableOpacity
                key={priority}
                style={[
                  styles.priorityChip,
                  shoppingItemPriority === priority &&
                    styles.activePriorityChip,
                ]}
                onPress={() => setShoppingItemPriority(priority)}
              >
                <Text
                  style={[
                    styles.priorityChipText,
                    shoppingItemPriority === priority &&
                      styles.activePriorityChipText,
                  ]}
                >
                  {priority === "high"
                    ? "🔴 高"
                    : priority === "medium"
                    ? "🟡 中"
                    : "🟢 低"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* 購入ステータス */}
          <View style={styles.statusContainer}>
            <Text style={styles.label}>ステータス</Text>
            <TouchableOpacity
              style={[
                styles.statusToggle,
                shoppingItemPurchased && styles.activeStatusToggle,
              ]}
              onPress={() => setShoppingItemPurchased(!shoppingItemPurchased)}
            >
              <Text
                style={[
                  styles.statusToggleText,
                  shoppingItemPurchased && styles.activeStatusToggleText,
                ]}
              >
                {shoppingItemPurchased ? "✅ 購入済み" : "⭕ 未購入"}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={addManualShoppingItem}
          >
            <Text style={styles.buttonText}>リストに追加</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.summaryRow}>
        <Text style={styles.summaryText}>
          見込み合計: {jpy(totalShoppingEstimate)}
        </Text>
      </View>

      {/* 検索バー */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="🔍 商品名で検索..."
          placeholderTextColor="#999"
        />
      </View>

      {/* フィルターチップ */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterChips}>
            {/* タイプフィルター */}
            <TouchableOpacity
              style={[
                styles.filterChip,
                filterType === "all" && styles.activeFilterChip,
              ]}
              onPress={() => setFilterType("all")}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filterType === "all" && styles.activeFilterChipText,
                ]}
              >
                すべて
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                filterType === "lowStock" && styles.activeFilterChip,
              ]}
              onPress={() => setFilterType("lowStock")}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filterType === "lowStock" && styles.activeFilterChipText,
                ]}
              >
                🛒 在庫不足
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                filterType === "manual" && styles.activeFilterChip,
              ]}
              onPress={() => setFilterType("manual")}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filterType === "manual" && styles.activeFilterChipText,
                ]}
              >
                📝 手動追加
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                filterType === "unpurchased" && styles.activeFilterChip,
              ]}
              onPress={() => setFilterType("unpurchased")}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filterType === "unpurchased" && styles.activeFilterChipText,
                ]}
              >
                未購入
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                filterType === "purchased" && styles.activeFilterChip,
              ]}
              onPress={() => setFilterType("purchased")}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filterType === "purchased" && styles.activeFilterChipText,
                ]}
              >
                購入済み
              </Text>
            </TouchableOpacity>

            {/* カテゴリフィルター */}
            <View style={styles.filterSeparator} />

            <TouchableOpacity
              style={[
                styles.filterChip,
                categoryFilter === "all" && styles.activeFilterChip,
              ]}
              onPress={() => setCategoryFilter("all")}
            >
              <Text
                style={[
                  styles.filterChipText,
                  categoryFilter === "all" && styles.activeFilterChipText,
                ]}
              >
                全カテゴリ
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                categoryFilter === "食品" && styles.activeFilterChip,
              ]}
              onPress={() => setCategoryFilter("食品")}
            >
              <Text
                style={[
                  styles.filterChipText,
                  categoryFilter === "食品" && styles.activeFilterChipText,
                ]}
              >
                食品
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                categoryFilter === "日用品" && styles.activeFilterChip,
              ]}
              onPress={() => setCategoryFilter("日用品")}
            >
              <Text
                style={[
                  styles.filterChipText,
                  categoryFilter === "日用品" && styles.activeFilterChipText,
                ]}
              >
                日用品
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                categoryFilter === "その他" && styles.activeFilterChip,
              ]}
              onPress={() => setCategoryFilter("その他")}
            >
              <Text
                style={[
                  styles.filterChipText,
                  categoryFilter === "その他" && styles.activeFilterChipText,
                ]}
              >
                その他
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {/* 結果表示 */}
      <View style={styles.resultHeader}>
        <Text style={styles.resultCount}>{filteredItems.length}件の商品</Text>
      </View>

      <ScrollView style={styles.itemList}>
        {filteredItems.length === 0 ? (
          <Text style={styles.emptyState}>
            {searchQuery.trim() ||
            filterType !== "all" ||
            categoryFilter !== "all"
              ? "条件に一致する商品がありません"
              : "買い物リストは空です"}
          </Text>
        ) : (
          filteredItems.map((filteredItem) => {
            const { item, type } = filteredItem;

            const inventoryItem = item as InventoryItem;
            return (
              <View key={filteredItem.id} style={styles.shoppingItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.shoppingText}>
                    🛒 {inventoryItem.name} (残り: {inventoryItem.quantity}{" "}
                    {inventoryItem.unit})
                  </Text>
                  {inventoryItem.price != null && (
                    <Text style={styles.metaText}>
                      目安単価: {jpy(inventoryItem.price)} /{" "}
                      {inventoryItem.unit}
                    </Text>
                  )}
                  <Text style={styles.itemTypeLabel}>在庫不足</Text>
                </View>
                <TouchableOpacity
                  style={[styles.button, styles.dangerButton]}
                  onPress={() => removeManualShoppingItem(inventoryItem.id)}
                >
                  <Text style={styles.buttonText}>削除</Text>
                </TouchableOpacity>
              </View>
            );
          })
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
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#fff",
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
  dangerButton: { backgroundColor: "#fd79a8" },
  buttonText: { color: "white", fontSize: 14, fontWeight: "700" },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 8,
  },
  summaryText: { fontSize: 13, fontWeight: "700", color: "#444" },
  itemList: { flex: 1 },
  shoppingItem: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#74b9ff",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
    borderLeftWidth: 5,
    borderLeftColor: "#74b9ff",
  },
  shoppingText: {
    fontSize: 14,
    flex: 1,
    marginRight: 10,
    fontWeight: "600",
    color: "#444",
  },
  metaText: { fontSize: 12, color: "#666", marginTop: 4 },
  emptyState: {
    textAlign: "center",
    color: "#aaa",
    fontStyle: "italic",
    fontSize: 16,
    paddingVertical: 40,
    fontWeight: "500",
  },
  // 検索バーのスタイル
  searchContainer: {
    marginBottom: 16,
  },
  searchInput: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  // フィルターのスタイル
  filterContainer: {
    marginBottom: 16,
  },
  filterChips: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  filterChip: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  activeFilterChip: {
    backgroundColor: "#74b9ff",
    borderColor: "#74b9ff",
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  activeFilterChipText: {
    color: "white",
  },
  filterSeparator: {
    width: 1,
    height: 20,
    backgroundColor: "#e0e0e0",
    marginHorizontal: 8,
  },
  // 結果表示のスタイル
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
  // アイテムタイプラベル
  itemTypeLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#74b9ff",
    backgroundColor: "#f0f8ff",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 4,
    alignSelf: "flex-start",
  },
  // フォーム要素のスタイル
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  // 単位選択のスタイル
  unitSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  unitChip: {
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  activeUnitChip: {
    backgroundColor: "#74b9ff",
    borderColor: "#74b9ff",
  },
  unitChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
  },
  activeUnitChipText: {
    color: "white",
  },
  // カテゴリ選択のスタイル
  categorySelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  categoryChip: {
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flex: 1,
    alignItems: "center",
  },
  activeCategoryChip: {
    backgroundColor: "#ff9a9e",
    borderColor: "#ff9a9e",
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  activeCategoryChipText: {
    color: "white",
  },
  // 優先度選択のスタイル
  prioritySelector: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  priorityChip: {
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flex: 1,
    alignItems: "center",
  },
  activePriorityChip: {
    backgroundColor: "#ffd93d",
    borderColor: "#ffd93d",
  },
  priorityChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  activePriorityChipText: {
    color: "#333",
  },
  // ステータス選択のスタイル
  statusContainer: {
    marginTop: 8,
  },
  statusToggle: {
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 4,
  },
  activeStatusToggle: {
    backgroundColor: "#a8e6cf",
    borderColor: "#a8e6cf",
  },
  statusToggleText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  activeStatusToggleText: {
    color: "#2d5a3d",
  },
});
