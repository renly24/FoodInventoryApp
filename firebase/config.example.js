// Firebase設定の例
// このファイルを config.js にコピーして、実際のFirebase設定に置き換えてください

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Firebase Console (https://console.firebase.google.com/) から取得した設定
const firebaseConfig = {
  apiKey: "your-api-key-here",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};

// Firebase初期化
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// セットアップ手順:
// 1. Firebase Consoleでプロジェクトを作成
// 2. Firestore Databaseを有効化
// 3. セキュリティルールを設定（開発中は全許可）
// 4. このファイルの設定値を実際の値に置き換え 