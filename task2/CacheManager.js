// Lab_02/task2/CacheManager.js
// Lab 2.2 — Pattern Refactoring: Cache Manager Pattern
// Refactored from legacy cacheUtility.js using ES6 class + Singleton Pattern
// Reference: Ch. 7, "The Singleton Pattern" and "The Module Pattern"

/**
 * CacheManager — LRU-like Cache Manager Pattern
 *
 * PATTERN: Singleton + Module (Creational)
 * Ch. 7: The Singleton Pattern ensures only one instance manages the cache,
 * preventing duplicate caches and inconsistent state across the application.
 *
 * PROBLEM SOLVED:
 * The legacy implementation used global variables (var cache = {}) which:
 * 1. Polluted the global namespace
 * 2. Allowed external code to directly mutate cache state
 * 3. Had no encapsulation — any file could read/modify cache
 *
 * SOLUTION:
 * Encapsulate all cache state and logic inside a class.
 * Export a single shared instance (Singleton) so all modules share one cache.
 */
class CacheManager {
  // Private fields (ES6+) — state is completely inaccessible from outside
  #cache;
  #maxSize;

  /**
   * @param {number} maxSize - Maximum number of entries before FIFO eviction
   */
  constructor(maxSize = 100) {
    // Use Map instead of plain object — maintains insertion order for FIFO eviction
    this.#cache = new Map();
    this.#maxSize = maxSize;
  }

  /**
   * Retrieve a cached value by key.
   * @param {string} key
   * @returns {*} The cached value, or null if not found
   */
  get(key) {
    if (!key || typeof key !== 'string') {
      throw new TypeError('Cache key must be a non-empty string');
    }
    // Map.get returns undefined for missing keys — convert to null for consistency
    return this.#cache.get(key) ?? null;
  }

  /**
   * Store a value in the cache.
   * Evicts the oldest entry if at capacity (FIFO eviction strategy).
   * @param {string} key
   * @param {*} value
   */
  set(key, value) {
    if (!key || typeof key !== 'string') {
      throw new TypeError('Cache key must be a non-empty string');
    }
    if (value === undefined) {
      throw new TypeError('Cache value cannot be undefined');
    }

    // Evict oldest entry if at max capacity
    if (this.#cache.size >= this.#maxSize && !this.#cache.has(key)) {
      // Map preserves insertion order — first() key is oldest
      const oldestKey = this.#cache.keys().next().value;
      this.#cache.delete(oldestKey);
    }

    this.#cache.set(key, value);
  }

  /**
   * Remove all entries from the cache.
   */
  clear() {
    this.#cache.clear();
  }

  /**
   * Get the current number of cached entries.
   * @returns {number}
   */
  get size() {
    return this.#cache.size;
  }

  /**
   * Check if a key exists in the cache.
   * @param {string} key
   * @returns {boolean}
   */
  has(key) {
    return this.#cache.has(key);
  }

  /**
   * Remove a specific entry from the cache.
   * @param {string} key
   * @returns {boolean} true if the key existed and was deleted
   */
  delete(key) {
    return this.#cache.delete(key);
  }
}

// ─────────────────────────────────────────────────────────────────
// SINGLETON EXPORT
// Export a single shared instance, not the class itself.
// All modules that import this file share the same cache instance.
// Ch. 7: "The Singleton Pattern — restricts instantiation of a class
// to a single object."
// ─────────────────────────────────────────────────────────────────
const cacheManager = new CacheManager(100);
export default cacheManager;

// Also export the class for testing purposes
export { CacheManager };
