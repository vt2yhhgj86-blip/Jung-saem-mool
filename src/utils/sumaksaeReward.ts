export type DailySlot = 'morning' | 'evening';

export interface DailyPlayRecord {
  dateKey: string;
  morningUsed: boolean;
  eveningUsed: boolean;
}

export interface AppDiscountCoupon {
  code: 'APP2000';
  label: string;
  amount: number;
  issuedDateKey: string;
  expiresAt: number;
  used: boolean;
}

const PLAY_STORAGE_KEY = 'jsm_sumaksae_daily_plays_v1';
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

export function loadDailyPlayRecord(now: Date = new Date()): DailyPlayRecord {
  const todayKey = getLocalDateKey(now);
  try {
    const raw = window.localStorage.getItem(PLAY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DailyPlayRecord;
      if (parsed && parsed.dateKey === todayKey) {
        return {
          dateKey: todayKey,
          morningUsed: Boolean(parsed.morningUsed),
          eveningUsed: Boolean(parsed.eveningUsed),
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    dateKey: todayKey,
    morningUsed: false,
    eveningUsed: false,
  };
}

export function saveDailyPlayRecord(record: DailyPlayRecord): void {
  try {
    window.localStorage.setItem(PLAY_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage write errors
  }
}

export function getScheduleStatus(now: Date = new Date(), record: DailyPlayRecord) {
  const hour = now.getHours();
  const todayKey = getLocalDateKey(now);
  const currentRecord =
    record.dateKey === todayKey
      ? record
      : { dateKey: todayKey, morningUsed: false, eveningUsed: false };

  // Morning slot: 10:00 ~ 20:59
  // Evening slot: 21:00 ~ 23:59
  let activeSlot: DailySlot | null = null;
  if (hour >= 10 && hour < 21 && !currentRecord.morningUsed) {
    activeSlot = 'morning';
  } else if (hour >= 21 && !currentRecord.eveningUsed) {
    activeSlot = 'evening';
  }

  let morningStatus: 'waiting' | 'available' | 'completed' | 'missed';
  if (hour < 10) {
    morningStatus = 'waiting';
  } else if (currentRecord.morningUsed) {
    morningStatus = 'completed';
  } else if (hour < 21) {
    morningStatus = 'available';
  } else {
    morningStatus = 'missed';
  }

  let eveningStatus: 'waiting' | 'available' | 'completed';
  if (hour < 21) {
    eveningStatus = 'waiting';
  } else if (currentRecord.eveningUsed) {
    eveningStatus = 'completed';
  } else {
    eveningStatus = 'available';
  }

  // Next open target timestamp
  let nextOpenLabel = '';
  let nextOpenTarget: number | null = null;
  if (!activeSlot) {
    if (hour < 10) {
      nextOpenLabel = '오늘 오전 10:00 오픈';
      nextOpenTarget = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        10,
        0,
        0,
        0
      ).getTime();
    } else if (hour < 21) {
      nextOpenLabel = '오늘 오후 09:00 오픈';
      nextOpenTarget = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        21,
        0,
        0,
        0
      ).getTime();
    } else {
      nextOpenLabel = '내일 오전 10:00 오픈';
      nextOpenTarget = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        10,
        0,
        0,
        0
      ).getTime();
    }
  }

  return {
    activeSlot,
    morningStatus,
    eveningStatus,
    nextOpenLabel,
    nextOpenTarget,
  };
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
    label: '수막새 게임 APP 할인',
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
