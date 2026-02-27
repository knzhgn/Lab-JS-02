# Lab 2.2 — Cache Manager Pattern Documentation (GoF Format)

**Student Name:** ____________________  
**Date:** _______  

---

## Pattern Name
**Cache Manager Pattern** (LRU-style, Singleton)

## Classification
**Creational** — Ch. 6, "Creational Design Patterns"  
Specifically: **Singleton** variant (Ch. 7, "The Singleton Pattern")

---

## Context
Use this pattern when:
- Multiple modules in an application need to share the same in-memory cache
- Performance is critical and repeated expensive lookups (API calls, DB queries) must be avoided
- Cache state must remain consistent across different parts of the application
- A single, controlled cache instance is preferred over multiple independent caches

---

## Problem
The legacy implementation had critical issues:
1. **Global namespace pollution** (`var cache = {}`) — Ch. 4 anti-pattern
2. **No encapsulation** — any file could mutate `cache` or `maxSize` directly
3. **FIFO eviction bug** — `Object.keys(cache)[0]` is unreliable (object key order was not guaranteed before ES2015)
4. **No validation** — silent failures on invalid keys or undefined values
5. **Scattered usage** — cache logic mixed with business logic throughout codebase

---

## Solution

Encapsulate cache state in a class with private fields. Export a single shared instance (Singleton).

```javascript
class CacheManager {
  #cache;     // private — not accessible outside class
  #maxSize;   // private — prevents external tampering

  constructor(maxSize = 100) {
    this.#cache = new Map();  // Map preserves insertion order (reliable FIFO)
    this.#maxSize = maxSize;
  }

  get(key) { return this.#cache.get(key) ?? null; }
  set(key, value) { /* evict oldest if full, then set */ }
  clear() { this.#cache.clear(); }
  get size() { return this.#cache.size; }
}

// Export singleton instance
export default new CacheManager(100);
```

---

## Consequences

**Benefits:**
- **Encapsulation:** Private `#cache` field prevents external mutation
- **Consistency:** Singleton ensures all modules share one cache
- **Reliable FIFO:** `Map` preserves insertion order, unlike plain objects
- **Input validation:** `TypeError` thrown on invalid inputs — fail fast
- **Testability:** Class can be instantiated independently for unit tests

**Trade-offs:**
- **Not persistent:** Cache is in-memory only; cleared on page reload/process restart
- **No TTL support:** Entries never expire automatically (would require a timer mechanism)
- **Singleton coupling:** Modules that import the singleton are coupled to it (hard to mock in tests unless the class is also exported)

---

## Related Patterns (Ch. 7 Connections)

| Pattern | Relationship |
|---------|-------------|
| **Singleton** (Ch. 7) | This pattern IS a Singleton — one shared `cacheManager` instance |
| **Facade** (Ch. 7) | CacheManager acts as a Facade over `Map`, providing a simpler API |
| **Proxy** (Ch. 7) | Could wrap CacheManager as a Proxy to add logging or additional validation |

---

## Comparison: Legacy vs. Refactored

### Original (Anti-Pattern)
```javascript
var cache = {};         // Global — pollutes window object
var maxSize = 100;      // Global — can be overwritten by any script

function getCached(key) {
  if (cache[key]) {     // Bug: falsy values (0, '') won't be cached
    return cache[key];
  }
  return null;
}
```

### Refactored (Cache Manager Pattern)
```javascript
class CacheManager {
  #cache = new Map();   // Private — not accessible outside
  
  get(key) {
    return this.#cache.get(key) ?? null;  // Handles 0, false, '' correctly
  }
}
export default new CacheManager(); // Singleton export
```

### Analysis (300-350 words)

The original `cacheUtility.js` exhibits several of the anti-patterns described in Ch. 4 of the textbook. Most critically, it pollutes the global namespace with `var cache` and `var maxSize`, exposing mutable state to every script on the page. As Ch. 4 states, *global namespace pollution* is one of the most damaging JavaScript anti-patterns because naming collisions are silent — a third-party library using the same variable name will overwrite the cache without any error.

The refactored Cache Manager Pattern addresses all these issues through encapsulation. By using an ES6 class with private fields (`#cache`, `#maxSize`), the internal state becomes completely inaccessible to external code. No script can corrupt the cache by accident. This directly implements the Module Pattern philosophy from Ch. 7: expose only what is necessary, hide everything else.

The Singleton export pattern (`export default new CacheManager()`) ensures that all modules in the application share a single cache instance. This is important for correctness — if Module A caches a user lookup and Module B uses a different cache instance, they will produce duplicate API calls and potentially serve stale data to different parts of the UI. The Singleton guarantee, as described in Ch. 7, prevents this class of bugs entirely.

Following the GoF format from Ch. 3 also improves the pattern's communication value. When another developer encounters `CacheManager`, the pattern name immediately communicates the intent: this is a managed cache with controlled access, not a plain object dump. The documented Consequences section helps future developers understand when to use it and what trade-offs to accept (e.g., no TTL support). Ch. 3 emphasises that well-written patterns provide *"substantial reference material and evidence of why the pattern is necessary"* — the GoF documentation format enforces this discipline.

In summary, the refactoring transformed a fragile, global-state anti-pattern into a well-encapsulated, testable, and reusable module that correctly implements both the Singleton and Facade patterns from Ch. 7.

---

**References:**
- Osmani, A. (2023). *Learning JavaScript Design Patterns*, 2nd Ed.
  - Ch. 3: "The Structure of a Design Pattern", "Well-Written Patterns"
  - Ch. 4: "Anti-Patterns in JavaScript"
  - Ch. 7: "The Singleton Pattern", "The Module Pattern", "The Facade Pattern"
