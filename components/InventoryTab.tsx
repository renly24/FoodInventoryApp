import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { saveInventory } from "../services/storage";
import { theme } from "../styles/theme";
import { InventoryItem } from "../types";
import { isValidYmd, jpy, unitOptions } from "../utils";
import { CustomPicker } from "./CustomPicker";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";
import { Chip } from "./ui/Chip";

interface InventoryTabProps {
  inventory: InventoryItem[];
  setInventory: (inventory: InventoryItem[]) => void;
}

export const InventoryTab: React.FC<InventoryTabProps> = ({
  inventory,
  setInventory,
}) => {
  const [foodName, setFoodName] = useState("");
  const [foodQuantity, setFoodQuantity] = useState("");
  const [foodUnit, setFoodUnit] = useState("個");
  const [foodPrice, setFoodPrice] = useState("");
  const [foodExpiry, setFoodExpiry] = useState("");
  const [isFormExpanded, setIsFormExpanded] = useState(false);

  const addFood = async () => {
    if (!foodName.trim() || !foodQuantity || parseFloat(foodQuantity) < 0) {
      Alert.alert("エラー", "正しい食品名と数量を入力してください");
      return;
    }
    if (foodExpiry && !isValidYmd(foodExpiry)) {
      Alert.alert("エラー", "消費期限は YYYY-MM-DD 形式で入力してください");
      return;
    }

    const quantity = parseFloat(foodQuantity);
    const price = foodPrice ? Number(foodPrice) : undefined;

    const existingFood = inventory.find(
      (item) =>
        item.name === foodName &&
        item.unit === foodUnit &&
        item.price === price &&
        item.expiryDate === foodExpiry
    );

    let updatedInventory: InventoryItem[];
    if (existingFood) {
      updatedInventory = inventory.map((item) =>
        item.id === existingFood.id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      const newFood: InventoryItem = {
        id: Date.now(),
        name: foodName,
        quantity,
        unit: foodUnit,
        price,
        expiryDate: foodExpiry || undefined,
      };
      updatedInventory = [...inventory, newFood];
    }

    setInventory(updatedInventory);
    try {
      await saveInventory(updatedInventory);
    } catch (e) {
      Alert.alert("エラー", "保存に失敗しました");
    }

    setFoodName("");
    setFoodQuantity("");
    setFoodPrice("");
    setFoodExpiry("");
  };

  const removeFood = (id: number) => {
    Alert.alert("確認", "本当に削除しますか？", [
      { text: "キャンセル", style: "cancel" },
      {
        text: "削除",
        onPress: async () => {
          const updated = inventory.filter((i) => i.id !== id);
          setInventory(updated);
          try {
            await saveInventory(updated);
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
        <Text style={styles.sectionTitle}>在庫管理</Text>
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
          <Text style={styles.inputLabel}>食材名</Text>
          <TextInput
            style={styles.input}
            value={foodName}
            onChangeText={setFoodName}
            placeholder="例: 玉ねぎ"
            placeholderTextColor={theme.colors.onSurfaceVariant}
          />

          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.inputLabel}>数量</Text>
            <TextInput
              style={styles.input}
              value={foodQuantity}
              onChangeText={setFoodQuantity}
              placeholder="3"
              keyboardType="numeric"
              placeholderTextColor={theme.colors.onSurfaceVariant}
            />
          </View>

          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.inputLabel}>単位</Text>
            <CustomPicker
              selectedValue={foodUnit}
              onValueChange={setFoodUnit}
              items={unitOptions}
              placeholder="単位を選択"
            />
          </View>

          <Text style={styles.inputLabel}>単価 (¥) - 任意</Text>
          <TextInput
            style={styles.input}
            value={foodPrice}
            onChangeText={(t) => setFoodPrice(t.replace(/[^0-9.]/g, ""))}
            placeholder="128"
            keyboardType="decimal-pad"
            placeholderTextColor={theme.colors.onSurfaceVariant}
          />

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>消費期限 (YYYY-MM-DD) - 任意</Text>
            <TextInput
              style={styles.input}
              value={foodExpiry}
              onChangeText={setFoodExpiry}
              placeholder="2025-12-31"
              placeholderTextColor={theme.colors.onSurfaceVariant}
            />
          </View>
          <TouchableOpacity style={styles.button} onPress={addFood}>
            <Text style={styles.buttonText}>在庫を追加</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 在庫リスト */}
      <View style={styles.inventorySection}>
        <View style={styles.resultHeader}>
          <Text style={styles.inventoryListTitle}>
            在庫一覧 ({inventory.length}件)
          </Text>
        </View>

        {inventory.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyText}>まだ在庫がありません</Text>
            <Text style={styles.emptySubtext}>
              上のフォームから追加してみましょう！
            </Text>
          </Card>
        ) : (
          inventory.map((item) => (
            <Card key={item.id} style={styles.inventoryCard}>
              <View style={styles.itemHeader}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <View style={styles.itemDetails}>
                    <Chip
                      label={`${item.quantity} ${item.unit}`}
                      variant={item.quantity <= 1 ? "category" : "default"}
                      selected={item.quantity <= 1}
                    />
                    {item.price != null && (
                      <Text style={styles.itemPrice}>
                        {jpy(item.price)} / {item.unit}
                      </Text>
                    )}
                  </View>
                  {item.expiryDate && (
                    <Text style={styles.itemExpiry}>
                      期限: {item.expiryDate}
                    </Text>
                  )}
                </View>

                <View style={styles.itemActions}>
                  {item.quantity <= 1 && (
                    <Chip
                      label="⚠️ 少ない"
                      variant="category"
                      selected={true}
                      style={styles.warningChip}
                    />
                  )}
                  <Button
                    title="削除"
                    onPress={() => removeFood(item.id)}
                    variant="error"
                    size="sm"
                  />
                </View>
              </View>
            </Card>
          ))
        )}
      </View>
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
  itemActions: {
    alignItems: "flex-end",
    gap: theme.spacing.sm,
  },
  warningChip: {
    marginBottom: theme.spacing.sm,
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
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingHorizontal: 4,
  },
});
