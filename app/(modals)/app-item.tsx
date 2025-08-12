import React, { useRef } from "react";
import { Modal, Pressable, Text, View } from "react-native";

export function AddItemScreen() {
  const [isOpen, setIsOpen] = React.useState(false);
  const closeRef = useRef(null);

  return (
    <View
      // 背景をスクリーンリーダーから隠す
      accessibilityElementsHidden={isOpen} // iOS
      importantForAccessibility={isOpen ? "no-hide-descendants" : "auto"} // Android
    >
      {/* 画面の中身… */}

      <Pressable onPress={() => setIsOpen(true)}>
        <Text>＋ 追加</Text>
      </Pressable>

      <Modal
        visible={isOpen}
        transparent
        animationType="slide"
        presentationStyle="overFullScreen"
        statusBarTranslucent
        accessibilityViewIsModal // iOS: モーダルだよ、と宣言
        onRequestClose={() => setIsOpen(false)} // Android戻るボタン
        onShow={() => {
          // 初期フォーカスをモーダル内に（任意）
          // (closeRef.current as any)?.focus?.();
        }}
      >
        {/* 背景タップで閉じる */}
        <Pressable
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.25)" }}
          onPress={() => setIsOpen(false)}
        />
        {/* 下から出るカード */}
        <View
          style={{
            position: "absolute",
            left: 12,
            right: 12,
            bottom: 12,
            borderRadius: 24,
            padding: 16,
            backgroundColor: "#fff",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "700" }}>
              アイテムを追加
            </Text>
            <Pressable
              ref={closeRef}
              onPress={() => setIsOpen(false)}
              accessibilityLabel="閉じる"
            >
              <Text>✕</Text>
            </Pressable>
          </View>
          {/* フォーム… */}
        </View>
      </Modal>
    </View>
  );
}
