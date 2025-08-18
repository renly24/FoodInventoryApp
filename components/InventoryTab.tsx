import React, { useMemo, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { saveInventory } from "../services/storage";
import { modalStyles } from "../styles/common";
import { theme } from "../styles/theme";
import { InventoryItem, ShoppingItem } from "../types";
import { jpy } from "../utils";
import { Card } from "./ui/Card";
import { CustomModal } from "./ui/CustomModal";
interface ShoppingTabProps {
  inventory: InventoryItem[];
  setInventory: (inventory: InventoryItem[]) => void;
  shoppingList: ShoppingItem[];
  setShoppingList: (shoppingList: ShoppingItem[]) => void;
}

type FilterType = "all" | "purchased" | "unpurchased";
type CategoryFilter = "all" | "食品" | "日用品" | "その他";

export const InventoryTab: React.FC<ShoppingTabProps> = ({
  inventory,
  setInventory,
  shoppingList,
  setShoppingList,
}) => {
  const [InventoryName, setInventoryName] = useState("");
  const [InventoryNote, setInventoryNote] = useState("");
  const [InventoryPrice, setInventoryPrice] = useState("");
  const [InventoryCategory, setInventoryCategory] = useState<
    "食品" | "日用品" | "その他"
  >("食品");
  const [InventoryPriority, setInventoryPriority] = useState<
    "high" | "medium" | "low"
  >("medium");
  const [InventoryQuantity, setInventoryQuantity] = useState("1");
  const [InventoryUnit, setInventoryUnit] = useState("個");
  const [InventoryPurchased, setInventoryPurchased] = useState(false);
  const [isFormExpanded, setIsFormExpanded] = useState(false);

  // 検索・フィルター状態
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");

  // アイテム追加モーダル状態
  const [addItemModalVisible, setAddItemModalVisible] = useState(false);

  // 編集用の状態変数
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [editItemModalVisible, setEditItemModalVisible] = useState(false);

  // バリデーションエラー状態
  const [validationErrors, setValidationErrors] = useState<{
    name?: string;
    quantity?: string;
    price?: string;
  }>({});

  // 在庫リストアイテムを取得
  const inventoryList = useMemo(() => {
    return inventory;
  }, [inventory]);

  // フィルタリングされたアイテムリスト
  const filteredItems = useMemo(() => {
    let items = [...inventoryList];

    // 検索フィルター
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      items = items.filter((item) => item.name.toLowerCase().includes(query));
    }

    // カテゴリフィルター
    if (categoryFilter !== "all") {
      items = items.filter((item) => item.category === categoryFilter);
    }

    return items;
  }, [inventoryList, searchQuery, filterType, categoryFilter]);

  const totalShoppingEstimate = useMemo(
    () =>
      inventoryList.reduce(
        (sum, i) => sum + (i.price ?? 0) * (i.quantity ?? 1),
        0
      ),
    [inventoryList]
  );

  // プラットフォーム対応のアラート関数
  const showAlert = (title: string, message?: string) => {
    if (Platform.OS === "web") {
      window.alert(message ? `${title}: ${message}` : title);
    } else {
      Alert.alert(title, message);
    }
  };

  // プラットフォーム対応の確認ダイアログ関数
  const showConfirm = (
    title: string,
    message: string,
    onConfirm: () => void
  ) => {
    if (Platform.OS === "web") {
      if (window.confirm(`${title}: ${message}`)) {
        onConfirm();
      }
    } else {
      Alert.alert(title, message, [
        { text: "キャンセル", style: "cancel" },
        { text: "削除", onPress: onConfirm },
      ]);
    }
  };

  const removeInventory = (id: number | string) => {
    console.log("removeInventory called, id:", id);

    showConfirm("確認", "本当に削除しますか？", async () => {
      try {
        // 在庫リストから削除
        const updatedInventoryList = inventoryList.filter((i) => i.id !== id);
        setInventory(updatedInventoryList);
        await saveInventory(updatedInventoryList);
        showAlert("成功", "アイテムを削除しました");
      } catch (e) {
        console.error("削除エラー:", e);
        showAlert("エラー", "削除の保存に失敗しました");
      }
    });
  };

  const openAddItemModal = () => {
    setAddItemModalVisible(true);
  };

  const closeAddItemModal = () => {
    setAddItemModalVisible(false);
    // フォームをリセット
    setInventoryName("");
    setInventoryNote("");
    setInventoryPrice("");
    setInventoryCategory("食品");
    setInventoryPriority("medium");
    setInventoryQuantity("1");
    setInventoryUnit("個");
    setInventoryPurchased(false);
  };

  // 編集モーダルを開く
  const openEditItemModal = (item: InventoryItem) => {
    setEditingItem(item);
    setInventoryName(item.name);
    setInventoryNote(item.note || "");
    setInventoryPrice(item.price?.toString() || "");
    setInventoryCategory(item.category || "食品");
    setInventoryPriority(item.priority || "medium");
    setInventoryQuantity(item.quantity.toString());
    setInventoryUnit(item.unit);
    setInventoryPurchased(false);
    setEditItemModalVisible(true);
  };

  // 編集モーダルを閉じる
  const closeEditItemModal = () => {
    setEditItemModalVisible(false);
    setEditingItem(null);
    // フォームをリセット
    setInventoryName("");
    setInventoryNote("");
    setInventoryPrice("");
    setInventoryCategory("食品");
    setInventoryPriority("medium");
    setInventoryQuantity("1");
    setInventoryUnit("個");
    setInventoryPurchased(false);
  };

  // アイテムを更新
  const updateInventoryItem = async () => {
    if (!editingItem) return;

    try {
      const updatedItem: InventoryItem = {
        ...editingItem,
        name: InventoryName.trim(),
        note: InventoryNote.trim() || undefined,
        price: InventoryPrice ? Number(InventoryPrice) : undefined,
        category: InventoryCategory,
        priority: InventoryPriority,
        quantity: parseInt(InventoryQuantity) || 1,
        unit: InventoryUnit,
        updatedAt: new Date().toISOString(),
      };

      const updatedInventoryList = inventoryList.map((item) =>
        item.id === editingItem.id ? updatedItem : item
      );

      setInventory(updatedInventoryList);
      await saveInventory(updatedInventoryList);
      showAlert("成功", "アイテムを更新しました");
      closeEditItemModal();
    } catch (error) {
      console.error("更新エラー:", error);
      showAlert("エラー", "更新に失敗しました");
    }
  };

  const incrementQuantity = () => {
    const currentQuantity = parseInt(InventoryQuantity) || 0;
    const newQuantity = Math.min(currentQuantity + 1, 999); // 最大999個まで
    setInventoryQuantity(newQuantity.toString());
    clearFieldError("quantity");
  };

  const decrementQuantity = () => {
    const currentQuantity = parseInt(InventoryQuantity) || 0;
    if (currentQuantity <= 1) {
      setInventoryQuantity(""); // 1以下の場合は空白にする
    } else {
      const newQuantity = currentQuantity - 1;
      setInventoryQuantity(newQuantity.toString());
    }
    clearFieldError("quantity");
  };

  // 入力変更時にエラーをクリアする関数
  const clearFieldError = (fieldName: keyof typeof validationErrors) => {
    if (validationErrors[fieldName]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[fieldName];
        return newErrors;
      });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>在庫リスト</Text>
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={() => setIsFormExpanded(!isFormExpanded)}
        >
          <Text style={styles.toggleButtonText}>
            {isFormExpanded ? "▼ 閉じる" : "▶ 検索・フィルター"}
          </Text>
        </TouchableOpacity>
      </View>

      {isFormExpanded && (
        <View style={styles.form}>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="🔍 商品名で検索..."
              placeholderTextColor="#999"
            />
          </View>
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
                    filterType === "unpurchased" && styles.activeFilterChip,
                  ]}
                  onPress={() => setFilterType("unpurchased")}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filterType === "unpurchased" &&
                        styles.activeFilterChipText,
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
                      categoryFilter === "日用品" &&
                        styles.activeFilterChipText,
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
                      categoryFilter === "その他" &&
                        styles.activeFilterChipText,
                    ]}
                  >
                    その他
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      )}

      <View style={styles.summaryRow}>
        <Text style={styles.summaryText}>
          見込み合計: {jpy(totalShoppingEstimate)}
        </Text>
      </View>
      {/* 結果表示 */}
      <View style={styles.resultHeader}>
        <Text style={styles.resultCount}>{filteredItems.length}件の商品</Text>
      </View>

      <ScrollView style={styles.itemList}>
        {filteredItems.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              {searchQuery.trim() ||
              filterType !== "all" ||
              categoryFilter !== "all"
                ? "条件に一致する商品がありません"
                : "まだ在庫がありません"}
            </Text>
            <Text style={styles.emptySubtext}>
              {searchQuery.trim() ||
              filterType !== "all" ||
              categoryFilter !== "all"
                ? "検索条件を変更してみてください"
                : "上のフォームから追加してみましょう！"}
            </Text>
          </Card>
        ) : (
          filteredItems.map((item) => (
            <View key={item.id} style={styles.Inventory}>
              <View style={{ flex: 1 }}>
                <Text style={styles.shoppingText}>📝 {item.name}</Text>

                <View style={styles.itemDetails}>
                  <Text style={styles.quantityText}>
                    数量: {item.quantity || 1}
                    {item.unit || "個"}
                  </Text>
                  <Text style={styles.priceText}>
                    単価: {item.price != null ? jpy(item.price) : "-"}
                  </Text>
                  {item.price != null && (
                    <Text style={styles.totalPriceText}>
                      合計: {jpy(item.price * (item.quantity || 1))}
                    </Text>
                  )}
                </View>

                {item.note && (
                  <Text style={styles.metaText}>メモ: {item.note}</Text>
                )}

                <View style={styles.itemLabels}>
                  {item.priority && (
                    <Text
                      style={[
                        styles.priorityLabel,
                        {
                          backgroundColor:
                            item.priority === "high"
                              ? "#ffcdd2"
                              : item.priority === "medium"
                              ? "#fff9c4"
                              : "#c8e6c9",
                        },
                      ]}
                    >
                      {item.priority === "high"
                        ? "🔴 高"
                        : item.priority === "medium"
                        ? "🟡 中"
                        : "🟢 低"}
                    </Text>
                  )}
                </View>
              </View>
              <View style={styles.itemActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => openEditItemModal(item)}
                >
                  <Text style={styles.editButtonText}>✏️ 編集</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => removeInventory(item.id)}
                >
                  <Text style={styles.deleteButtonText}>🗑️ 削除</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* アイテム追加モーダル */}
      <CustomModal visible={addItemModalVisible} onClose={closeAddItemModal}>
        <View style={styles.addItemModalContent}>
          <Text style={styles.addItemModalTitle}>アイテムを追加</Text>

          <Text style={styles.label}>アイテム名</Text>
          <TextInput
            style={styles.input}
            value={InventoryName}
            onChangeText={setInventoryName}
            placeholder="例: ティッシュ、牛乳"
          />

          <Text style={styles.label}>メモ（任意）</Text>
          <TextInput
            style={styles.input}
            value={InventoryNote}
            onChangeText={setInventoryNote}
            placeholder="例: 2パック、特売品"
          />

          {/* 数量と単位 */}
          <View style={styles.rowContainer}>
            <View style={styles.halfWidth}>
              <Text style={styles.label}>数量</Text>
              <TextInput
                style={styles.input}
                value={InventoryQuantity}
                onChangeText={(t) =>
                  setInventoryQuantity(t.replace(/[^0-9]/g, "") || "1")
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
                        InventoryUnit === unit && styles.activeUnitChip,
                      ]}
                      onPress={() => setInventoryUnit(unit)}
                    >
                      <Text
                        style={[
                          styles.unitChipText,
                          InventoryUnit === unit && styles.activeUnitChipText,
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
            value={InventoryPrice}
            onChangeText={(t) => setInventoryPrice(t.replace(/[^0-9.]/g, ""))}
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
                  InventoryCategory === category && styles.activeCategoryChip,
                ]}
                onPress={() => setInventoryCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    InventoryCategory === category &&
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
                  InventoryPriority === priority && styles.activePriorityChip,
                ]}
                onPress={() => setInventoryPriority(priority)}
              >
                <Text
                  style={[
                    styles.priorityChipText,
                    InventoryPriority === priority &&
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
                InventoryPurchased && styles.activeStatusToggle,
              ]}
              onPress={() => setInventoryPurchased(!InventoryPurchased)}
            >
              <Text
                style={[
                  styles.statusToggleText,
                  InventoryPurchased && styles.activeStatusToggleText,
                ]}
              >
                {InventoryPurchased ? "✅ 購入済み" : "⭕ 未購入"}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.addItemModalActions}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={closeAddItemModal}
            >
              <Text style={styles.buttonText}>キャンセル</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.confirmButton]}
              onPress={openAddItemModal}
            >
              <Text style={styles.buttonText}>追加</Text>
            </TouchableOpacity>
          </View>
        </View>
      </CustomModal>

      {/* 編集モーダル */}
      <CustomModal visible={editItemModalVisible} onClose={closeEditItemModal}>
        <View style={styles.addItemModalContent}>
          <Text style={styles.addItemModalTitle}>アイテムを編集</Text>

          <Text style={styles.label}>アイテム名</Text>
          <TextInput
            style={styles.input}
            value={InventoryName}
            onChangeText={setInventoryName}
            placeholder="例: ティッシュ、牛乳"
          />

          <Text style={styles.label}>メモ（任意）</Text>
          <TextInput
            style={styles.input}
            value={InventoryNote}
            onChangeText={setInventoryNote}
            placeholder="例: 2パック、特売品"
          />

          {/* 数量と単位 */}
          <View style={styles.rowContainer}>
            <View style={styles.halfWidth}>
              <Text style={styles.label}>数量</Text>
              <View style={modalStyles.quantityContainer}>
                <TouchableOpacity
                  style={[
                    modalStyles.quantityButton,
                    (!InventoryQuantity || parseInt(InventoryQuantity) <= 0) &&
                      modalStyles.quantityButtonDisabled,
                  ]}
                  onPress={decrementQuantity}
                  disabled={
                    !InventoryQuantity || parseInt(InventoryQuantity) <= 0
                  }
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      modalStyles.quantityButtonText,
                      (!InventoryQuantity ||
                        parseInt(InventoryQuantity) <= 0) &&
                        modalStyles.quantityButtonTextDisabled,
                    ]}
                  >
                    −
                  </Text>
                </TouchableOpacity>
                <TextInput
                  style={[
                    modalStyles.quantityInput,
                    validationErrors.quantity && modalStyles.inputError,
                  ]}
                  value={InventoryQuantity}
                  onChangeText={(t) =>
                    setInventoryQuantity(t.replace(/[^0-9]/g, "") || "1")
                  }
                  placeholder="1"
                  keyboardType="number-pad"
                />
                <TouchableOpacity
                  style={[
                    modalStyles.quantityButton,
                    parseInt(InventoryQuantity) >= 999 &&
                      modalStyles.quantityButtonDisabled,
                  ]}
                  onPress={incrementQuantity}
                  disabled={parseInt(InventoryQuantity) >= 999}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      modalStyles.quantityButtonText,
                      parseInt(InventoryQuantity) >= 999 &&
                        modalStyles.quantityButtonTextDisabled,
                    ]}
                  >
                    ＋
                  </Text>
                </TouchableOpacity>
              </View>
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
                        InventoryUnit === unit && styles.activeUnitChip,
                      ]}
                      onPress={() => setInventoryUnit(unit)}
                    >
                      <Text
                        style={[
                          styles.unitChipText,
                          InventoryUnit === unit && styles.activeUnitChipText,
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
            value={InventoryPrice}
            onChangeText={(t) => setInventoryPrice(t.replace(/[^0-9.]/g, ""))}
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
                  InventoryCategory === category && styles.activeCategoryChip,
                ]}
                onPress={() => setInventoryCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    InventoryCategory === category &&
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
                  InventoryPriority === priority && styles.activePriorityChip,
                ]}
                onPress={() => setInventoryPriority(priority)}
              >
                <Text
                  style={[
                    styles.priorityChipText,
                    InventoryPriority === priority &&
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

          <View style={styles.addItemModalActions}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={closeEditItemModal}
            >
              <Text style={styles.buttonText}>キャンセル</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.confirmButton]}
              onPress={updateInventoryItem}
            >
              <Text style={styles.buttonText}>更新</Text>
            </TouchableOpacity>
          </View>
        </View>
      </CustomModal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.secondary,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.lg,
    borderBottomLeftRadius: theme.borderRadius.xl,
    borderBottomRightRadius: theme.borderRadius.xl,
    ...theme.shadow.lg,
  },
  headerTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.extrabold,
    color: theme.colors.onPrimary,
    textAlign: "center",
    marginBottom: theme.spacing.xs,
  },
  headerSubtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.onPrimary,
    textAlign: "center",
    opacity: 0.9,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
  },
  formCard: {
    marginBottom: theme.spacing.lg,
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
  inputGroup: {
    gap: theme.spacing.sm,
  },
  inputRow: {
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  inputLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.onSurface,
  },
  input: {
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    fontSize: theme.fontSize.md,
    backgroundColor: theme.colors.surface,
    color: theme.colors.onSurface,
  },
  pickerContainer: {
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
  },
  addButton: {
    marginTop: theme.spacing.md,
  },
  inventorySection: {
    flex: 1,
  },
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
  inventoryListTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.md,
    textAlign: "center",
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: theme.spacing.xl,
  },
  emptyText: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.onSurfaceVariant,
    marginBottom: theme.spacing.sm,
  },
  emptySubtext: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.onSurfaceVariant,
    textAlign: "center",
  },
  inventoryCard: {
    marginBottom: theme.spacing.md,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  itemInfo: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  itemName: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.sm,
  },
  itemDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  itemPrice: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.onSurfaceVariant,
  },
  itemExpiry: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.onSurfaceVariant,
  },
  itemNote: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.onSurfaceVariant,
    fontStyle: "italic",
  },
  itemCategory: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.onSurfaceVariant,
  },
  itemActions: {
    alignItems: "flex-end",
    gap: theme.spacing.sm,
  },
  warningChip: {
    marginBottom: theme.spacing.sm,
  },
  shoppingChip: {
    marginBottom: theme.spacing.sm,
  },
  buttonGroup: {
    flexDirection: "column",
    gap: theme.spacing.xs,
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
  updateButton: {
    backgroundColor: "#74b9ff",
    marginRight: 8,
  },
  cancelButton: {
    backgroundColor: "#95a5a6",
  },
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingHorizontal: 4,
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
    gap: 8,
  },
  filterChip: {
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
  },
  activeFilterChip: {
    backgroundColor: "#74b9ff",
    borderColor: "#74b9ff",
  },
  filterChipText: {
    fontSize: 13,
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

  // ShoppingTab固有のスタイル
  summaryRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 8,
  },
  summaryText: { fontSize: 13, fontWeight: "700", color: "#444" },
  itemList: { flex: 1 },
  Inventory: {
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

  // 新しいスタイル
  itemLabels: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 4,
  },
  priorityLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#333",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: "flex-start",
  },

  successButton: {
    backgroundColor: "#4CAF50",
  },

  // 購入モーダルのスタイル
  purchaseModalContent: {
    padding: 20,
  },
  purchaseModalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    textAlign: "center",
    marginBottom: 20,
  },
  purchaseItemInfo: {
    backgroundColor: "#f8f9fa",
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },
  purchaseItemName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 5,
  },
  purchaseItemUnit: {
    fontSize: 14,
    color: "#666",
  },
  quantityInputContainer: {
    marginBottom: 20,
  },
  quantityLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 10,
    textAlign: "center",
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    overflow: "hidden",
  },
  quantityButton: {
    backgroundColor: "#f8f9fa",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
  },
  quantityButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#74b9ff",
  },
  quantityInput: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 15,
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    backgroundColor: "#fff",
  },
  purchaseModalActions: {
    flexDirection: "row",
    gap: 12,
  },
  confirmButton: {
    backgroundColor: "#4CAF50",
    flex: 1,
  },
  // 新しいアクションボタンのスタイル
  actionButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginBottom: 6,
    minWidth: 80,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  purchaseButton: {
    backgroundColor: "#4CAF50",
  },
  repurchaseButton: {
    backgroundColor: "#2196F3",
  },
  editButton: {
    backgroundColor: "#2196F3",
  },
  editButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#f44336",
  },
  actionButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  deleteButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  // 新しく追加するスタイル
  quantityText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#74b9ff",
    marginBottom: 2,
  },
  priceText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#ff6b6b",
    marginBottom: 2,
  },
  totalPriceText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#28a745",
  },
  // アイテム追加ボタンのスタイル
  addButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  // アイテム追加モーダルのスタイル
  addItemModalContent: {
    padding: 20,
    maxHeight: "90%",
  },
  addItemModalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    textAlign: "center",
    marginBottom: 20,
  },
  addItemModalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },

  // 不足しているスタイル
  resultCount: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#555",
    marginBottom: 8,
    marginTop: 12,
  },
});
