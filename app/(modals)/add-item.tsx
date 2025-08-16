import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { loadData } from "../../services/storage";

export default function AddItemScreen() {
  const router = useRouter();
  const inputRef = useRef<TextInput>(null);

  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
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

  // プラットフォーム対応のアラート関数
  const showAlert = (title: string, message?: string) => {
    if (Platform.OS === "web") {
      window.alert(message ? `${title}: ${message}` : title);
    } else {
      Alert.alert(title, message);
    }
  };

  const addManualShoppingItem = async () => {
    console.log("addManualShoppingItem called, itemName:", shoppingItemName);

    if (!shoppingItemName.trim()) {
      console.log("アイテム名が空のため処理を中断");
      return;
    }

    try {
      const price = shoppingItemPrice ? Number(shoppingItemPrice) : undefined;
      const quantity = parseInt(shoppingItemQuantity) || 1;

      console.log("新しいアイテムを作成中:", {
        name: shoppingItemName.trim(),
        quantity,
        unit: shoppingItemUnit,
        price,
        category: shoppingItemCategory,
        priority: shoppingItemPriority,
        isPurchased: shoppingItemPurchased,
      });

      const newItem: ShoppingItem = {
        id: Date.now(),
        name: shoppingItemName.trim(),
        quantity,
        unit: shoppingItemUnit,
        price,
        note: shoppingItemNote || undefined,
        category: shoppingItemCategory,
        priority: shoppingItemPriority,
        isPurchased: shoppingItemPurchased,
      };

      console.log("現在の買い物リスト数:", shoppingList.length);
      const updatedShoppingList = [...shoppingList, newItem];
      console.log("更新後の買い物リスト数:", updatedShoppingList.length);

      setShoppingList(updatedShoppingList);

      console.log("保存開始...");
      await saveShoppingList(updatedShoppingList);
      console.log("保存完了");

      showAlert("成功", "アイテムを追加しました");

      // フォームをリセット
      setShoppingItemName("");
      setShoppingItemNote("");
      setShoppingItemPrice("");
      setShoppingItemCategory("食品");
      setShoppingItemPriority("medium");
      setShoppingItemQuantity("1");
      setShoppingItemUnit("個");
      setShoppingItemPurchased(false);

      // モーダルを閉じる
      router.back();
    } catch (e) {
      console.error("アイテム追加エラー:", e);
      showAlert(
        "エラー",
        `保存に失敗しました: ${e instanceof Error ? e.message : String(e)}`
      );
    }
  };

  useEffect(() => {
    // 買い物リストデータを読み込み
    const loadShoppingData = async () => {
      try {
        const data = await loadData();
        setShoppingList(data.shoppingList);
      } catch (error) {
        console.error("買い物リストデータの読み込みに失敗:", error);
      }
    };
    loadShoppingData();

    // モーダル表示時に最初の入力へフォーカス（Web）
    if (Platform.OS === "web") {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, []);

  return (
    <View style={styles.backdrop}>
      <StatusBar style="light" backgroundColor="transparent" translucent />
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={() => router.back()}
      />
      <View style={styles.sheet}>
        <View style={styles.headerRow}>
          <Text style={styles.modalTitle}>アイテムを追加</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => router.back()}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>アイテム名</Text>
          <TextInput
            ref={inputRef}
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  buttonText: { color: "white", fontSize: 14, fontWeight: "700" },

  // レイアウト
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    marginHorizontal: 12,
    marginBottom: 12,
    borderRadius: 24,
    padding: 16,
    backgroundColor: "#fff",
    width: "100%",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "600",
  },

  // フォームUI
  form: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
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
});
