// I AM NOT DONE

// The invoice team agreed on four rules, and reviewers keep catching the
// same slips by hand. corpus/ holds three files from their code. The team
// wants the linter to flag every line that breaks a rule and no other line,
// so that nobody learns to ignore its output:
//
//  1. Compare with === and !==. `x == null` is fine; it is the one loose
//     comparison the team uses on purpose.
//  2. No `any` in type annotations.
//  3. No console output left behind, except console.error, which the CLI
//     uses for its messages.
//  4. Non-null assertions such as `found!` are allowed; reviewers check them.
//
// lint.json is a Biome config. As shipped it is Biome's defaults. The test
// copies corpus/*.mts and lint.json to a temporary directory and runs
// `biome lint --config-path lint.json` there, offline.
//
// Done when: Biome with lint.json reports exactly the lines in corpus/ that
// break the team's rules, each once.
export {};
