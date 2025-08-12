import React, { useEffect, useState } from "react";
import {
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { InventoryTab } from "../../components/InventoryTab";
import { loadData, saveInventory } from "../../services/storage";
import { theme } from "../../styles/theme";
import { InventoryItem } from "../../types";

export default function InventoryScreen() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);

  useEffect(() => {
    const initializeData = async () => {
      const data = await loadData();
      setInventory(data.inventory);
    };
    initializeData();
  }, []);

  const handleUpdateInventory = async (updatedInventory: InventoryItem[]) => {
    setInventory(updatedInventory);
    try {
      await saveInventory(updatedInventory);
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
        <Text style={styles.title}>🧳 在庫管理</Text>
        <Text style={styles.subtitle}>在庫大丈夫？</Text>
      </View>

      <View style={styles.content}>
        <InventoryTab
          inventory={inventory}
          setInventory={handleUpdateInventory}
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
    color: theme.colors.onSecondary,
    textAlign: "center",
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.onSecondary,
    textAlign: "center",
    opacity: 0.9,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
  },
});
