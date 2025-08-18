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
import { saveRecipes } from "../services/storage";
import { Ingredient, InventoryItem, Recipe } from "../types";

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
  const [ingredientUnit, setIngredientUnit] = useState("");
  const [currentIngredients, setCurrentIngredients] = useState<Ingredient[]>(
    []
  );
  const [isFormExpanded, setIsFormExpanded] = useState(false);

  // 検索・フィルター状態
  const [searchQuery, setSearchQuery] = useState("");

  const ReceipeData = useMemo(
    () => [
      { label: "材料を選択してください", value: "" },
      ...inventory.map((i) => ({
        label: `${i.name} (${i.quantity} ${i.unit})`,
        value: i.name,
      })),
    ],
    [inventory]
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
    
    // フィルタリングされたアイテムリスト
    const filteredItems = useMemo(() => {
      let items = [...recipes];
  
      // 検索フィルター
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        items = items.filter((item) => item.name.toLowerCase().includes(query));
      }
  
      return items;
    }, [searchQuery]);

  const addIngredient = () => {
    if (
    !selectedIngredient ||
    !ingredientAmount ||
    !ingredientUnit || // 単位も必須に
    parseFloat(ingredientAmount) <= 0
  ) {
    Alert.alert("エラー", "材料名・数量・単位を正しく入力してください");
    return;
  }
  const amount = parseFloat(ingredientAmount);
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
      { name: selectedIngredient, amount, unit: ingredientUnit },
    ]);
  }
  setIngredientAmount("");
  setSelectedIngredient("");
  setIngredientUnit("");
};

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

  const removeRecipe = (id: number) => {
    console.log("removeRecipe called, id:", id);
    showConfirm("確認", "本当に削除しますか？", async () => {
       try {
        // 在庫リストから削除
            const updated = recipes.filter((r) => r.id !== id);
            setRecipes(updated);
            await saveRecipes(updated);
            showAlert("成功", "アイテムを削除しました");
          } catch (e) {
            console.error("削除エラー:", e);
            showAlert("エラー", "削除の保存に失敗しました");
          }
        });
      };  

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
                  <View style={styles.searchContainer}>
                    <TextInput
                      style={styles.searchInput}
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      placeholder="🔍 商品名で検索..."
                      placeholderTextColor="#999"
                    />
                  </View>
                </View>
      )}
      <View style={styles.resultHeader}>
        <Text style={styles.resultCount}>
          レシピ一覧 ({filteredItems.length}品)
        </Text>
      </View>
      <ScrollView style={styles.itemList}>
        {filteredItems.length === 0 ? (
          <Text style={styles.emptyState}>レシピがありません</Text>
        ) : (
          filteredItems.map((r) => (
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
