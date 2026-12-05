export function formatPrice(price?: number): string {
  if (price === undefined) return '-';
  return `${price.toLocaleString('ko-KR')}원`;
}

export function formatCalories(calories?: number): string {
  if (calories === undefined) return '-';
  return `${calories.toLocaleString('ko-KR')} kcal`;
}

export function formatProtein(protein?: number): string {
  if (protein === undefined) return '-';
  return `${protein}g`;
}

/** 1,000원당 단백질(g) 계산 */
export function calcProteinPerPrice(protein?: number, price?: number): number | null {
  if (!protein || !price || protein <= 0 || price <= 0) return null;
  return (protein / price) * 1000;
}

/** 1,000원당 단백질(g) 포맷 (예: 1,000원당 4.9g) */
export function formatProteinPerThousand(protein?: number, price?: number): string | null {
  const eff = calcProteinPerPrice(protein, price);
  if (eff === null) return null;
  return `1,000원당 ${eff.toFixed(1)}g`;
}

/** 단백질 가성비 상세 포맷 (예: 1,000원당 4.9g · 1g당 204원) */
export function formatProteinEfficiency(protein?: number, price?: number): string {
  const eff = calcProteinPerPrice(protein, price);
  if (eff === null) return '-';
  const pricePerGram = Math.round(price! / protein!);
  return `1,000원당 ${eff.toFixed(1)}g (1g당 ${pricePerGram.toLocaleString('ko-KR')}원)`;
}

/**
 * 한정 메뉴 판매 종료일(YYYY-MM-DD, 마지막 날 포함) 표시.
 * 7일 이내면 'D-n'(당일은 '오늘까지'), 그보다 남았으면 '~12/31', 날짜가 없으면 null
 */
export function formatSaleEnd(discontinuedAt?: string | null, now: Date = new Date()): string | null {
  if (!discontinuedAt) return null;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(now);
  const daysLeft = Math.round((Date.parse(discontinuedAt) - Date.parse(today)) / 86_400_000);
  if (Number.isNaN(daysLeft) || daysLeft < 0) return null;
  if (daysLeft === 0) return '오늘까지';
  if (daysLeft <= 7) return `D-${daysLeft}`;
  const [, month, day] = discontinuedAt.split('-').map(Number);
  return `~${month}/${day}`;
}
