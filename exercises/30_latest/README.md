# Latest: Node 26 and TypeScript 7.1

This chapter covers JavaScript features that are new in the toolchain the
repo targets: Node 26 and TypeScript 7.1, with `lib: ["esnext"]`. Each
exercise starts from the way the job was done before the feature existed
and asks you to switch. The chapter is rebuilt when Node moves; a
TypeScript minor only adds to it.
[guides/latest.md](../../guides/latest.md) has the rule.

| Exercise            | Feature                                                 | Spec   | Moves to            |
| ------------------- | ------------------------------------------------------- | ------ | ------------------- |
| 01_iterator_helpers | `Iterator.from`, `.map`, `.filter`, `.take`, `.toArray` | ES2025 | 03_loops            |
| 02_promise_try      | `Promise.try`                                           | ES2025 | 12_promises         |
| 03_regexp_escape    | `RegExp.escape`                                         | ES2025 | 01_basics           |
| 04_get_or_insert    | `Map.prototype.getOrInsert`, `getOrInsertComputed`      | ES2026 | 07_maps_sets        |
| 05_base64           | `Uint8Array` `toBase64`, `fromBase64`                   | ES2026 | 20_stdlib_modern    |
| 06_array_from_async | `Array.fromAsync`                                       | ES2026 | 13_async_control    |
| 07_iterator_concat  | `Iterator.concat`                                       | ES2026 | 03_loops            |
| 08_raw_json         | `JSON.rawJSON`, `JSON.isRawJSON`, reviver `source`      | ES2026 | 08_json             |
| 09_mixed_tag_search | 01, 03 and 04 together                                  |        | deleted at rotation |

07 and 08 were added with TypeScript 7.1, the first release whose lib
declares them. 04_get_or_insert asks you to predict before you run.

Taught in their topical chapters already, because the rest of the repo uses
them:

| Feature                                           | Spec                         | Where               |
| ------------------------------------------------- | ---------------------------- | ------------------- |
| Set methods (`union`, `difference`, `isSubsetOf`) | ES2025                       | 07_maps_sets/03     |
| `Error.isError`                                   | ES2026                       | 10_errors/01        |
| `using` and `await using`                         | ES2027, unflagged in Node 26 | 20_stdlib_modern/03 |
| Temporal                                          | ES2027, unflagged in Node 26 | 20_stdlib_modern/04 |

Left out for now:

- `Math.sumPrecise` (ES2026) is typed in TypeScript 7.1 but not shipped in
  Node 26, so it would type-check and then throw.
- Source-phase imports (`import source x from "..."`, new in TypeScript
  7.1): the only source phase defined so far is for WebAssembly modules,
  which a web developer rarely loads by hand.
- Content mappers (TypeScript 7.1): they let the compiler read Vue, Svelte,
  Astro and MDX files. That is front-end framework tooling, which this
  course leaves out.

The proposals and the year each one landed are listed in
[tc39/proposals: finished proposals](https://github.com/tc39/proposals/blob/main/finished-proposals.md).
