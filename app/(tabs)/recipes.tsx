import { modalStyles } from "@/styles/common";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { RecipeTab } from "../../components/RecipeTab";
import { CustomModal } from "../../components/ui/CustomModal";
import { PositionedFAB } from "../../components/ui/FAB";
import { loadInventory, loadRecipes, saveRecipes } from "../../services/storage";
import { theme } from "../../styles/theme";
import { Ingredient, InventoryItem, Recipe } from "../../types";

export default function RecipesScreen() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const [recipeName,setRecipeName] = useState("");
  const [ingredients,setIngredients] = useState("");
  const [ingredientName, setIngredientName] = useState("");
  const [ingredientAmount,setIngredientAmount] = useState("");
  const [ingredientUnit, setIngredientUnit] = useState("個");
  const [currentIngredients, setCurrentIngredients] = useState<Ingredient[]>(
    []
  );


  useEffect(() => {
    const initializeData = async () => {
      const ReceipeData = await loadRecipes();
      const inventoryData = await loadInventory();
      setInventory(inventoryData);
      setRecipes(ReceipeData);    
    };
    initializeData();
  }, []);

  const openAddModal = () => {
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setIsModalVisible(false);
    // フォームをリセット
    setRecipeName("");
    setCurrentIngredients([]);
  };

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
      !ingredientName ||
      !ingredientAmount ||
      Number(ingredientAmount) <= 0
    ) {
      Alert.alert("エラー", "材料と使用量を正しく入力してください");
      return;
    }
    const amount = parseFloat(ingredientAmount);
    const exists = currentIngredients.find(
      (ing) => ing.name === ingredientName
    );
    if (exists) {
      setCurrentIngredients(
        currentIngredients.map((ing) =>
          ing.name === ingredientName
            ? { ...ing, amount: ing.amount + amount }
            : ing
        )
      );
    } else {
      setCurrentIngredients([
        ...currentIngredients,
        { name: ingredientName, amount, unit: ingredientUnit },
      ]);
    }
    setIngredientName("");
    setIngredientAmount("");
    setIngredientUnit("個");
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

  const handleUpdateRecipes = async (updatedRecipes: Recipe[]) => {
    setRecipes(updatedRecipes);
    try {
      await saveRecipes(updatedRecipes);
    } catch (e) {
      Alert.alert("エラー", "保存に失敗しました");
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
        <Text style={styles.title}>📝 レシピ管理</Text>
        <Text style={styles.subtitle}>お気に入りレシピを保存♪</Text>
      </View>

      <View style={styles.content}>
      {isModalVisible && (
        <View style={styles.form}>
          <Text style={styles.label}>料理名</Text>
          <TextInput
            style={styles.input}
            value={recipeName}
            onChangeText={setRecipeName}
            placeholder="例: カレーライス"
          />

          <Text style={styles.label}>材料を選択</Text>
          <TextInput
            style={styles.input}
            value={ingredientName}
            onChangeText={setIngredientName}
            placeholder="例: カレーライス"
          />

          <Text style={styles.label}>使用量</Text>
          <TextInput
            style={styles.input}
            value={ingredientAmount}
            onChangeText={setIngredientAmount}
            placeholder="例: 2"
            keyboardType="numeric"
          />

          <View style={modalStyles.halfWidth}>
                        <Text style={modalStyles.label}>単位</Text>
                        <View style={modalStyles.unitSelector}>
                          {["個", "本", "袋", "パック", "kg", "g", "L", "ml"].map(
                            (unit) => (
                              <TouchableOpacity
                                key={unit}
                                style={[
                                  modalStyles.unitChip,
                                  ingredientUnit === unit && modalStyles.activeUnitChip,
                                ]}
                                onPress={() => setIngredientUnit(unit)}
                              >
                                <Text
                                  style={[
                                    modalStyles.unitChipText,
                                    ingredientUnit === unit &&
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
        <RecipeTab
          inventory={inventory}
          recipes={recipes}
          setRecipes={handleUpdateRecipes}
        />
      </View>
      <PositionedFAB
        onPress={openAddModal}
        icon="pencil-plus"
        accessibilityLabel="在庫を追加"
      />
      <CustomModal visible={isModalVisible} onClose={closeModal}>
      <View style={styles.form}>
          <Text style={styles.label}>料理名</Text>
          <TextInput
            style={styles.input}
            value={recipeName}
            onChangeText={setRecipeName}
            placeholder="例: カレーライス"
          />

          <Text style={styles.label}>材料を選択</Text>
          <TextInput
            style={styles.input}
            value={ingredientName}
            onChangeText={setIngredientName}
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
    backgroundColor: theme.colors.secondaryVariant,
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
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    fontSize: theme.fontSize.md,
    backgroundColor: theme.colors.surface,
    color: theme.colors.onSurface,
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
  buttonRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  buttonText: { color: "white", fontSize: 14, fontWeight: "700" },
});
