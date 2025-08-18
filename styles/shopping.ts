import { StyleSheet } from "react-native";
import { theme } from "./theme";

export const shoppingStyles = StyleSheet.create({
  // 買い物リスト固有のスタイル
  summaryRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: theme.spacing.sm,
  },
  summaryText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.onSurfaceVariant,
  },

  // 買い物アイテムのスタイル
  shoppingItem: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    ...theme.shadow.md,
    borderLeftWidth: 5,
    borderLeftColor: theme.colors.primary,
  },
  shoppingText: {
    fontSize: theme.fontSize.sm,
    flex: 1,
    marginRight: theme.spacing.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.onSurface,
  },
  itemDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  quantityText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.primary,
    marginBottom: 2,
  },
  priceText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.error,
    marginBottom: 2,
  },
  totalPriceText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.success,
  },
  metaText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.onSurfaceVariant,
    marginTop: theme.spacing.xs,
  },

  // アイテムラベルのスタイル
  itemLabels: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  itemTypeLabel: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.primary,
    backgroundColor: theme.colors.primaryContainer,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
    marginTop: theme.spacing.xs,
    alignSelf: "flex-start",
  },
  priorityLabel: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.onSurface,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
    alignSelf: "flex-start",
  },

  // 購入ボタンのスタイル
  purchaseButton: {
    backgroundColor: theme.colors.success,
  },
  repurchaseButton: {
    backgroundColor: theme.colors.primary,
  },
  deleteButton: {
    backgroundColor: theme.colors.error,
  },

  // 購入モーダルのスタイル
  purchaseModalContent: {
    padding: theme.spacing.lg,
  },
  purchaseModalTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.onSurface,
    textAlign: "center",
    marginBottom: theme.spacing.lg,
  },
  purchaseItemInfo: {
    backgroundColor: theme.colors.surfaceVariant,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.lg,
  },
  purchaseItemName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.xs,
  },
  purchaseItemUnit: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.onSurfaceVariant,
  },
  quantityInputContainer: {
    marginBottom: theme.spacing.lg,
  },
  quantityLabel: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.onSurface,
    marginBottom: theme.spacing.md,
    textAlign: "center",
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: "hidden",
  },
  purchaseModalActions: {
    flexDirection: "row",
    gap: theme.spacing.md,
  },

  // アイテム追加モーダルのスタイル
  addItemModalContent: {
    padding: theme.spacing.lg,
    maxHeight: "90%",
  },
  addItemModalTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.onSurface,
    textAlign: "center",
    marginBottom: theme.spacing.lg,
  },
  addItemModalActions: {
    flexDirection: "row",
    gap: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },

  // 単位選択のスタイル
  unitSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  unitChip: {
    backgroundColor: theme.colors.surfaceVariant,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  activeUnitChip: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  unitChipText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.onSurfaceVariant,
  },
  activeUnitChipText: {
    color: theme.colors.onPrimary,
  },

  // カテゴリ選択のスタイル
  categorySelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  categoryChip: {
    backgroundColor: theme.colors.surfaceVariant,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    flex: 1,
    alignItems: "center",
  },
  activeCategoryChip: {
    backgroundColor: theme.colors.secondary,
    borderColor: theme.colors.secondary,
  },
  categoryChipText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.onSurfaceVariant,
  },
  activeCategoryChipText: {
    color: theme.colors.onSecondary,
  },

  // 優先度選択のスタイル
  prioritySelector: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  priorityChip: {
    backgroundColor: theme.colors.surfaceVariant,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    flex: 1,
    alignItems: "center",
  },
  activePriorityChip: {
    backgroundColor: theme.colors.tertiary,
    borderColor: theme.colors.tertiary,
  },
  priorityChipText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.onSurfaceVariant,
  },
  activePriorityChipText: {
    color: theme.colors.onTertiary,
  },

  // ステータス選択のスタイル
  statusContainer: {
    marginTop: theme.spacing.sm,
  },
  statusToggle: {
    backgroundColor: theme.colors.surfaceVariant,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    alignItems: "center",
    marginTop: theme.spacing.xs,
  },
  activeStatusToggle: {
    backgroundColor: theme.colors.success,
    borderColor: theme.colors.success,
  },
  statusToggleText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.onSurfaceVariant,
  },
  activeStatusToggleText: {
    color: theme.colors.onSuccess,
  },

  // エラー表示のスタイル
  errorContainer: {
    backgroundColor: theme.colors.errorContainer,
    borderWidth: 1,
    borderColor: theme.colors.error,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  errorTitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.error,
    marginBottom: theme.spacing.xs,
  },
  errorText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.error,
    marginBottom: 2,
  },
  required: {
    color: theme.colors.error,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
  },
  inputError: {
    borderColor: theme.colors.error,
    borderWidth: 2,
  },

  // 数量ボタンの無効状態
  quantityButtonDisabled: {
    backgroundColor: theme.colors.surfaceVariant,
    opacity: 0.5,
  },
  quantityButtonTextDisabled: {
    color: theme.colors.onSurfaceVariant,
  },

  // トグルボタンのスタイル
  toggleButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    minWidth: 80,
    ...theme.shadow.sm,
  },
  toggleButtonText: {
    color: theme.colors.onPrimary,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    textAlign: "center",
  },
}); 