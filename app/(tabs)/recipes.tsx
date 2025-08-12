import React, { useEffect, useState } from "react";
import {
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { RecipeTab } from "../../components/RecipeTab";
import { loadData, saveRecipes } from "../../services/storage";
import { theme } from "../../styles/theme";
import { InventoryItem, Recipe } from "../../types";

export default function RecipesScreen() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);

  useEffect(() => {
    const initializeData = async () => {
      const data = await loadData();
      setInventory(data.inventory);
      setRecipes(data.recipes);
    };
    initializeData();
  }, []);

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
        <RecipeTab
          inventory={inventory}
          recipes={recipes}
          setRecipes={handleUpdateRecipes}
        />
      </View>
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
});
