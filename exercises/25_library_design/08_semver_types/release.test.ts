import assert from "node:assert/strict";
import { test } from "node:test";
import { bumps } from "./release.ts";

type StateV1 = "draft" | "open" | "paid";
type StateV2 = StateV1 | "refunded";

// A caller written against 2.3.0, as many careful callers write it: the
// `never` check makes the compiler list every state it does not handle.
function badgeV1(state: StateV1): string {
	switch (state) {
		case "draft":
			return "grey";
		case "open":
			return "blue";
		case "paid":
			return "green";
		default: {
			const unhandled: never = state;
			return unhandled;
		}
	}
}

test("the caller written against 2.3.0 works", () => {
	assert.equal(badgeV1("paid"), "green");
	const fromV2 = "open" as StateV2;
	// @ts-expect-error Given what the next release returns, the same caller no longer compiles.
	assert.equal(badgeV1(fromV2), "blue");
});

const reasons: Record<keyof typeof bumps, string> = {
	widenParameter: "every argument that fit before still fits",
	addMemberToReturnedUnion: "a caller's exhaustive switch over the returned union stops compiling",
	addOptionalFieldToReturnedObject: "callers that ignore the new field see the same object they handled before",
	addRequiredFieldToInput: "every caller building the input without the new field stops compiling",
	narrowParameter: "callers passing the value that was removed stop compiling",
	docCommentOnly: "nothing a caller compiles or runs changes",
};

const want: Record<keyof typeof bumps, string> = {
	widenParameter: "minor",
	addMemberToReturnedUnion: "major",
	addOptionalFieldToReturnedObject: "minor",
	addRequiredFieldToInput: "major",
	narrowParameter: "major",
	docCommentOnly: "patch",
};

for (const key of Object.keys(want) as (keyof typeof bumps)[]) {
	test(`${key} gets the smallest bump that keeps callers compiling`, () => {
		assert.equal(bumps[key], want[key], `${key}: ${reasons[key]}`);
	});
}
