import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  onPress: () => void;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  size?: number; // 直径
  style?: ViewStyle; // 位置の上書き用
  backgroundColor?: string;
  iconColor?: string;
  accessibilityLabel?: string;
    bottom?: number;                       
  right?: number;                      
  respectSafeArea?: boolean;      
};

export function PositionedFAB({
  onPress,
  icon = "pencil-plus",
  size = 56,
  style,
  backgroundColor = "#2ecc71", // 好みで theme.colors.quinary に合わせてもOK
  iconColor = "#fff",
  accessibilityLabel = "追加",
}: Props) {
  const insets = useSafeAreaInsets();
  const radius = size / 2;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[
        styles.fab,
        {
          width: size,
          height: size,
          borderRadius: radius,
          right: 16,
          bottom: 26 + Math.max(insets.bottom - 8, 0), // iPhoneのホームインジケータ回避
          backgroundColor,
        },
        style,
      ]}
    >
      <MaterialCommunityIcons name={icon} size={24} color={iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    // ふわっと影
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
