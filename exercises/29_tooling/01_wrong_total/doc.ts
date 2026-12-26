// I AM NOT DONE

// A customer says the March invoice was 1024.59 when they ordered and is
// 1024.58 now. testdata/history.bundle holds the invoice script's history:
// tag v1.0 printed the right total, and 39 commits later main does not.
// A commit is one saved change. It has a message, whose first line is the
// subject, and a hash such as 3f9c2ab as its name. A tag is a fixed name for
// one commit, and main stands for the newest one. Reading 39 changes is slow,
// and the messages may not tell the truth.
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
