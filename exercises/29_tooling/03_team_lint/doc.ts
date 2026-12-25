// I AM NOT DONE

// The invoice team agreed on four rules, and reviewers keep catching the
// same slips by hand. corpus/ holds three files from their code. The team
// wants a linter, a program that reads code without running it and reports
// what its rules forbid. It should flag every line that breaks a team rule
// and no other line, so that nobody learns to ignore its output:
//
//  1. Compare with === and !==. `x == null` is fine; it is the one loose
//     comparison the team uses on purpose.
//  2. No `any` in type annotations.
//  3. No console output left behind, except console.error, which the CLI
//     uses for its messages.
//  4. Non-null assertions such as `found!` are allowed; reviewers check them.
//
// lint.json is the config of Biome, a linter. As shipped it has the defaults. The test
// copies corpus/*.mts and lint.json to a temporary directory and runs
// `biome lint --config-path lint.json` there, offline.
//
// Done when: Biome with lint.json reports exactly the lines in corpus/ that
// break the team's rules, each once.
export {};
