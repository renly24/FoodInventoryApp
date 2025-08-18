export const isValidYmd = (v: string | undefined): boolean =>
  !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);

export const toDate = (v: string | undefined): Date | undefined =>
  isValidYmd(v) ? new Date(v + "T00:00:00") : undefined;

export const todayYmd = () => new Date().toISOString().slice(0, 10);

export const daysUntil = (ymd?: string) => {
  const d = toDate(ymd);
  if (!d) return undefined;
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - t.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
};

export const isExpired = (ymd?: string) => (daysUntil(ymd) ?? 1) < 0;

export const isExpireSoon = (ymd?: string, thresholdDays = 3) => {
  const d = daysUntil(ymd);
  return d !== undefined && d >= 0 && d <= thresholdDays;
};

export const jpy = (n: number) =>
  new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }).format(n);

export const unitOptions = [
  { label: "個", value: "個" },
  { label: "本", value: "本" },
  { label: "枚", value: "枚" },
  { label: "g", value: "g" },
  { label: "ml", value: "ml" },
  { label: "袋", value: "袋" },
  { label: "パック", value: "パック" },
];

// 在庫アイテムの名前を正規化して一意キーを生成
export const normalizeItemName = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '') // 空白を除去
    .replace(/[^\w\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g, ''); // 英数字、ひらがな、カタカナ、漢字のみ
};

// 一意のIDを生成（タイムスタンプ + ランダム値）
export const generateUniqueId = (): number => {
  return Date.now() + Math.floor(Math.random() * 1000);
};

// 現在の日時をISO文字列で取得
export const getCurrentDateTime = (): string => {
  return new Date().toISOString();
};

// 既存の在庫データを新しい形式に移行
export const migrateInventoryData = (oldInventory: any[]): any[] => {
  return oldInventory.map((item, index) => {
    // 既存のアイテムに新しいフィールドがない場合は追加
    if (!item.nameKey) {
      item.nameKey = normalizeItemName(item.name);
    }
    if (!item.createdAt) {
      item.createdAt = getCurrentDateTime();
    }
    if (!item.updatedAt) {
      item.updatedAt = getCurrentDateTime();
    }
    if (!item.note) {
      item.note = undefined;
    }
    return item;
  });
};

// 在庫アイテムの重複チェック
export const findDuplicateItems = (inventory: any[]): any[] => {
  const duplicates: any[] = [];
  const nameMap = new Map<string, any[]>();

  inventory.forEach(item => {
    const nameKey = item.nameKey || normalizeItemName(item.name);
    if (!nameMap.has(nameKey)) {
      nameMap.set(nameKey, []);
    }
    nameMap.get(nameKey)!.push(item);
  });

  nameMap.forEach((items, nameKey) => {
    if (items.length > 1) {
      duplicates.push(...items);
    }
  });

  return duplicates;
};