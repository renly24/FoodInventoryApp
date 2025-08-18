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
import { ShoppingTab } from "../../components/ShoppingTab";
import { CustomModal } from "../../components/ui/CustomModal";
import { PositionedFAB } from "../../components/ui/FAB";
import { loadShoppingList, saveShoppingList } from "../../services/storage";
import { theme } from "../../styles";
import { modalStyles } from "../../styles/common";
import { InventoryItem, ShoppingItem } from "../../types";

export default function ShoppingScreen() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);

  // モーダル用の状態
  const [shoppingItemName, setShoppingItemName] = useState("");
  const [shoppingItemNote, setShoppingItemNote] = useState("");
  const [shoppingItemPrice, setShoppingItemPrice] = useState("");
  const [shoppingItemCategory, setShoppingItemCategory] = useState<
    "食品" | "日用品" | "その他"
  >("食品");
  const [shoppingItemPriority, setShoppingItemPriority] = useState<
    "high" | "medium" | "low"
  >("medium");
  const [shoppingItemQuantity, setShoppingItemQuantity] = useState("");
  const [shoppingItemUnit, setShoppingItemUnit] = useState("個");
  const [shoppingItemPurchased, setShoppingItemPurchased] = useState(false);

  // バリデーションエラー状態
  const [validationErrors, setValidationErrors] = useState<{
    name?: string;
    quantity?: string;
    price?: string;
  }>({});

  useEffect(() => {
    const initializeData = async () => {
      const data = await loadShoppingList();
      setShoppingList(data);
    };
    initializeData();
  }, []);

  const openAddModal = () => {
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setIsModalVisible(false);
    // フォームをリセット
    setShoppingItemName("");
    setShoppingItemNote("");
    setShoppingItemPrice("");
    setShoppingItemCategory("食品");
    setShoppingItemPriority("medium");
    setShoppingItemQuantity("");
    setShoppingItemUnit("個");
    setShoppingItemPurchased(false);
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
    if (!shoppingItemName.trim()) {
      errors.name = "アイテム名は必須です";
    }

    // 数量の検証
    if (!shoppingItemQuantity.trim()) {
      errors.quantity = "数量を入力してください";
    } else {
      const quantity = parseInt(shoppingItemQuantity) || 0;
      if (quantity <= 0) {
        errors.quantity = "数量は1以上の値を入力してください";
      }
    }

    // 価格の検証（任意だが、入力されている場合は正の値である必要がある）
    const price = shoppingItemPrice ? Number(shoppingItemPrice) : undefined;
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
    const currentQuantity = parseInt(shoppingItemQuantity) || 0;
    const newQuantity = Math.min(currentQuantity + 1, 999); // 最大999個まで
    setShoppingItemQuantity(newQuantity.toString());
    clearFieldError("quantity");
  };

  const decrementQuantity = () => {
    const currentQuantity = parseInt(shoppingItemQuantity) || 0;
    if (currentQuantity <= 1) {
      setShoppingItemQuantity(""); // 1以下の場合は空白にする
    } else {
      const newQuantity = currentQuantity - 1;
      setShoppingItemQuantity(newQuantity.toString());
    }
    clearFieldError("quantity");
  };

  const closeAddItemModal = () => {
    setIsModalVisible(false);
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

  const addManualShoppingItem = async () => {
    console.log("addManualShoppingItem called, itemName:", shoppingItemName);

    // バリデーション実行
    if (!validateForm()) {
      console.log("バリデーションエラー:", validationErrors);
      return;
    }

    // 数値の変換（バリデーション済みなので安全）
    const price = shoppingItemPrice ? Number(shoppingItemPrice) : undefined;
    const quantity = parseInt(shoppingItemQuantity) || 1; // 空白の場合は1をデフォルト値として使用

    try {
      // 新しいアイテムを作成
      const newItem: ShoppingItem = {
        id: Date.now() + Math.random(), // より一意性を保つためにランダム値を追加
        name: shoppingItemName.trim(),
        quantity,
        unit: shoppingItemUnit,
        price,
        category: shoppingItemCategory,
        note: shoppingItemNote,
        priority: shoppingItemPriority,
        isPurchased: shoppingItemPurchased,
      };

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
      const updatedShoppingItem = [...shoppingList, newItem];
      await saveShoppingList(updatedShoppingItem);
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
        <Text style={styles.title}>🛒 買い物リスト</Text>
        <Text style={styles.subtitle}>お買い物を楽しく♪</Text>
      </View>

      <View style={styles.content}>
        <ShoppingTab
          inventory={inventory}
          setInventory={setInventory}
          shoppingList={shoppingList}
          setShoppingList={setShoppingList}
        />
      </View>

      <PositionedFAB
        onPress={openAddModal}
        icon="pencil-plus"
        accessibilityLabel="買い物アイテムを追加"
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
            value={shoppingItemName}
            onChangeText={(text) => {
              setShoppingItemName(text);
              clearFieldError("name");
            }}
            placeholder="例: ティッシュ、牛乳"
            autoFocus
          />

          <Text style={modalStyles.label}>メモ（任意）</Text>
          <TextInput
            style={modalStyles.input}
            value={shoppingItemNote}
            onChangeText={setShoppingItemNote}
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
                    (!shoppingItemQuantity ||
                      parseInt(shoppingItemQuantity) <= 0) &&
                      modalStyles.quantityButtonDisabled,
                  ]}
                  onPress={decrementQuantity}
                  disabled={
                    !shoppingItemQuantity || parseInt(shoppingItemQuantity) <= 0
                  }
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      modalStyles.quantityButtonText,
                      (!shoppingItemQuantity ||
                        parseInt(shoppingItemQuantity) <= 0) &&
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
                  value={shoppingItemQuantity}
                  onChangeText={(t) => {
                    const cleanValue = t.replace(/[^0-9]/g, "");
                    if (cleanValue === "") {
                      // 空白を許可
                      setShoppingItemQuantity("");
                      clearFieldError("quantity");
                    } else {
                      const numValue = parseInt(cleanValue);
                      if (numValue >= 1 && numValue <= 999) {
                        setShoppingItemQuantity(cleanValue);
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
                    parseInt(shoppingItemQuantity) >= 999 &&
                      modalStyles.quantityButtonDisabled,
                  ]}
                  onPress={incrementQuantity}
                  disabled={parseInt(shoppingItemQuantity) >= 999}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      modalStyles.quantityButtonText,
                      parseInt(shoppingItemQuantity) >= 999 &&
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
                        shoppingItemUnit === unit && modalStyles.activeUnitChip,
                      ]}
                      onPress={() => setShoppingItemUnit(unit)}
                    >
                      <Text
                        style={[
                          modalStyles.unitChipText,
                          shoppingItemUnit === unit &&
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
            value={shoppingItemPrice}
            onChangeText={(t) => {
              setShoppingItemPrice(t.replace(/[^0-9.]/g, ""));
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
                  shoppingItemCategory === category &&
                    modalStyles.activeCategoryChip,
                ]}
                onPress={() => setShoppingItemCategory(category)}
              >
                <Text
                  style={[
                    modalStyles.categoryChipText,
                    shoppingItemCategory === category &&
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
                  shoppingItemPriority === priority &&
                    modalStyles.activePriorityChip,
                ]}
                onPress={() => setShoppingItemPriority(priority)}
              >
                <Text
                  style={[
                    modalStyles.priorityChipText,
                    shoppingItemPriority === priority &&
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
                shoppingItemPurchased && modalStyles.activeStatusToggle,
              ]}
              onPress={() => setShoppingItemPurchased(!shoppingItemPurchased)}
            >
              <Text
                style={[
                  modalStyles.statusToggleText,
                  shoppingItemPurchased && modalStyles.activeStatusToggleText,
                ]}
              >
                {shoppingItemPurchased ? "✅ 購入済み" : "⭕ 未購入"}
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
              onPress={addManualShoppingItem}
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
    backgroundColor: theme.colors.primaryVariant,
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
