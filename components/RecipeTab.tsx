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
import { saveRecipes } from "../services/storage";
import { Ingredient, InventoryItem, Recipe } from "../types";
import { CustomPicker } from "./CustomPicker";

interface RecipeTabProps {
  inventory: InventoryItem[];
  recipes: Recipe[];
  setRecipes: (recipes: Recipe[]) => void;
}

export const RecipeTab: React.FC<RecipeTabProps> = ({
  inventory,
  recipes,
  setRecipes,
}) => {
  const [recipeName, setRecipeName] = useState("");
  const [selectedIngredient, setSelectedIngredient] = useState("");
  const [ingredientAmount, setIngredientAmount] = useState("");
  const [currentIngredients, setCurrentIngredients] = useState<Ingredient[]>(
    []
  );
  const [isFormExpanded, setIsFormExpanded] = useState(false);

  const ingredientOptions = useMemo(
    () => [
      { label: "材料を選択してください", value: "" },
      ...inventory.map((i) => ({
        label: `${i.name} (${i.quantity} ${i.unit})`,
        value: i.name,
      })),
    ],
    [inventory]
  );

  const addIngredient = () => {
    if (
      !selectedIngredient ||
      !ingredientAmount ||
      parseFloat(ingredientAmount) <= 0
    ) {
      Alert.alert("エラー", "材料と使用量を正しく入力してください");
      return;
    }
    const amount = parseFloat(ingredientAmount);
    const inventoryItem = inventory.find(
      (item) => item.name === selectedIngredient
    );
    if (!inventoryItem) {
      Alert.alert("エラー", "選択した材料が在庫にありません");
      return;
    }
    const exists = currentIngredients.find(
      (ing) => ing.name === selectedIngredient
    );
    if (exists) {
      setCurrentIngredients(
        currentIngredients.map((ing) =>
          ing.name === selectedIngredient
            ? { ...ing, amount: ing.amount + amount }
            : ing
        )
      );
    } else {
      setCurrentIngredients([
        ...currentIngredients,
        { name: selectedIngredient, amount, unit: inventoryItem.unit },
      ]);
    }
    setIngredientAmount("");
    setSelectedIngredient("");
  };

  const removeIngredient = (index: number) =>
    setCurrentIngredients(currentIngredients.filter((_, i) => i !== index));

  const saveRecipe = async () => {
    if (!recipeName.trim())
      return Alert.alert("エラー", "料理名を入力してください");
    if (currentIngredients.length === 0)
      return Alert.alert("エラー", "材料を追加してください");
    if (recipes.some((r) => r.name === recipeName))
      return Alert.alert("エラー", "同じ名前のレシピが既に存在します");

    const newRecipe: Recipe = {
      id: Date.now(),
      name: recipeName,
      ingredients: [...currentIngredients],
    };
    const updatedRecipes = [...recipes, newRecipe];
    setRecipes(updatedRecipes);
    try {
      await saveRecipes(updatedRecipes);
    } catch (e) {
      Alert.alert("エラー", "保存に失敗しました");
    }
    setRecipeName("");
    setCurrentIngredients([]);
    Alert.alert("成功", `レシピ「${recipeName}」を保存しました！`);
  };

  const removeRecipe = (id: number) =>
    Alert.alert("確認", "本当に削除しますか？", [
      { text: "キャンセル", style: "cancel" },
      {
        text: "削除",
        onPress: async () => {
          const updated = recipes.filter((r) => r.id !== id);
          setRecipes(updated);
          try {
            await saveRecipes(updated);
          } catch (e) {
            Alert.alert("エラー", "削除の保存に失敗しました");
          }
        },
      },
    ]);

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>レシピ管理</Text>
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
          <Text style={styles.label}>料理名</Text>
          <TextInput
            style={styles.input}
            value={recipeName}
            onChangeText={setRecipeName}
            placeholder="例: カレーライス"
          />

          <Text style={styles.label}>材料を選択</Text>
          <CustomPicker
            selectedValue={selectedIngredient}
            onValueChange={setSelectedIngredient}
            items={ingredientOptions}
            placeholder="材料を選択してください"
          />

          <Text style={styles.label}>使用量</Text>
          <TextInput
            style={styles.input}
            value={ingredientAmount}
            onChangeText={setIngredientAmount}
            placeholder="例: 2"
            keyboardType="numeric"
          />

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.button} onPress={addIngredient}>
              <Text style={styles.buttonText}>材料追加</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={saveRecipe}
            >
              <Text style={styles.buttonText}>レシピ保存</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      <View style={styles.resultHeader}>
        <Text style={styles.resultCount}>
          レシピ一覧 ({currentIngredients.length}品)
        </Text>
      </View>

      {currentIngredients.length > 0 && (
        <View style={styles.currentIngredients}>
          <Text style={styles.subTitle}>現在の材料</Text>
          {currentIngredients.map((g, idx) => (
            <View key={idx} style={styles.ingredientItem}>
              <Text>
                {g.name}: {g.amount} {g.unit}
              </Text>
              <TouchableOpacity
                style={[styles.button, styles.dangerButton, styles.smallButton]}
                onPress={() => removeIngredient(idx)}
              >
                <Text style={styles.buttonText}>削除</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <ScrollView style={styles.itemList}>
        {recipes.length === 0 ? (
          <Text style={styles.emptyState}>レシピがありません</Text>
        ) : (
          recipes.map((r) => (
            <View key={r.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemName}>🍳 {r.name}</Text>
                <TouchableOpacity
                  style={[styles.button, styles.dangerButton]}
                  onPress={() => removeRecipe(r.id)}
                >
                  <Text style={styles.buttonText}>削除</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.recipeIngredients}>
                {r.ingredients.map((ing, idx) => (
                  <Text key={idx} style={styles.ingredientText}>
                    • {ing.name}: {ing.amount} {ing.unit}
                  </Text>
                ))}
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
  primaryButton: { backgroundColor: "#74b9ff" },
  dangerButton: { backgroundColor: "#fd79a8" },
  smallButton: { paddingVertical: 8, paddingHorizontal: 14 },
  buttonText: { color: "white", fontSize: 14, fontWeight: "700" },
  buttonRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  currentIngredients: {
    backgroundColor: "#e8f4fd",
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#d1ecf1",
  },
  subTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 10,
    color: "#555",
  },
  ingredientItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "white",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: "#74b9ff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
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
    marginBottom: 12,
  },
  itemName: { fontSize: 16, fontWeight: "700", color: "#444", flex: 1 },
  recipeIngredients: {
    backgroundColor: "#f8f9fa",
    padding: 15,
    borderRadius: 15,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  ingredientText: {
    fontSize: 13,
    color: "#666",
    marginBottom: 4,
    fontWeight: "500",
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
