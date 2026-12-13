# Latest: Node 26 and TypeScript 7.0

This chapter covers JavaScript features that are new in the toolchain the
repo targets: Node 26 and TypeScript 7.0, with `lib: ["esnext"]`. Each
exercise starts from the way the job was done before the feature existed
and asks you to switch. The chapter is rebuilt for every release the repo
moves to; [guides/latest.md](../../guides/latest.md) has the rule.

| Exercise            | Feature                                                 | Spec   | Moves to            |
| ------------------- | ------------------------------------------------------- | ------ | ------------------- |
| 01_iterator_helpers | `Iterator.from`, `.map`, `.filter`, `.take`, `.toArray` | ES2025 | 03_loops            |
| 02_promise_try      | `Promise.try`                                           | ES2025 | 12_promises         |
| 03_regexp_escape    | `RegExp.escape`                                         | ES2025 | 01_basics           |
| 04_get_or_insert    | `Map.prototype.getOrInsert`, `getOrInsertComputed`      | ES2026 | 07_maps_sets        |
| 05_base64           | `Uint8Array` `toBase64`, `fromBase64`                   | ES2026 | 20_stdlib_modern    |
| 06_array_from_async | `Array.fromAsync`                                       | ES2026 | 13_async_control    |
| 07_mixed_tag_search | the above together                                      |        | deleted at rotation |

Taught in their topical chapters already, because the rest of the repo uses
them:

| Feature                                           | Spec                         | Where               |
| ------------------------------------------------- | ---------------------------- | ------------------- |
| Set methods (`union`, `difference`, `isSubsetOf`) | ES2025                       | 07_maps_sets/03     |
| `Error.isError`                                   | ES2026                       | 10_errors/01        |
| `using` and `await using`                         | ES2027, unflagged in Node 26 | 20_stdlib_modern/03 |
| Temporal                                          | ES2027, unflagged in Node 26 | 20_stdlib_modern/04 |

Left out for now:

- `Iterator.concat` (ES2026) runs in Node 26, but TypeScript 7.0's lib does
  not declare it yet.
- `Math.sumPrecise` (ES2026) is neither declared by TypeScript 7.0 nor
  shipped in Node 26.

The proposals and the year each one landed are listed in
[tc39/proposals: finished proposals](https://github.com/tc39/proposals/blob/main/finished-proposals.md).
