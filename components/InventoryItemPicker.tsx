import React, { useState } from "react";
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { theme } from "../styles/theme";
import { InventoryItem } from "../types";

interface InventoryItemPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelectItem: (item: InventoryItem | null) => void;
  inventory: InventoryItem[];
  placeholder?: string;
}

export const InventoryItemPicker: React.FC<InventoryItemPickerProps> = ({
  visible,
  onClose,
  onSelectItem,
  inventory,
  placeholder = "アイテムを選択",
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // 検索とフィルタリング
  const filteredItems = inventory.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // カテゴリ別にグループ化
  const groupedItems = filteredItems.reduce((groups, item) => {
    const category = item.category || "その他";
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(item);
    return groups;
  }, {} as Record<string, InventoryItem[]>);

  const handleSelectItem = (item: InventoryItem) => {
    onSelectItem(item);
    onClose();
    setSearchQuery("");
  };

  const handleNewItem = () => {
    onSelectItem(null); // null は新規アイテムを意味する
    onClose();
    setSearchQuery("");
  };

  const categories = ["all", "食品", "日用品", "その他"];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>アイテムを選択</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* 検索バー */}
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="🔍 アイテム名で検索..."
              placeholderTextColor="#999"
            />
          </View>

          {/* カテゴリフィルター */}
          <View style={styles.categoryFilter}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryChip,
                    selectedCategory === category && styles.activeCategoryChip,
                  ]}
                  onPress={() => setSelectedCategory(category)}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      selectedCategory === category && styles.activeCategoryChipText,
                    ]}
                  >
                    {category === "all" ? "全カテゴリ" : category}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* 新規アイテム追加オプション */}
          <TouchableOpacity style={styles.newItemButton} onPress={handleNewItem}>
            <Text style={styles.newItemButtonText}>➕ 新規アイテムを追加</Text>
          </TouchableOpacity>

          {/* アイテムリスト */}
          <ScrollView style={styles.itemList}>
            {Object.entries(groupedItems).map(([category, items]) => (
              <View key={category} style={styles.categoryGroup}>
                <Text style={styles.categoryTitle}>{category}</Text>
                {items.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.itemRow}
                    onPress={() => handleSelectItem(item)}
                  >
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={styles.itemDetails}>
                        {item.quantity} {item.unit}
                        {item.price && ` • ${item.price}円`}
                      </Text>
                    </View>
                    <Text style={styles.selectText}>選択</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
            
            {filteredItems.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>
                  {searchQuery.trim()
                    ? "検索条件に一致するアイテムがありません"
                    : "在庫アイテムがありません"}
                </Text>
                <Text style={styles.emptySubtext}>
                  {searchQuery.trim()
                    ? "検索条件を変更してみてください"
                    : "在庫管理でアイテムを追加してください"}
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "80%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  title: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.onSurface,
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 20,
    color: theme.colors.onSurfaceVariant,
  },
  searchContainer: {
    padding: 20,
    paddingTop: 0,
  },
  searchInput: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  categoryFilter: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  categoryChip: {
    backgroundColor: theme.colors.surfaceVariant,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
  },
  activeCategoryChip: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.onSurfaceVariant,
  },
  activeCategoryChipText: {
    color: theme.colors.onPrimary,
  },
  newItemButton: {
    backgroundColor: theme.colors.secondary,
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  newItemButtonText: {
    color: theme.colors.onSecondary,
    fontSize: 16,
    fontWeight: "600",
  },
  itemList: {
    paddingHorizontal: 20,
  },
  categoryGroup: {
    marginBottom: 20,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.onSurfaceVariant,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.onSurface,
    marginBottom: 4,
  },
  itemDetails: {
    fontSize: 14,
    color: theme.colors.onSurfaceVariant,
  },
  selectText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.primary,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.onSurfaceVariant,
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: 14,
    color: theme.colors.onSurfaceVariant,
    textAlign: "center",
  },
}); 