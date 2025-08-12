import React from "react";
import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from "react-native";
import { theme } from "../../styles/theme";

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  variant?: "default" | "filter" | "category";
  style?: StyleProp<ViewStyle>;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  selected = false,
  onPress,
  variant = "default",
  style,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.chip,
        selected && styles.selected,
        styles[variant],
        selected && styles[`${variant}Selected`],
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text
        style={[
          styles.text,
          selected && styles.selectedText,
          styles[`${variant}Text`],
          selected && styles[`${variant}SelectedText`],
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surfaceVariant,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow.sm,
  },

  selected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },

  // Variants
  default: {},
  filter: {
    backgroundColor: theme.colors.surface,
  },
  category: {
    backgroundColor: theme.colors.tertiary,
  },

  // Selected variants
  defaultSelected: {
    backgroundColor: theme.colors.primary,
  },
  filterSelected: {
    backgroundColor: theme.colors.secondary,
  },
  categorySelected: {
    backgroundColor: theme.colors.primary,
  },

  // Text styles
  text: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: theme.colors.onSurfaceVariant,
  },

  selectedText: {
    color: theme.colors.onPrimary,
  },

  // Variant text styles
  defaultText: {},
  filterText: {},
  categoryText: {},

  // Selected variant text styles
  defaultSelectedText: {
    color: theme.colors.onPrimary,
  },
  filterSelectedText: {
    color: theme.colors.onPrimary,
  },
  categorySelectedText: {
    color: theme.colors.onPrimary,
  },
});
