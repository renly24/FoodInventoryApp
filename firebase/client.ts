// src/lib/firebase/client.ts
import { getApp, getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInAnonymously,
  type User,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { firebaseConfig } from "./config";

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

/**
 * 未ログインなら匿名サインインして User を返すユーティリティ。
 * どこからでも使えるようにここでexportしておく。
 */
export const ensureAuth = (publicMode = true): Promise<User> =>
  new Promise((resolve, reject) => {
    if (publicMode) {
      // ダミーのUserオブジェクトを返す（uid: "public"）
      resolve({ uid: "public" } as User);
      return;
    }
    const unsub = onAuthStateChanged(
      auth,
      async (user) => {
        try {
          if (user) {
            unsub();
            resolve(user);
            return;
          }
          const cred = await signInAnonymously(auth);
          unsub();
          resolve(cred.user);
        } catch (e) {
          unsub();
          reject(e);
        }
      },
      (err) => {
        unsub();
        reject(err);
      }
    );
  });
