import { WEDDING_DATE, COUNTDOWN_START } from "../../config/site";

// 0–100: how much of the wait (COUNTDOWN_START → WEDDING_DATE) has passed.
// Shared by the countdown caption and the petal shower so they always agree.
export function getWaitProgress() {
  const total = WEDDING_DATE.getTime() - COUNTDOWN_START.getTime();
  const elapsed = Date.now() - COUNTDOWN_START.getTime();
  if (total <= 0) return 100;
  return Math.min(100, Math.max(0, (elapsed / total) * 100));
}
