// refactored_cache.js
// Lab 2.2: Cache Manager — Refactored using Singleton Pattern (Ch. 7, "The Singleton Pattern")
// The original code used scattered global variables; this encapsulates state in a class

/**
 * CacheManager — Singleton Pattern implementation
 *
 * Pattern: Singleton (Creational) — Ch. 7, "The Singleton Pattern"
 * Ensures a single shared cache instance exists across the application.
 *
 * Problem solved: The legacy code used global `var cache = {}` which could be
 * accidentally overwritten. The Singleton guarantees one authoritative cache.
 */
class CacheManager {
  // Private static instance — only one CacheManager can exist (Singleton)
  static #instance = null;

  // Private state — not accessible from outside the class
  #cache = new Map();
  #maxSize;

  /**
   * Private constructor — prevents direct instantiation with `new CacheManager()`
   * Callers must use CacheManager.getInstance()
   * @param {number} maxSize - Maximum number of entries before LRU eviction
   */
  constructor(maxSize = 100) {
    if (CacheManager.#instance) {
      // Guard: if someone tries `new CacheManager()` after instance exists, throw
      throw new Error('CacheManager is a Singleton. Use CacheManager.getInstance()');
    }
    this.#maxSize = maxSize;
  }

  /**
   * Static access point — the canonical Singleton accessor
   * Returns the existing instance or creates one if it doesn't exist yet
   * @param {number} maxSize - Only used on first call (ignored on subsequent calls)
   * @returns {CacheManager} The single shared instance
   */
  static getInstance(maxSize = 100) {
    if (!CacheManager.#instance) {
      CacheManager.#instance = new CacheManager(maxSize);
    }
    return CacheManager.#instance;
  }

  /**
   * Retrieve a cached value by key
   * @param {string} key
   * @returns {*} Cached value, or null if not found
   */
  get(key) {
    if (typeof key !== 'string' || key.trim() === '') {
      throw new TypeError('Cache key must be a non-empty string');
    }
    return this.#cache.has(key) ? this.#cache.get(key) : null;
  }

  /**
   * Store a value in the cache
   * Evicts the oldest entry (LRU) if maxSize is reached
   * @param {string} key
   * @param {*} value
   */
  set(key, value) {
    if (typeof key !== 'string' || key.trim() === '') {
      throw new TypeError('Cache key must be a non-empty string');
    }

    // LRU eviction: remove oldest entry when at capacity
    if (this.#cache.size >= this.#maxSize && !this.#cache.has(key)) {
      const oldestKey = this.#cache.keys().next().value;
      this.#cache.delete(oldestKey);
    }

    this.#cache.set(key, value);
  }

  /**
   * Remove all entries from the cache
   */
  clear() {
    this.#cache.clear();
  }

  /**
   * @returns {number} Current number of cached entries
   */
  get size() {
    return this.#cache.size;
  }

  /**
   * Reset the Singleton (useful for testing — allows fresh instance)
   */
  static resetInstance() {
    CacheManager.#instance = null;
  }
}

// ─── Demo ────────────────────────────────────────────────────────────────────

const cache1 = CacheManager.getInstance(3); // Create singleton with maxSize=3
const cache2 = CacheManager.getInstance();  // Returns the SAME instance

console.log('Same instance?', cache1 === cache2); // true — Singleton

cache1.set('user-1', { name: 'Aisha', role: 'admin' });
cache1.set('user-2', { name: 'Bekzat', role: 'user' });
cache1.set('user-3', { name: 'Dana', role: 'user' });

console.log('Cache size:', cache1.size); // 3

// Adding a 4th entry triggers LRU eviction of 'user-1'
cache1.set('user-4', { name: 'Erlan', role: 'user' });
console.log('After eviction — user-1:', cache1.get('user-1')); // null
console.log('user-4 exists:', cache1.get('user-4').name);       // Erlan

// cache2 (same instance) also reflects the changes
console.log('Via cache2 — user-2:', cache2.get('user-2').name); // Bekzat

module.exports = CacheManager;
