# Lab 2.1 — Formal Pattern Specification: Retry Pattern

**Student Name:** ____________________  
**Date:** _______  

---

## Task 1: Pattern Name and Classification

### Pattern Name
**Retry Pattern** (also known as: *Exponential Backoff Retry Pattern*)

### Classification
**Behavioral** — Ch. 6, "Behavioral Design Patterns"

**Justification:**  
Ch. 6 defines Behavioral patterns as those that *"focus on improving or streamlining the communication between disparate objects in a system."* The Retry Pattern governs *how* an operation communicates with an external system by defining the flow of retry attempts, delays, and error propagation. It does not create objects (Creational) nor does it compose structures (Structural) — it manages control flow and communication behavior between a caller and a remote resource.

---

## Task 2: Core Structure Documentation (Ch. 3, "The Structure of a Design Pattern")

### Context (Prerequisites)
The Retry Pattern applies in situations where:
- The application communicates with **unreliable external systems** (APIs, databases, network services)
- **Transient failures** are expected — errors that are temporary and likely to resolve on their own (e.g., HTTP 503, network timeouts, rate limiting)
- The operation is **idempotent** — repeating it does not cause side effects (e.g., GET requests, read operations)
- An **asynchronous JavaScript environment** is available (async/await, Promises — ES2017+)
- The application can tolerate **delayed responses** within the retry window

**Environmental constraints:**
- Requires ES2017+ (async/await syntax)
- The `operation` parameter must be a function that returns a Promise
- Not suitable for non-idempotent operations (e.g., payment processing, state mutations) without additional safeguards

### Problem (Forces)
**Core problem:** Network and service calls in distributed systems fail intermittently. A single failure does not necessarily mean the service is permanently unavailable. However, a naive implementation simply propagates the error to the caller, causing a poor user experience even for recoverable failures.

**Forces that make this challenging:**
1. **Uncertainty of failure type:** We cannot always distinguish transient failures from permanent ones at the call site
2. **Backoff necessity:** Immediately retrying puts additional load on an already-struggling service, potentially making the problem worse
3. **Attempt limits:** Unlimited retries would cause infinite loops and resource exhaustion
4. **Error transparency:** The caller should ultimately receive the original error if all retries fail, not a generic "retry failed" error

**Why a simple solution isn't sufficient:**  
Wrapping a call in a `try/catch` and retrying once does not handle the backoff timing, attempt counting, or proper error surfacing. A reusable pattern is needed that can be applied consistently across all external calls.

### Solution (Implementation)
**Structure:**
1. Accept three parameters: `operation` (the function to retry), `maxRetries` (maximum attempts, default 3), `delay` (base delay in ms, default 1000)
2. Track `lastError` to preserve the final error for re-throwing
3. Loop from attempt 1 to `maxRetries`, calling `operation()` each time
4. On success — return the result immediately, exiting the loop
5. On failure — store the error; if more attempts remain, wait `delay * attempt` ms (exponential backoff)
6. After all attempts fail — throw `lastError`

**Participants:**
- `retryOperation(operation, maxRetries, delay)` — the pattern orchestrator
- `operation` — the callable unit being retried (any async function returning a Promise)
- `lastError` — state holder preserving the most recent failure
- `setTimeout` / `Promise` — the delay mechanism

**Collaborations:**  
The caller passes an operation function to `retryOperation`. The pattern wraps the operation in a retry loop with incremental backoff delays. The operation communicates success via resolved Promise or failure via rejected Promise/thrown error.

---

## Task 3: GoF Format Extensions (Ch. 3, "Writing a Pattern")

### Consequences
**Benefits:**
- **Resilience:** Transient failures are absorbed transparently; callers receive a result without awareness of retries
- **Backoff compliance:** Incrementally increasing delays reduce load on struggling services
- **Reusability:** A single implementation can wrap any async operation
- **Error fidelity:** The original error is preserved and re-thrown, not replaced with a generic message

**Liabilities/Trade-offs:**
- **Latency:** In worst-case scenarios, total wait time = `delay × (1 + 2 + ... + maxRetries)` — this can be significant
- **Not safe for non-idempotent operations:** Retrying a POST that creates a record will create duplicates
- **Masks real errors:** If a service has a persistent bug, retries delay the discovery of the real problem
- **Resource consumption:** Long-running retries hold Promise chains in memory

### Related Patterns
1. **Circuit Breaker Pattern:** Complements Retry by tracking failure rates and "opening the circuit" to stop retrying entirely when failures exceed a threshold. Where Retry handles individual transient failures, Circuit Breaker handles sustained service unavailability. Reference: widely used in Node.js with libraries like `opossum`.

2. **Command Pattern** (Ch. 7, "The Command Pattern"): The `operation` function passed to `retryOperation` is an encapsulated command — a callable unit that can be stored, passed, and executed multiple times. The Retry Pattern is essentially a command invoker with retry logic.

3. **Decorator Pattern** (Ch. 7, "The Decorator Pattern"): Retry can be seen as a decorator — it wraps any function with additional retry behavior without modifying the original function. `retryOperation(() => fetch(url))` decorates `fetch` with retry behavior.

### Known Usage
1. **Axios retry interceptors** (`axios-retry` library): Adds configurable retry logic to Axios HTTP requests with exponential backoff, exactly matching this pattern's structure.
2. **AWS SDK** (JavaScript): The AWS SDK implements retry logic with exponential backoff for all API calls by default, using this exact mechanism.
3. **Google Cloud client libraries**: All Google Cloud Node.js libraries implement retryable operations using a nearly identical pattern with configurable max retries and base delays.
4. **Kubernetes client-go**: The concept is platform-agnostic — the same Retry Pattern with exponential backoff appears in Go, Python, and Java SDKs for cloud services.

---

## Task 4: Pattern Illustration

```
retryOperation(operation, maxRetries=3, delay=1000)
│
├── attempt = 1
│   ├── try: await operation()
│   │   ├── [SUCCESS] → return result ✅
│   │   └── [FAILURE] → lastError = error
│   │                 → wait delay × 1 = 1000ms
│
├── attempt = 2
│   ├── try: await operation()
│   │   ├── [SUCCESS] → return result ✅
│   │   └── [FAILURE] → lastError = error
│   │                 → wait delay × 2 = 2000ms
│
├── attempt = 3 (maxRetries)
│   ├── try: await operation()
│   │   ├── [SUCCESS] → return result ✅
│   │   └── [FAILURE] → lastError = error
│   │                 → (no more attempts)
│
└── throw lastError ❌

Execution Flow:
┌─────────────┐     ┌──────────────────────┐     ┌────────────────┐
│   Caller    │────▶│   retryOperation()   │────▶│  operation()   │
│             │     │  (retry loop)        │     │  (API/fetch)   │
│             │◀────│  success → return    │◀────│  Promise       │
│             │     │  failure → backoff   │     └────────────────┘
└─────────────┘     │  → retry or throw   │
                    └──────────────────────┘
```

---

**References:**
- Osmani, A. (2023). *Learning JavaScript Design Patterns*, 2nd Ed.
  - Ch. 3: "The Structure of a Design Pattern", "Writing a Pattern"
  - Ch. 6: "Behavioral Design Patterns"
  - Ch. 7: "The Command Pattern", "The Decorator Pattern"
