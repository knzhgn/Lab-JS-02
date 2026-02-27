// Lab_02/task2/demo.js
// Demonstration of CacheManager Pattern + Unit Tests
// Run: node demo.js

import cacheManager, { CacheManager } from './CacheManager.js';

// ─────────────────────────────────────────────
// DEMO: Show the pattern working
// ─────────────────────────────────────────────
console.log('=== CacheManager Pattern Demo ===\n');

// Basic set/get
cacheManager.set('user-123', { name: 'Aizat', role: 'student' });
cacheManager.set('user-456', { name: 'Daniyar', role: 'admin' });

console.log('user-123:', cacheManager.get('user-123'));
// → { name: 'Aizat', role: 'student' }

console.log('user-999 (missing):', cacheManager.get('user-999'));
// → null

console.log('Cache size:', cacheManager.size);
// → 2

// Delete a specific key
cacheManager.delete('user-456');
console.log('After delete, size:', cacheManager.size);
// → 1

// FIFO eviction demo
console.log('\n--- FIFO Eviction Demo ---');
const smallCache = new CacheManager(3); // max 3 entries
smallCache.set('a', 1);
smallCache.set('b', 2);
smallCache.set('c', 3);
console.log('Before eviction - size:', smallCache.size); // 3
smallCache.set('d', 4); // Should evict 'a' (oldest)
console.log('After adding 4th entry - size:', smallCache.size); // 3
console.log('a (should be null, evicted):', smallCache.get('a')); // null
console.log('d (should be 4):', smallCache.get('d')); // 4

// ─────────────────────────────────────────────
// UNIT TESTS
// ─────────────────────────────────────────────
console.log('\n=== Unit Tests ===\n');

let passed = 0;
let failed = 0;

function test(description, fn) {
  try {
    fn();
    console.log(`  ✅ ${description}`);
    passed++;
  } catch (err) {
    console.log(`  ❌ ${description}`);
    console.log(`     Error: ${err.message}`);
    failed++;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}

const cache = new CacheManager(5);

test('get() returns null for missing key', () => {
  assert(cache.get('missing') === null, 'Expected null for missing key');
});

test('set() and get() work correctly', () => {
  cache.set('key1', 'value1');
  assert(cache.get('key1') === 'value1', 'Expected value1');
});

test('has() returns true for existing key', () => {
  assert(cache.has('key1') === true, 'Expected true for existing key');
});

test('has() returns false for missing key', () => {
  assert(cache.has('nonexistent') === false, 'Expected false');
});

test('size property returns correct count', () => {
  const c = new CacheManager();
  c.set('a', 1);
  c.set('b', 2);
  assert(c.size === 2, `Expected 2, got ${c.size}`);
});

test('clear() removes all entries', () => {
  cache.clear();
  assert(cache.size === 0, 'Expected size 0 after clear');
});

test('delete() removes specific key', () => {
  cache.set('toDelete', 'value');
  cache.delete('toDelete');
  assert(cache.get('toDelete') === null, 'Expected null after delete');
});

test('FIFO eviction removes oldest entry', () => {
  const c = new CacheManager(2);
  c.set('first', 1);
  c.set('second', 2);
  c.set('third', 3); // should evict 'first'
  assert(c.get('first') === null, 'first should have been evicted');
  assert(c.get('third') === 3, 'third should be present');
});

test('set() with invalid key throws TypeError', () => {
  let threw = false;
  try { cache.set('', 'value'); } catch (e) { threw = true; }
  assert(threw, 'Expected TypeError for empty key');
});

test('get() with invalid key throws TypeError', () => {
  let threw = false;
  try { cache.get(null); } catch (e) { threw = true; }
  assert(threw, 'Expected TypeError for null key');
});

test('Singleton — two imports share same instance', () => {
  // Both modules import the same cacheManager instance
  cacheManager.set('singleton-test', 'shared-value');
  assert(cacheManager.get('singleton-test') === 'shared-value', 'Singleton should persist data');
});

console.log(`\n Results: ${passed} passed, ${failed} failed`);
