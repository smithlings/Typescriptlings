// I AM NOT DONE

// A customer says the March invoice was 1024.59 when they ordered and is
// 1024.58 now. testdata/history.bundle holds the invoice script's history:
// tag v1.0 printed the right total, and 39 commits later main does not.
// Reading 39 diffs is slow, and the commit messages may not tell the truth.
// Clone the bundle outside this repo and search the history for the first
// commit that prints the wrong total:
//
//	git clone exercises/29_tooling/01_wrong_total/testdata/history.bundle /tmp/invoice
//	cd /tmp/invoice && node invoice.ts march.csv
//
// Not every commit in between runs. A commit that cannot run tells you
// nothing about the total.
//
// Done when: a file named ANSWER next to this one holds the subject line (or
// the short hash) of the first commit after v1.0 where `node invoice.ts
// march.csv` stops printing "total 1024.59".
export {};
