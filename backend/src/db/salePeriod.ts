// 판매 기간(released_at ~ discontinued_at, 둘 다 한국 날짜 기준이며 마지막 날 포함) 판정.
// 캐시를 만든 시점이 아니라 조회 시점의 날짜로 비교해야 자정 경계가 맞는다.

export interface SalePeriod {
  releasedAt?: string | null; // YYYY-MM-DD
  discontinuedAt?: string | null; // YYYY-MM-DD
}

const koreaDateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** 한국 시간 기준 오늘 날짜(YYYY-MM-DD) */
export function koreaToday(now: Date = new Date()): string {
  return koreaDateFormat.format(now);
}

/** 출시일이 지났고 판매 종료일(포함)이 지나지 않았는지 */
export function isWithinSalePeriod(period: SalePeriod, today: string): boolean {
  if (period.releasedAt && period.releasedAt > today) return false;
  if (period.discontinuedAt && period.discontinuedAt < today) return false;
  return true;
}

/** SQL WHERE 절용 판매 기간 조건. alias 는 products 테이블 별칭 */
export function withinSalePeriodSql(alias: string): string {
  const today = "(NOW() AT TIME ZONE 'Asia/Seoul')::date";
  return `(${alias}.released_at IS NULL OR ${alias}.released_at <= ${today})
    AND (${alias}.discontinued_at IS NULL OR ${alias}.discontinued_at >= ${today})`;
}
