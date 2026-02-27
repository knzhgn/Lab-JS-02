# Lab 2.2: Cache Manager Pattern — GoF Documentation

## Pattern Name
**Cache Manager Pattern** (Singleton variant)

## Context
Use when an application needs a shared, centralized cache accessible from multiple modules without risk of creating duplicate or conflicting cache instances.

## Problem
The legacy implementation used global `var cache = {}` — any script could overwrite the cache state. Multiple cache instances created independently would hold different data, causing inconsistent results.

## Solution
Apply the **Singleton Pattern** (Ch. 7, "The Singleton Pattern") to ensure exactly one `CacheManager` instance exists. Private fields (`#cache`, `#maxSize`) encapsulate state. `CacheManager.getInstance()` is the single access point.

## Consequences
**Benefits:** One authoritative cache; private state prevents accidental corruption; LRU eviction prevents memory leaks; clean public API (get/set/clear/size).  
**Trade-offs:** Singleton makes unit testing harder (shared state persists between tests — use `resetInstance()` to workaround).

## Related Patterns
- **Singleton** (Ch. 7, "The Singleton Pattern") — the structural basis of this implementation
- **Proxy Pattern** (Ch. 7) — CacheManager could be extended to proxy a backend store

## Code Example
See `refactored_cache.js` — run with `node refactored_cache.js`

---

## Comparison: Original vs Refactored

| Aspect | Original | Refactored |
|--------|----------|------------|
| State scope | Global `var` | Private `#cache` in class |
| Instance control | None (multiple possible) | Singleton — one instance |
| Error handling | None | TypeError for bad keys |
| Eviction | Deletes first key by `Object.keys()` | LRU via Map insertion order |
| API | 4 loose functions | Class with clear interface |

The refactored version follows Ch. 3 "Well-Written Patterns" by providing substantial reference material, proving necessity (via the anti-pattern in the original), and offering a clean implementation guide.
