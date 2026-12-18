// I AM NOT DONE

// Before you change a function, know what the change reaches. A teammate
// wants formatMoney in testdata/shop/money.ts to take a second, required
// parameter: formatMoney(cents, currency). Every function whose own code
// calls it must change in the same commit, and the compiler will not point
// at all of them: some calls go through other names or other modules, and
// one call never names its arguments. Work it out by reading the imports,
// re-exports and calls. Write each one as file:function, like
//
//	money.ts:parseMoney
//
// Done when: ANSWER lists every function in testdata/shop whose code must
// change, one per line, sorted. Functions that only call such a function
// do not count. The test compares a SHA-256, so it says only right or wrong.
export {};
