// I AM NOT DONE

// The karaoke queue tells singers how long they have to wait. It reads 3:50 as 3.50
// minutes, so it says too little. You repaired that, and on the way you added `--only NAME`. The
// host wants the repair tonight and nothing else, so it needs a commit of its own. The DEBUG line
// belongs in no commit. Delete it in your editor first. The chapter README explains git. Begin:
//
//	git clone exercises/29_tooling/14_split_the_change/testdata/history.bundle /tmp/karaoke
//	git -C /tmp/karaoke config user.name "Your Name"
//	git -C /tmp/karaoke config user.email you@example.com
//	git -C /tmp/karaoke apply "$PWD/exercises/29_tooling/14_split_the_change/testdata/change.diff"
//	cd /tmp/karaoke
//
// The files hold the whole change now, and no commit does. Commit there. Then go back with `cd -`,
// or in a new terminal cd to the course's folder yourself, and hand in:
//
//	git -C /tmp/karaoke bundle create "$PWD/exercises/29_tooling/14_split_the_change/result.bundle" --all
//
// Done when: result.bundle holds the old commits and yours, and no two have the same first line.
// - Each new one runs in a fresh clone (`node queue.ts`), without DEBUG.
// - One has the repair (Leo waits 16 minutes) and nothing of `--only`.
// - The last one has both. `node queue.ts --only Leo` prints only his line.
export {};
