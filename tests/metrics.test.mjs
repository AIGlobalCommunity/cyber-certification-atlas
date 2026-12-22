import test from 'node:test'
import assert from 'node:assert/strict'
import { find } from '../src/catalog.ts'
import { declaredOverlap, percent } from '../src/metrics.ts'

test('percent rounds to tenths and rejects impossible or missing counts', () => {
  for (const [hits, total, expected] of [
    [0, 7, '0%'],
    [1, 3, '33.3%'],
    [2, 3, '66.7%'],
    [1, 16, '6.3%'],
    [73, 73, '100%'],
  ])
    assert.equal(percent(hits, total), expected)
  for (const [hits, total] of [
    [0, 0],
    [1, 0],
    [-1, 10],
    [3, 2],
    [1, -2],
    [0.5, 1],
    [1, 2.5],
    [null, 1],
    ['2', 4],
    [NaN, 1],
    [1, Infinity],
  ])
    assert.equal(percent(hits, total), '—')
})

test('NICE overlap uses distinct identifiers by type and direction, independent of role names', () => {
  const withIds = (...nice) => ({ nice, ecsf: ['Cybersecurity Architect'], topics: ['controls'] })
  const target = withIds('K0001', 'K0002', 'K0003', 'S0001')
  const a = withIds('K0001', 'T0001')
  const b = withIds('K0001', 'K0002', 'S0002')
  const expected = [
    { prefix: 'K', hits: 2, total: 3, value: '66.7%' },
    { prefix: 'S', hits: 0, total: 1, value: '0%' },
    { prefix: 'T', hits: 0, total: 0, value: '—' },
  ]
  assert.deepEqual(declaredOverlap(target, [a, b]), expected)
  assert.deepEqual(declaredOverlap(target, [b, a]), expected)
  assert.deepEqual(declaredOverlap(a, [target]), [
    { prefix: 'K', hits: 1, total: 1, value: '100%' },
    { prefix: 'S', hits: 0, total: 0, value: '—' },
    { prefix: 'T', hits: 0, total: 1, value: '0%' },
  ])
})

test('any missing issuer declaration suppresses a NICE comparison, including mixed pairs', () => {
  const a = find('fundamentals')
  const b = find('cloud')
  const external = find('comptia-security-plus')
  for (const others of [[], [external], [b, external], [external, b]]) {
    assert.equal(declaredOverlap(a, others), null)
  }
  assert.equal(declaredOverlap(external, [a, b]), null)
  assert.deepEqual(declaredOverlap(a, [b, find('iam')]), [
    { prefix: 'K', hits: 11, total: 43, value: '25.6%' },
    { prefix: 'S', hits: 3, total: 15, value: '20%' },
    { prefix: 'T', hits: 6, total: 23, value: '26.1%' },
  ])
})
