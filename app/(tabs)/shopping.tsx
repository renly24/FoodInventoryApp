import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ShoppingTab } from "../../components/ShoppingTab";
import { PositionedFAB } from "../../components/ui/FAB";
import { loadData, saveShoppingList } from "../../services/storage";
import { theme } from "../../styles/theme";
import { InventoryItem, ManualShoppingItem } from "../../types";

export default function ShoppingScreen() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [manualShoppingList, setManualShoppingList] = useState<
    ManualShoppingItem[]
  >([]);

  useEffect(() => {
    const initializeData = async () => {
      const data = await loadData();
      setInventory(data.inventory);
      setManualShoppingList(data.manualShoppingList);
    };
    initializeData();
  }, []);

  const handleUpdateShoppingList = async (
    updatedList: ManualShoppingItem[]
  ) => {
    setManualShoppingList(updatedList);
    try {
      await saveShoppingList(updatedList);
    } catch (e) {
      Alert.alert("エラー", "買い物リストの保存に失敗しました");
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
        <Text style={styles.title}>🛒 買い物リスト</Text>
        <Text style={styles.subtitle}>お買い物を楽しく♪</Text>
      </View>

      <View style={styles.content}>
        <ShoppingTab
          inventory={inventory}
          manualShoppingList={manualShoppingList}
          setManualShoppingList={handleUpdateShoppingList}
        />
      </View>
      <PositionedFAB
        onPress={() => router.push("../(modals)/add-item")}
        icon="pencil-plus"
        backgroundColor="#2ecc71" // or theme.colors.quinary
        accessibilityLabel="買い物アイテムを追加"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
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
});
