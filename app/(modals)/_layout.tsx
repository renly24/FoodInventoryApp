// app/(modals)/_layout.tsx
import { Stack } from "expo-router";

export default function ModalLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: "modal", // ← これで前面に重なる
        contentStyle: { backgroundColor: "transparent" }, // 背景透過もOK
      }}
    />
  );
}
