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