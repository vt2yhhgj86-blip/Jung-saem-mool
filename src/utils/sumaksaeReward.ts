export interface DailyPlayRecord {
  dateKey: string;
  playedToday: boolean;
}

export interface AppDiscountCoupon {
  code: 'APP2000';
  label: string;
  amount: number;
  issuedDateKey: string;
  expiresAt: number;
  used: boolean;
}

const PLAY_STORAGE_KEY = 'jsm_sumaksae_daily_play_once_v1';
const COUPON_STORAGE_KEY = 'jsm_sumaksae_app_coupon_v1';

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getEndOfLocalDayTimestamp(date: Date = new Date()): number {
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
  return end.getTime();
}

export function getNextMidnightTimestamp(date: Date = new Date()): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 0, 0, 0, 0).getTime();
}

export function loadDailyPlayRecord(now: Date = new Date()): DailyPlayRecord {
  const todayKey = getLocalDateKey(now);
  try {
    const raw = window.localStorage.getItem(PLAY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DailyPlayRecord;
      if (parsed && parsed.dateKey === todayKey) {
        return {
          dateKey: todayKey,
          playedToday: Boolean(parsed.playedToday),
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    dateKey: todayKey,
    playedToday: false,
  };
}

export function saveDailyPlayRecord(record: DailyPlayRecord): void {
  try {
    window.localStorage.setItem(PLAY_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage write errors
  }
}

export function loadValidAppCoupon(now: Date = new Date()): AppDiscountCoupon | null {
  const todayKey = getLocalDateKey(now);
  try {
    const raw = window.localStorage.getItem(COUPON_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppDiscountCoupon;
    // Expire automatically if issued on a previous day or past today's 23:59:59
    if (!parsed || parsed.issuedDateKey !== todayKey || now.getTime() > parsed.expiresAt) {
      window.localStorage.removeItem(COUPON_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function issueTodayAppCoupon(now: Date = new Date()): AppDiscountCoupon {
  const coupon: AppDiscountCoupon = {
    code: 'APP2000',
    label: '수막새 무늬 맞추기 APP 할인',
    amount: 2000,
    issuedDateKey: getLocalDateKey(now),
    expiresAt: getEndOfLocalDayTimestamp(now),
    used: false,
  };
  try {
    window.localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(coupon));
  } catch {
    // Ignore storage write errors
  }
  return coupon;
}

export function markAppCouponUsed(): void {
  const existing = loadValidAppCoupon();
  if (!existing) return;
  const updated: AppDiscountCoupon = { ...existing, used: true };
  try {
    window.localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage write errors
  }
}

export function formatCountdown(targetMs: number, nowMs: number): string {
  const diff = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diff / 1000);
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}
