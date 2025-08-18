import { StyleSheet } from "react-native";
import { theme } from "./theme";

export const inventoryStyles = StyleSheet.create({
  // 在庫管理固有のスタイル
  formCard: {
    marginBottom: theme.spacing.lg,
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
  pickerContainer: {
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
  },
  addButton: {
    marginTop: theme.spacing.md,
  },

  // 在庫セクションのスタイル
  inventorySection: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.xs,
  },
  inventoryListTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.md,
    textAlign: "center",
  },

  // 在庫アイテムのスタイル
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
  itemPrice: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.onSurfaceVariant,
  },
  itemExpiry: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.onSurfaceVariant,
  },
  itemNote: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.onSurfaceVariant,
    fontStyle: "italic",
  },
  itemCategory: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.onSurfaceVariant,
  },

  // 警告・買い物チップのスタイル
  warningChip: {
    marginBottom: theme.spacing.sm,
  },
  shoppingChip: {
    marginBottom: theme.spacing.sm,
  },

  // ボタングループのスタイル
  buttonGroup: {
    flexDirection: "column",
    gap: theme.spacing.xs,
  },
  updateButton: {
    backgroundColor: theme.colors.primary,
    marginRight: theme.spacing.sm,
  },

  // 空の状態のスタイル
  emptyState: {
    textAlign: "center",
    color: theme.colors.onSurfaceVariant,
    fontStyle: "italic",
    fontSize: theme.fontSize.md,
    paddingVertical: theme.spacing.xl,
    fontWeight: theme.fontWeight.medium,
  },
}); 