import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isWithinSalePeriod, koreaToday, withinSalePeriodSql } from '../src/db/salePeriod.js';

test('koreaToday uses the Asia/Seoul date across the midnight boundary', () => {
  assert.equal(koreaToday(new Date('2026-12-31T14:59:59Z')), '2026-12-31');
  assert.equal(koreaToday(new Date('2026-12-31T15:00:00Z')), '2027-01-01');
});

test('isWithinSalePeriod includes the last sale day and hides future releases', () => {
  const today = '2026-12-05';
  assert.equal(isWithinSalePeriod({}, today), true);
  assert.equal(isWithinSalePeriod({ releasedAt: null, discontinuedAt: null }, today), true);
  assert.equal(isWithinSalePeriod({ discontinuedAt: '2026-12-05' }, today), true);
  assert.equal(isWithinSalePeriod({ discontinuedAt: '2026-12-04' }, today), false);
  assert.equal(isWithinSalePeriod({ releasedAt: '2026-12-05' }, today), true);
  assert.equal(isWithinSalePeriod({ releasedAt: '2026-12-06' }, today), false);
});

test('withinSalePeriodSql compares against the Korean date at query time', () => {
  const sql = withinSalePeriodSql('p');
  assert.match(sql, /p\.released_at IS NULL OR p\.released_at <= \(NOW\(\) AT TIME ZONE 'Asia\/Seoul'\)::date/);
  assert.match(sql, /p\.discontinued_at IS NULL OR p\.discontinued_at >= \(NOW\(\) AT TIME ZONE 'Asia\/Seoul'\)::date/);
});
