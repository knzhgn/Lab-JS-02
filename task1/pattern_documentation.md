# Lab 2.1: Retry Pattern — GoF Format Documentation

**Student Name:** _____________________  
**Date:** _____________________

---

## Task 1: Pattern Name and Classification

**Pattern Name:** Retry Pattern (also known as Exponential Backoff Pattern)

**Classification:** Behavioral Pattern (Ch. 6, "Behavioral Design Patterns")

**Justification:** Behavioral patterns "focus on improving or streamlining the communication between disparate objects in a system" (Ch. 6). The Retry Pattern defines how a caller communicates with an unreliable operation over time — it abstracts the retry *behavior* from the calling code, making it a Behavioral pattern.

---

## Task 2: Core Structure Documentation

### Context (Prerequisites)
The Retry Pattern applies when:
- An application performs asynchronous operations that may fail transiently (network calls, API requests, database queries)
- The underlying resource is expected to become available after a short delay
- The environment supports async/await or Promise-based operations (Node.js, modern browsers)
- Transient failures are distinguishable from permanent failures

### Problem (Forces)
**Problem:** Asynchronous operations over unreliable networks fail intermittently. A single failed `fetch()` call should not abort the entire user workflow when a simple retry would succeed.

**Forces and constraints:**
- Direct retry without delay causes thundering herd problems (all clients retry simultaneously, overwhelming the server)
- Unlimited retries can cause infinite loops and resource exhaustion
- The caller should not need to implement retry logic for every operation

**Why simple solutions fail:** A naive `try/catch` with a loop doesn't handle exponential backoff, doesn't cap retries, and doesn't communicate failure clearly when all retries are exhausted.

### Solution (Implementation)
**Structure:** A higher-order function that wraps any async operation:
- **`operation`** — The async function to execute (accepts no arguments, returns a Promise)
- **`maxRetries`** — Maximum number of attempts (default: 3)
- **`delay`** — Base delay in milliseconds, multiplied by attempt number for exponential backoff
- **`lastError`** — Tracks the most recent error to re-throw after all retries fail

**Collaborations:**
1. Caller passes an operation function and retry config to `retryOperation()`
2. `retryOperation` executes the operation in a loop
3. On success, the result is returned immediately
4. On failure, it waits `delay * attempt` ms before the next try
5. After `maxRetries` failures, the last error is thrown to the caller

**Implementation guidelines:**
- Use `async/await` with `try/catch` inside a `for` loop
- Apply `setTimeout` wrapped in a Promise for non-blocking delay
- Always re-throw the final error so callers can handle permanent failures

---

## Task 3: GoF Format Extensions

### Consequences
**Benefits:**
- Decouples retry logic from business logic — callers don't implement loops
- Exponential backoff reduces server load during outages
- Clear failure propagation — final error is always thrown after max retries

**Liabilities:**
- Adds latency for operations that fail consistently (3 retries × growing delay)
- Does not distinguish between transient and permanent errors without additional logic
- Timeout behavior depends on `maxRetries` × `delay` — not time-bounded

### Related Patterns
1. **Circuit Breaker Pattern** — Complementary: while Retry keeps trying, Circuit Breaker stops trying after a threshold to prevent cascading failures. They are often combined.
2. **Proxy Pattern** (Ch. 7, Structural) — The retry wrapper acts like a proxy: it intercepts calls to the original operation and adds behavior (retry logic) transparently.

### Known Usage
- **Axios retry interceptors** — The popular HTTP library Axios supports retry plugins that implement this exact pattern for failed HTTP requests
- **AWS SDK** — Automatically retries throttled API calls using exponential backoff
- **Google Cloud client libraries** — Built-in retry logic for all transient errors on API calls

---

## Task 4: Pattern Illustration

```
Caller
  │
  ▼
retryOperation(operation, maxRetries, delay)
  │
  ├──[attempt 1]──► operation()
  │                    │
  │                    ├── SUCCESS ──► return result
  │                    │
  │                    └── FAIL ──► wait(delay × 1)
  │
  ├──[attempt 2]──► operation()
  │                    │
  │                    ├── SUCCESS ──► return result
  │                    │
  │                    └── FAIL ──► wait(delay × 2)
  │
  └──[attempt N]──► operation()
                       │
                       ├── SUCCESS ──► return result
                       │
                       └── FAIL ──► throw lastError
```
