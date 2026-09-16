## 2026-09-16 - Batch QR code generation and SQL bulk insert in ticket booking
**Learning:** Sequential async operations inside `for` loops (generating QR codes and executing single-row SQL inserts per ticket) introduce significant total latency when `ticket_count` is large due to accumulated network roundtrips and async await stalls.
**Action:** Use `Promise.all` for async tasks and single bulk SQL `INSERT ... VALUES ?` queries to execute multi-row insertions in $O(1)$ database calls.
