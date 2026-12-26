// I AM NOT DONE

// A pancake stall prints its orders with a small script. Somebody found contains.ts useless
// and deleted it, in the commit "Remove the list of what is inside". Now nobody can say which
// pancake has nuts. The commit has to be taken back. But two good commits came after it, and others
// already have it. If you deleted it, the next merge with their copies would bring it back. So it
// stays in the history, and a new commit does the opposite.
// The chapter README explains the words, and what to do when git opens an editor. Begin here:
//
//	git clone exercises/29_tooling/15_keep_both_sides/testdata/history.bundle /tmp/pancakes
//	git -C /tmp/pancakes config user.name "Your Name"
//	git -C /tmp/pancakes config user.email you@example.com
//	cd /tmp/pancakes
//
// Commit there. Then go back with `cd -`, or in a new terminal cd to the course's folder yourself,
// and hand in:
//
//	git -C /tmp/pancakes bundle create "$PWD/exercises/29_tooling/15_keep_both_sides/result.bundle" --all
//
// Done when: result.bundle has your commits and every old one. In the last one `node order.ts 2 nut`
// prints 9.00 and "Contains: milk, egg, nuts". The two good commits still work: 10 percent off
// with `sunday` at the end, and an order of 0 is refused. A second stage then brings in a branch.
export {};
