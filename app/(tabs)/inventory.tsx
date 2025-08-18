import React, { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { InventoryTab } from "../../components/InventoryTab";
import { CustomModal } from "../../components/ui/CustomModal";
import { PositionedFAB } from "../../components/ui/FAB";
import { loadInventory, saveShoppingList } from "../../services/storage";
import { theme } from "../../styles";
import { InventoryItem, ShoppingItem } from "../../types";

import { v4 as uuidv4 } from "uuid";

export default function ShoppingScreen() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);

  // モーダル用の状態
  const [InventoryName, setInventoryName] = useState("");
  const [InventoryNote, setInventoryNote] = useState("");
  const [InventoryPrice, setInventoryPrice] = useState("");
  const [InventoryCategory, setInventoryCategory] = useState<
    "食品" | "日用品" | "その他"
  >("食品");
  const [InventoryPriority, setInventoryPriority] = useState<
    "high" | "medium" | "low"
  >("medium");
  const [InventoryQuantity, setInventoryQuantity] = useState("");
  const [InventoryUnit, setInventoryUnit] = useState("個");
  const [InventoryPurchased, setInventoryPurchased] = useState(false);

  // バリデーションエラー状態
  const [validationErrors, setValidationErrors] = useState<{
    name?: string;
    quantity?: string;
    price?: string;
  }>({});

  useEffect(() => {
    const initializeData = async () => {
      const data = await loadInventory();
      setInventory(data);
    };
    initializeData();
  }, []);

  const openAddModal = () => {
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setIsModalVisible(false);
    // フォームをリセット
    setInventoryName("");
    setInventoryNote("");
    setInventoryPrice("");
    setInventoryCategory("食品");
    setInventoryPriority("medium");
    setInventoryQuantity("");
    setInventoryUnit("個");
    setInventoryPurchased(false);
    setValidationErrors({});
  };

  // プラットフォーム対応のアラート関数
  const showAlert = (title: string, message?: string) => {
    if (Platform.OS === "web") {
      window.alert(message ? `${title}: ${message}` : title);
    } else {
      Alert.alert(title, message);
    }
  };

  // バリデーション関数
  const validateForm = () => {
    const errors: { name?: string; quantity?: string; price?: string } = {};

    // アイテム名の検証
    if (!InventoryName.trim()) {
      errors.name = "アイテム名は必須です";
    }

    // 数量の検証
    if (!InventoryQuantity.trim()) {
      errors.quantity = "数量を入力してください";
    } else {
      const quantity = parseInt(InventoryQuantity) || 0;
      if (quantity <= 0) {
        errors.quantity = "数量は1以上の値を入力してください";
      }
    }

    // 価格の検証（任意だが、入力されている場合は正の値である必要がある）
    const price = InventoryPrice ? Number(InventoryPrice) : undefined;
    if (price !== undefined && price < 0) {
      errors.price = "価格は0以上の値を入力してください";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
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

  // 数量を増減する関数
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

  const closeAddItemModal = () => {
    setIsModalVisible(false);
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

  const addInventory = async () => {
    console.log("addManualInventory called, itemName:", InventoryName);

    // バリデーション実行
    if (!validateForm()) {
      console.log("バリデーションエラー:", validationErrors);
      return;
    }

    // 数値の変換（バリデーション済みなので安全）
    const price = InventoryPrice ? Number(InventoryPrice) : undefined;
    const quantity = parseInt(InventoryQuantity) || 1; // 空白の場合は1をデフォルト値として使用

    try {
      const now = new Date();
      // 新しいアイテムを作成
      const newItem: InventoryItem = {
        id: Date.now() + Math.random(), // より一意性を保つためにランダム値を追加
        name: InventoryName.trim(),
        quantity,
        unit: InventoryUnit,
        price,
        category: InventoryCategory,
        note: InventoryNote,
        priority: InventoryPriority,
        nameKey: uuidv4(),
        createdAt: now.toISOString(),
        updatedAt: now.toISOString()
      };

      console.log("newItem",'${newItem}')

      // 重複チェック（同じ名前とカテゴリのアイテムがあるかチェック）
      const existingItem = shoppingList.find(
        (item) =>
          item.name.toLowerCase() === newItem.name.toLowerCase() &&
          item.category === newItem.category
      );

      if (existingItem) {
        Alert.alert(
          "重複アイテム",
          `「${newItem.name}」は既にリストに追加されています。数量を更新しますか？`,
          [
            { text: "キャンセル", style: "cancel" },
            {
              text: "数量を更新",
              onPress: async () => {
                const updatedShoppingList = shoppingList.map((item) =>
                  item.id === existingItem.id
                    ? { ...item, quantity: (item.quantity || 1) + quantity }
                    : item
                );
                await saveShoppingList(updatedShoppingList);
                closeModal();
                Alert.alert("成功", `「${newItem.name}」の数量を更新しました`);
              },
            },
          ]
        );
        return;
      }

      // リストに追加
      const updatedInventory = [...shoppingList, newItem];
      await saveShoppingList(updatedInventory);
      closeModal();

      // 成功メッセージ
      showAlert("成功", `「${newItem.name}」を買い物リストに追加しました！`);
    } catch (error) {
      console.error("アイテム追加エラー:", error);
      showAlert(
        "エラー",
        "アイテムの追加に失敗しました。もう一度お試しください。"
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={theme.colors.background}
      />

      {/* ヘッダー */}
      <View style={styles.header}>
        <Text style={styles.title}>🧳 在庫リスト</Text>
        <Text style={styles.subtitle}>在庫大丈夫？</Text>
      </View>

      <View style={styles.content}>
        <InventoryTab
          inventory={inventory}
          setInventory={setInventory}
          shoppingList={shoppingList}
          setShoppingList={setShoppingList}
        />
      </View>

      <PositionedFAB
        onPress={openAddModal}
        icon="pencil-plus"
        accessibilityLabel="在庫を追加"
         style={{ bottom: 96 }} 
      />

      <CustomModal visible={isModalVisible} onClose={closeModal}>
        <View style={modalStyles.form}>
          {/* エラーメッセージ表示エリア */}
          {Object.keys(validationErrors).length > 0 && (
            <View style={modalStyles.errorContainer}>
              <Text style={modalStyles.errorTitle}>⚠️ 入力エラー</Text>
              {validationErrors.name && (
                <Text style={modalStyles.errorText}>
                  • {validationErrors.name}
                </Text>
              )}
              {validationErrors.quantity && (
                <Text style={modalStyles.errorText}>
                  • {validationErrors.quantity}
                </Text>
              )}
              {validationErrors.price && (
                <Text style={modalStyles.errorText}>
                  • {validationErrors.price}
                </Text>
              )}
            </View>
          )}

          <Text style={modalStyles.label}>
            アイテム名 <Text style={modalStyles.required}>*</Text>
          </Text>
          <TextInput
            style={[
              modalStyles.input,
              validationErrors.name && modalStyles.inputError,
            ]}
            value={InventoryName}
            onChangeText={(text) => {
              setInventoryName(text);
              clearFieldError("name");
            }}
            placeholder="例: ティッシュ、牛乳"
            autoFocus
          />

          <Text style={modalStyles.label}>メモ（任意）</Text>
          <TextInput
            style={modalStyles.input}
            value={InventoryNote}
            onChangeText={setInventoryNote}
            placeholder="例: 2パック、特売品"
          />

          <View style={modalStyles.rowContainer}>
            <View style={modalStyles.halfWidth}>
              <Text style={modalStyles.label}>
                数量 <Text style={modalStyles.required}>*</Text>
              </Text>
              <View style={modalStyles.quantityContainer}>
                <TouchableOpacity
                  style={[
                    modalStyles.quantityButton,
                    (!InventoryQuantity ||
                      parseInt(InventoryQuantity) <= 0) &&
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
                  onChangeText={(t) => {
                    const cleanValue = t.replace(/[^0-9]/g, "");
                    if (cleanValue === "") {
                      // 空白を許可
                      setInventoryQuantity("");
                      clearFieldError("quantity");
                    } else {
                      const numValue = parseInt(cleanValue);
                      if (numValue >= 1 && numValue <= 999) {
                        setInventoryQuantity(cleanValue);
                        clearFieldError("quantity");
                      }
                    }
                  }}
                  placeholder="数量を入力"
                  keyboardType="number-pad"
                  textAlign="center"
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
            <View style={modalStyles.halfWidth}>
              <Text style={modalStyles.label}>単位</Text>
              <View style={modalStyles.unitSelector}>
                {["個", "本", "袋", "パック", "kg", "g", "L", "ml"].map(
                  (unit) => (
                    <TouchableOpacity
                      key={unit}
                      style={[
                        modalStyles.unitChip,
                        InventoryUnit === unit && modalStyles.activeUnitChip,
                      ]}
                      onPress={() => setInventoryUnit(unit)}
                    >
                      <Text
                        style={[
                          modalStyles.unitChipText,
                          InventoryUnit === unit &&
                            modalStyles.activeUnitChipText,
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

          <Text style={modalStyles.label}>予定単価 (¥)（任意）</Text>
          <TextInput
            style={[
              modalStyles.input,
              validationErrors.price && modalStyles.inputError,
            ]}
            value={InventoryPrice}
            onChangeText={(t) => {
              setInventoryPrice(t.replace(/[^0-9.]/g, ""));
              clearFieldError("price");
            }}
            placeholder="例: 158"
            keyboardType="decimal-pad"
          />

          <Text style={modalStyles.label}>カテゴリ</Text>
          <View style={modalStyles.categorySelector}>
            {(["食品", "日用品", "その他"] as const).map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  modalStyles.categoryChip,
                  InventoryCategory === category &&
                    modalStyles.activeCategoryChip,
                ]}
                onPress={() => setInventoryCategory(category)}
              >
                <Text
                  style={[
                    modalStyles.categoryChipText,
                    InventoryCategory === category &&
                      modalStyles.activeCategoryChipText,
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

          <Text style={modalStyles.label}>優先度</Text>
          <View style={modalStyles.prioritySelector}>
            {(["high", "medium", "low"] as const).map((priority) => (
              <TouchableOpacity
                key={priority}
                style={[
                  modalStyles.priorityChip,
                  InventoryPriority === priority &&
                    modalStyles.activePriorityChip,
                ]}
                onPress={() => setInventoryPriority(priority)}
              >
                <Text
                  style={[
                    modalStyles.priorityChipText,
                    InventoryPriority === priority &&
                      modalStyles.activePriorityChipText,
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

          <View style={modalStyles.statusContainer}>
            <Text style={modalStyles.label}>ステータス</Text>
            <TouchableOpacity
              style={[
                modalStyles.statusToggle,
                InventoryPurchased && modalStyles.activeStatusToggle,
              ]}
              onPress={() => setInventoryPurchased(!InventoryPurchased)}
            >
              <Text
                style={[
                  modalStyles.statusToggleText,
                  InventoryPurchased && modalStyles.activeStatusToggleText,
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
              onPress={addInventory}
            >
              <Text style={styles.buttonText}>追加</Text>
            </TouchableOpacity>
          </View>

        </View>
      </CustomModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    // theme に primaryVariant が無ければ primary に変更
    backgroundColor: theme.colors.secondary,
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
    color: theme.colors.onSurfaceVariant,
    textAlign: "center",
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.onSurfaceVariant,
    textAlign: "center",
    opacity: 0.9,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
  },
  
  // ShoppingTab.tsxと統一するためのスタイル
  addItemModalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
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
  buttonText: { 
    color: "white", 
    fontSize: 14, 
    fontWeight: "700" 
  },
  cancelButton: {
    backgroundColor: "#6c757d",
    flex: 1,
  },
  confirmButton: {
    backgroundColor: "#4CAF50",
    flex: 1,
  },
});

const modalStyles = StyleSheet.create({
  form: {
    padding: 20,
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

  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  halfWidth: { flex: 1 },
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
  unitChipText: { fontSize: 12, fontWeight: "600", color: "#666" },
  activeUnitChipText: { color: "white" },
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
  activeCategoryChip: { backgroundColor: "#ff9a9e", borderColor: "#ff9a9e" },
  categoryChipText: { fontSize: 14, fontWeight: "600", color: "#666" },
  activeCategoryChipText: { color: "white" },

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
  activePriorityChip: { backgroundColor: "#ffd93d", borderColor: "#ffd93d" },
  priorityChipText: { fontSize: 14, fontWeight: "600", color: "#666" },
  activePriorityChipText: { color: "#333" },

  // ステータス選択のスタイル
  statusContainer: { marginTop: 8 },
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
  activeStatusToggle: { backgroundColor: "#a8e6cf", borderColor: "#a8e6cf" },
  statusToggleText: { fontSize: 14, fontWeight: "600", color: "#666" },
  activeStatusToggleText: { color: "#2d5a3d" },

  // エラー表示のスタイル
  errorContainer: {
    backgroundColor: "#ffebee",
    borderWidth: 1,
    borderColor: "#ffcdd2",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#c62828",
    marginBottom: 4,
  },
  errorText: {
    fontSize: 13,
    color: "#d32f2f",
    marginBottom: 2,
  },
  required: {
    color: "#d32f2f",
    fontSize: 14,
    fontWeight: "700",
  },
  inputError: {
    borderColor: "#f44336",
    borderWidth: 2,
  },

  // 数量選択のスタイル
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    backgroundColor: "#fff",
    overflow: "hidden",
  },
  quantityButton: {
    backgroundColor: "#f8f9fa",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
    minWidth: 44,
  },
  quantityButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#74b9ff",
  },
  quantityInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#fff",
    borderWidth: 0,
    textAlign: "center",
    fontWeight: "600",
  },
  quantityButtonDisabled: {
    backgroundColor: "#f0f0f0",
    opacity: 0.5,
  },
  quantityButtonTextDisabled: {
    color: "#ccc",
  },
});
