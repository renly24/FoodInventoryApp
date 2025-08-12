// styles/theme.ts
import type { ViewStyle } from 'react-native';

export const theme = {
  colors: {
    // パステルカラーパレット
    primary: '#FFB6C1',        // ライトピンク
    primaryVariant: '#FFA0B4',  // 少し濃いピンク
    secondary: '#E6E6FA',       // ラベンダー
    secondaryVariant: '#DDA0DD', // プラム
    tertiary: '#F0F8FF',        // アリスブルー
    tertiaryVariant: '#E0F6FF', // 薄いスカイブルー
    
    // 背景色
    background: '#FFFAF0',      // フローラルホワイト
    surface: '#FFFFFF',         // 純白
    surfaceVariant: '#FFF5EE',  // シーシェル
    
    // テキスト色
    onPrimary: '#FFFFFF',       // プライマリ上のテキスト
    onSecondary: '#4A4A4A',     // セカンダリ上のテキスト
    onTertiary: '#4A4A4A',      // ターシャリ上のテキスト
    onBackground: '#2D2D2D',    // 背景上のテキスト
    onSurface: '#2D2D2D',       // サーフェス上のテキスト
    onSurfaceVariant: '#6B6B6B', // サーフェスバリアント上のテキスト
    
    // アクセント色
    accent: '#FFE4E1',          // ミスティローズ
    error: '#FFB4AB',           // パステルレッド
    warning: '#FFCC80',         // パステルオレンジ
    success: '#C8E6C9',         // パステルグリーン
    info: '#BBDEFB',            // パステルブルー
    
    // ボーダー色
    border: '#F0F0F0',          // 薄いグレー
    divider: '#E8E8E8',         // ディバイダー
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 28,
  },
  
  fontWeight: {
    light: '300' as const,
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  
  shadow: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    } as ViewStyle,
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    } as ViewStyle,
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 8,
    } as ViewStyle,
  },
} as const;
